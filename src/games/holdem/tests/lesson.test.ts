import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import catalog from '../../../app/catalog.json' with { type: 'json' }
import { lesson, initial, replay, feedback, correct, previewFirstRaise } from '../lessons/replay.ts'
import { best, compare, visible, start, play, deal, winners } from '../rules/holdem.ts'

function validate(data: typeof lesson) {
  const entry = catalog.find((g) => g.id === data.game)
  assert.ok(
    entry &&
      entry.title &&
      existsSync(new URL('../../' + entry.module.split('../games/')[1], import.meta.url)),
    'catálogo o módulo ausente',
  )
  assert.equal(new Set(catalog.map((g) => g.id)).size, catalog.length)
  assert.ok(
    data.objective && data.edition && data.id && Number.isInteger(data.version),
    'home.json: falta objetivo, lección, edición o versión',
  )
  assert.equal(new Set(data.steps.map((s) => s.id)).size, data.steps.length, 'home.json: paso duplicado')
  assert.deepEqual(
    data.steps.map((s) => s.id),
    [
      'bienvenida',
      'ciegas',
      'igualar',
      'pareja',
      'pasar',
      'apostar',
      'river',
      'mostrar',
      'reto',
      'duelo',
      'devolver',
      'premio-duelo',
      'trio',
      'separar',
      'secundario',
      'principal',
    ],
    'home.json: secuencia incompleta',
  )
  assert.deepEqual(
    [...new Set(data.steps.map((s) => s.phase))],
    data.phases.map((_, i) => i),
    'home.json: fase inexistente',
  )
  for (const [index, s] of data.steps.entries()) {
    assert.ok(s.title && s.body && s.next && data.phases[s.phase], s.id)
    if (index) {
      assert.ok(s.hint && s.question && s.choices?.length && (s.success || s.id === 'reto'), s.id)
      if (s.phase === 6) {
        assert.equal(s.case, index < 12 ? 1 : 2, s.id)
        if (s.wrong) assert.equal(s.wrong.length, s.choices.length, s.id)
      }
      if (s.actions) assert.equal(s.choices.length, s.actions.length, s.id)
      if (s.answer !== undefined) assert.ok(s.choices[s.answer], s.id)
    }
  }
  assert.ok(data.challenges.length >= 2 && data.challenges.every((c) => c.explain))
  for (const { pockets, board } of [data, ...data.challenges, data.allIn]) {
    const cards = [...pockets.flat(), ...board]
    assert.ok(
      cards.every((c) => /^[2-9TJQKA][shcd]$/.test(c)),
      'carta inválida',
    )
    assert.equal(new Set(cards).size, 13, 'carta repetida')
    assert.equal(board.length, 5)
    assert.equal(pockets.length, 4)
    assert.ok(pockets.every((p) => p.length === 2))
  }
}
test('catálogo y contenido estático', () => validate(lesson))
test('rechaza identificadores duplicados, referencias rotas y lecciones incompletas', () => {
  const data = structuredClone(lesson)
  data.steps[2].id = data.steps[1].id
  assert.throws(() => validate(data), /duplicado/)
  assert.throws(() => validate({ ...lesson, game: 'rota' }), /catálogo/)
  assert.throws(() => validate({ ...lesson, objective: '' }), /objetivo/)
})
test('todas las decisiones ofrecen una solución y feedback específico', () => {
  for (const [step, item] of lesson.steps.entries()) {
    if (!item.choices) continue
    const t = replay({ ...initial, step })
    const index = correct(item, t)
    const options = item.choices.map((_, i) => feedback(item, i, t))
    assert.equal(options.filter((o) => !o).length, 1, item.id)
    assert.equal(options[index!], '')
    assert.deepEqual(t, replay({ ...initial, step }))
  }
})
test('mano reproducible, turnos, recursos y privacidad hasta el final', () => {
  for (const [step, pot] of [3, 3, 3, 6, 6, 6, 20, 26, 24].entries()) {
    const before = replay({ ...initial, step })
    const after = replay({ ...initial, step, solved: true })
    assert.equal(before.pot, pot)
    assert.equal(before.board.length, [0, 0, 0, 3, 3, 4, 5, 5, 5][step])
    assert.equal(before.pending[0], [0, 0, 0, 2, 0, 0, 0, undefined, undefined][step])
    assert.deepEqual(visible(before, 3), step >= 7 ? before.pockets[3] : ['', ''])
    assert.deepEqual(visible(before, 1), step >= 3 ? [] : ['', ''])
    assert.equal(after.pot, [3, 3, 6, 6, 6, 14, 26, 0, 0][step])
    assert.equal(after.balances.reduce((a, b) => a + b) + after.pot, 400)
    assert.deepEqual(after, replay({ ...initial, step, solved: true }))
  }
  assert.deepEqual(replay({ ...initial, step: 7, solved: true }).balances, [114, 100, 98, 88])
})
test('primera subida: simular de 2 a 6 fichas conserva la mano y calcula la siguiente subida', () => {
  const progress = { ...initial, step: lesson.steps.findIndex((s) => s.id === 'igualar') }
  const table = replay(progress)
  const trials = [2, 3, 4, 5, 6].map((n) => previewFirstRaise(table, n))
  assert.deepEqual(
    trials.map((t) => t.kind),
    ['call', 'short', 'minimum', 'raise', 'raise'],
  )
  assert.deepEqual(
    trials.map((t) => t.next),
    [undefined, undefined, 6, 8, 10],
  )
  assert.deepEqual(trials[2], { current: 2, increase: 2, minimum: 4, kind: 'minimum', next: 6 })
  assert.deepEqual(table, replay(progress))
})
test('retirada, pasar, subida mínima, turno de la ciega y fin de ronda', () => {
  const t = start(lesson.pockets)
  assert.throws(() => play(t, 'check'), /pendiente/)
  assert.throws(() => play(t, 'raise', 3), /mínimo/)
  assert.throws(() => deal(t, lesson.board.slice(0, 3)), /turno/)
  assert.equal(play(t, 'raise', 4).pot, 7)
  const raised = play(t, 'raise', 6)
  assert.throws(() => play(raised, 'raise', 9), /mínimo/)
  assert.equal(play(raised, 'raise', 10).pot, 19)
  const called = play(play(play(t, 'call'), 'call'), 'call')
  assert.equal(called.pending[0], 3)
  const closed = play(called, 'check')
  assert.throws(() => play(closed, 'check'), /terminó/)
  assert.equal(deal(closed, lesson.board.slice(0, 3)).pending[0], 2)
  const fold = play(play(play(t, 'fold'), 'fold'), 'fold')
  assert.deepEqual(fold.balances, [100, 100, 99, 101])
  assert.equal(fold.shown, false)
})
test('desempate, escalera baja, full con dos tríos y escalera real', () => {
  const rank = (values: string) => best(values.split(' ')).score
  assert.deepEqual(rank('As 2h 3h 4d 5s'), [4, 5])
  assert.deepEqual(rank('As Ah Ad Kh Kd Ks 8h'), [6, 14, 13])
  assert.deepEqual(rank('As Ks Qs Js Ts'), [9, 14])
  assert.ok(compare(rank('As Ac 2d 5d Qs'), rank('Ah Ad 3c 5h Js')) > 0)
})
test('primer reto: el as no une la dama y el rey con el 2 y el 3, y ambos cobran 12', () => {
  const progress = { ...initial, step: 8 }
  const before = replay(progress)
  const after = replay({ ...progress, solved: true })
  assert.equal(best(['Qc', 'Kh', 'As', '2h', '3d']).score[0], 0)
  assert.equal(before.pot, 24)
  for (const player of [0, 3]) {
    const hand = best([...before.board, ...before.pockets[player]])
    assert.deepEqual(hand.cards, before.board)
    assert.deepEqual(hand.score, [4, 14])
    assert.equal(after.balances[player] - before.balances[player], 12)
  }
})
test('los tres retos cubren empate, carta de desempate y color', () => {
  for (const [challenge, expected] of [[0, 3], [0], [3]].entries()) {
    const p = { step: 8, solved: false, challenge }
    const t = replay(p)
    assert.deepEqual(winners(t), expected)
    assert.deepEqual(replay({ ...p, solved: true }).won, expected)
    assert.equal(feedback(lesson.steps[8], [2, 0, 1][challenge], t), '')
  }
})

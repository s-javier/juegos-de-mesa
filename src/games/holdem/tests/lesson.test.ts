import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import catalog from '../../../app/catalog.json' with { type: 'json' }
import { lesson, replay, previewFirstRaise } from '../lessons/replay.ts'
import { best, compare, visible, start, play, deal, winners } from '../rules/holdem.ts'

import { validateFlows } from '../../../playback/validateFlows.ts'
import { flows } from '../lessons/turns.ts'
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
  validateFlows([...data.flows, ...flows])
  const comparisons = data.flows.flatMap((f) =>
    f.pockets && f.board ? [{ pockets: f.pockets, board: f.board }] : [],
  )
  assert.equal(comparisons.length, 3)
  for (const { pockets, board } of [data, ...comparisons, data.allIn]) {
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
  data.flows[0].steps[2].id = data.flows[0].steps[1].id
  assert.throws(() => validate(data), /duplicado/)
  assert.throws(() => validate({ ...lesson, game: 'rota' }), /catálogo/)
  assert.throws(() => validate({ ...lesson, objective: '' }), /objetivo/)
})

test('los pasos se reconstruyen sin alterar saldos ni mostrar cartas privadas', () => {
  const steps = lesson.flows[0].steps
  const pots = [3, 3, 6, 6, 6, 6, 14, 20, 26, 26, 0]
  assert.equal(steps.length, pots.length)
  for (const [i, step] of steps.entries()) {
    const t = replay(step.id)
    assert.equal(t.pot, pots[i], step.id)
    assert.equal(t.board.length, [0, 0, 0, 3, 3, 4, 4, 5, 5, 5, 5][i])
    assert.deepEqual(visible(t, 3), i >= 9 ? t.pockets[3] : ['', ''])
    assert.deepEqual(visible(t, 1), i >= 2 ? [] : ['', ''])
    assert.equal(t.balances.reduce((a, b) => a + b) + t.pot, 400)
    assert.deepEqual(t, replay(step.id))
  }
  assert.deepEqual(replay('premio').balances, [114, 100, 98, 88])
})
test('primera subida: simular de 2 a 6 fichas conserva la mano y calcula la siguiente subida', () => {
  const progress = 'ciegas'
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

test('empate: el as no une la dama y el rey con el 2 y el 3, y ambos cobran 12', () => {
  const before = replay('empate')
  const after = replay('empate-premio')
  assert.equal(best(['Qc', 'Kh', 'As', '2h', '3d']).score[0], 0)
  assert.equal(before.pot, 24)
  for (const player of [0, 3]) {
    const hand = best([...before.board, ...before.pockets[player]])
    assert.deepEqual(hand.cards, before.board)
    assert.deepEqual(hand.score, [4, 14])
    assert.equal(after.balances[player] - before.balances[player], 12)
  }
})

test('los ejemplos cubren empate, carta de desempate y color', () => {
  for (const [i, id] of ['empate', 'desempate', 'color'].entries()) {
    const expected = [[0, 3], [0], [3]][i]
    assert.deepEqual(winners(replay(id)), expected)
    assert.deepEqual(replay(id + '-premio').won, expected)
  }
})

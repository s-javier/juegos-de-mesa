import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import catalog from '../../../app/catalog.json' with { type: 'json' }
import { calzo, calzoAvailability, canBid, challenge, countMatches, minimum } from '../rules/dudo.ts'
import {
  aces,
  checkMinimum,
  checkRaise,
  explanation,
  first,
  fromAces,
  initial,
  lesson,
  previous,
  resume,
  scene,
  target,
  toAces,
} from '../lessons/tutorial.ts'

const ids = [
  'mesa',
  'contar',
  'cantar',
  'subir',
  'dudar',
  'calzar',
  'limite',
  'ases',
  'volver',
  'exacto',
  'duelo',
]
function validate(data: typeof lesson) {
  const entry = catalog.find((g) => g.id === data.game)
  assert.ok(entry && entry.module === '../games/dudo/Tutorial.tsx', 'first.json: juego o módulo')
  for (const game of catalog) {
    assert.ok(game.title && game.description && game.players && game.minutes > 0, 'catalog.json: ficha')
    assert.ok(
      existsSync(new URL('../../' + game.id + '/assets/cover.svg', import.meta.url)),
      game.id + ': portada',
    )
    assert.ok(existsSync(new URL('../../../app/' + game.module, import.meta.url)), game.id + ': módulo')
  }
  assert.ok(
    data.id && data.edition && data.objective && Number.isInteger(data.version),
    'first.json: lección',
  )
  assert.equal(new Set(data.steps.map((s) => s.id)).size, data.steps.length, 'first.json: paso duplicado')
  assert.deepEqual(
    data.steps.map((s) => s.id),
    ids,
    'first.json: recorrido incompleto',
  )
  assert.deepEqual(
    [...new Set(data.steps.map((s) => s.phase))],
    data.phases.map((_, i) => i),
    'first.json: etapas',
  )
  for (const item of data.steps) {
    const label = 'first.json: ' + item.id
    const hands = data.rounds[item.round as keyof typeof data.rounds]
    assert.ok(
      hands?.length === 3 &&
        hands.every((hand) => hand.every((d) => Number.isInteger(d) && d >= 1 && d <= 6)),
      label + ' tirada',
    )
    assert.ok(item.title && item.body && item.next && data.phases[item.phase], label + ' texto')
    if (item.id !== 'mesa') assert.ok(item.hint && item.question, label + ' decisión')
    if (item.id === 'calzar' || item.id === 'limite') {
      assert.ok(item.bid && canBid(null, item.bid), label + ' canto')
      if (item.id === 'limite') assert.equal(item.alternative, 'last', label + ' mano alternativa')
    }
    if (item.id === 'cantar') {
      assert.equal(item.choices!.length, item.errors!.length)
      assert.deepEqual(item.errors!.map(Boolean), [true, false, true])
    }
  }
}

test('catálogo, pasos, fases y referencias a las tiradas', () => {
  validate(lesson)
  const duplicate = structuredClone(lesson)
  duplicate.steps[1].id = 'mesa'
  assert.throws(() => validate(duplicate), /duplicado/)
  const broken = structuredClone(lesson)
  broken.steps[2].round = 'no-existe'
  assert.throws(() => validate(broken), /tirada/)
  const partial = structuredClone(lesson)
  partial.steps.pop()
  assert.throws(() => validate(partial), /incompleto/)
})

test('un as cuenta una sola vez, incluso en un canto a ases', () => {
  assert.equal(countMatches(lesson.rounds.opening[0], 4), 3)
  assert.equal(countMatches(lesson.rounds.opening.flat(), 4), 6)
  assert.equal(countMatches(lesson.rounds.opening.flat(), 1), 2)
  assert.equal(countMatches([3, 5, 6], 2), 0)
})

test('apertura, subidas, cambio de pinta y consigna', () => {
  assert.ok(canBid(null, first))
  assert.ok(!canBid(null, aces))
  assert.ok(!canBid(first, { count: 3, face: 3 }))
  assert.ok(!canBid(first, { count: 4, face: 7 }))
  const luna = { count: 3, face: 5 }
  assert.ok(canBid(first, luna) && canBid(luna, previous))
  assert.ok(canBid(previous, target))
  assert.match(checkRaise(previous), /no supera/)
  assert.match(checkRaise({ count: 4, face: 6 }), /válida/)
  assert.equal(checkRaise(target), '')
})

test('al pasar a ases se supera la mitad, incluso para cantidades pares', () => {
  assert.equal(minimum({ count: 5, face: 2 }, 1), 3)
  assert.equal(aces.count, 4)
  assert.equal(fromAces.count, 9)
  assert.ok(!canBid(toAces, { count: 3, face: 1 }))
  assert.ok(canBid(aces, { count: 5, face: 1 }))
  assert.ok(!canBid(aces, { count: 8, face: 6 }))
  assert.ok(canBid(aces, fromAces))
  for (const bid of [aces, fromAces]) {
    assert.equal(checkMinimum(bid.count, bid), '')
    assert.ok(checkMinimum(bid.count - 1, bid))
    assert.match(checkMinimum(bid.count + 1, bid), /menor/)
  }
})

test('dudar con más, igual o menos dados y perder el último', () => {
  const hands = [[2], [1], [2]]
  assert.equal(challenge(hands, { count: 2, face: 2 }, 0, 1).loser, 1)
  assert.deepEqual(challenge(hands, { count: 3, face: 2 }, 1, 2), {
    total: 3,
    loser: 2,
    remaining: [1, 1, 0],
    next: 0,
    winner: null,
  })
  assert.deepEqual(challenge(lesson.rounds.duel, { count: 2, face: 5 }, 1, 0), {
    total: 1,
    loser: 1,
    remaining: [1, 0, 0],
    next: 0,
    winner: 0,
  })
})

test('las tiradas se repiten, la decisión cambia quién pierde y nunca se adelanta el resultado', () => {
  const replay = () =>
    ids.flatMap((_, step) =>
      (step ? [false, true] : [false]).map((solved) => {
        const choice = ids[step] === 'limite' && solved ? { lastHand: true, move: 'calzo' as const } : {}
        const state = { ...initial, step, solved, ...choice }
        if (solved) assert.ok(explanation(state), ids[step])
        return scene(state)
      }),
    )
  assert.deepEqual(replay(), replay())
  assert.deepEqual(scene(initial).visible, [null, null, null])
  const doubt = { ...initial, step: 4 }
  assert.deepEqual(scene(doubt).visible, [lesson.rounds.opening[0], null, null])
  const revealed = scene({ ...doubt, solved: true })
  const raised = scene({ ...doubt, solved: true, move: 'raise' })
  assert.deepEqual(raised.visible, revealed.visible)
  assert.deepEqual(revealed.result?.remaining, [5, 5, 4])
  assert.deepEqual(raised.result?.remaining, [4, 5, 5])
  assert.equal(scene(doubt).result, undefined)
  assert.equal(scene({ ...initial, step: ids.indexOf('exacto') }).result?.loser, 2)
  assert.deepEqual(scene({ ...initial, step: ids.indexOf('duelo') }).visible, [[2], null, null])
  assert.equal(scene({ ...initial, step: ids.indexOf('duelo'), solved: true }).result?.winner, 0)
})

test('los enlaces de lección funcionan sin almacenamiento', () => {
  for (const [step, id] of ids.entries()) {
    const saved = resume('#leccion/primera-partida/paso/' + id)
    assert.ok(saved.linked)
    assert.equal(saved.progress.step, step)
  }
})

test('calzo con la mitad de los dados iniciales, redondeando hacia arriba y sin recalcular al eliminar', () => {
  assert.equal(calzoAvailability(10, [2, 3], 0).allowed, true)
  assert.equal(calzoAvailability(10, [2, 2], 0).allowed, false)
  assert.equal(calzoAvailability(15, [2, 3, 3], 0).allowed, true)
  assert.equal(calzoAvailability(15, [2, 3, 2], 0).allowed, false)
  assert.equal(calzoAvailability(15, [2, 0, 5], 0).allowed, false)
  assert.equal(calzoAvailability(15, [1, 1, 0], 0).allowed, true)
  assert.equal(calzoAvailability(15, [0, 5, 5], 0).allowed, false)
})

test('solo responde quien sigue al canto y un calzo no permitido no se resuelve', () => {
  const bid = { count: 2, face: 3 }
  assert.equal(calzo(lesson.rounds.seven, bid, 2, 0, 15), null)
  assert.equal(calzo(lesson.rounds.opening, bid, 2, 1, 15), null)
  assert.equal(calzo(lesson.rounds.eight, bid, 0, 0, 15), null)
  assert.equal(calzo([[1], [], [3]], bid, 0, 2, 15)?.next, 2)
})

test('calzar permite superar cinco, fallar por exceso o defecto cuesta un dado y abre quien calzó', () => {
  const hands = lesson.rounds.eight
  const before = structuredClone(hands)
  for (const count of [2, 3, 4]) {
    const hit = count === 3
    assert.deepEqual(calzo(hands, { count, face: 5 }, 2, 0, 15), {
      total: 3,
      remaining: [hit ? 6 : 4, 1, 2],
      loser: hit ? null : 0,
      next: 0,
      winner: null,
    })
  }
  assert.deepEqual(hands, before)
  assert.equal(calzo(hands, { count: 1, face: 1 }, 2, 0, 15)?.remaining[0], 6)
})

test('con el último dado puedes recuperarte, quedar fuera o perder el duelo', () => {
  const hands = lesson.rounds.last
  assert.deepEqual(calzo(hands, { count: 3, face: 3 }, 2, 0, 15)?.remaining, [2, 3, 2])
  assert.deepEqual(calzo(hands, { count: 2, face: 3 }, 2, 0, 15), {
    total: 3,
    remaining: [0, 3, 2],
    loser: 0,
    next: 1,
    winner: null,
  })
  assert.equal(calzo(lesson.rounds.duel, { count: 2, face: 5 }, 1, 0, 15)?.winner, 1)
})

test('la mesa oculta los dados, muestra el límite y permite comparar calzo y dudo sin duplicar premios', () => {
  const state = { ...initial, step: ids.indexOf('calzar') }
  assert.deepEqual(scene(state).visible, [lesson.rounds.eight[0], null, null])
  assert.equal(scene(state).availability?.allowed, true)
  const solved = { ...state, solved: true, move: 'calzo' as const }
  assert.equal(scene(solved).result?.remaining[0], 6)
  assert.equal(scene({ ...solved, move: 'doubt' }).result?.remaining[0], 4)
  assert.equal(scene(solved).result?.remaining[0], 6)
  const limit = { ...initial, step: ids.indexOf('limite') }
  assert.equal(scene(limit).availability?.allowed, false)
  assert.throws(() => scene({ ...limit, solved: true, move: 'calzo' }), /no está permitido/)
  const lastHand = { ...limit, lastHand: true }
  assert.equal(scene(lastHand).availability?.allowed, true)
  assert.deepEqual(scene(lastHand).visible, [[3], null, null])
  assert.equal(scene({ ...lastHand, solved: true, move: 'calzo' }).result?.next, 1)
  assert.equal(scene({ ...solved, step: ids.indexOf('dudar') }).result?.remaining[0], 4)
  assert.equal(scene({ ...solved, step: ids.indexOf('duelo') }).result?.winner, 1)
})

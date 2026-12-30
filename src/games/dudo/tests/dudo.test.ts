import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import catalog from '../../../app/catalog.json' with { type: 'json' }
import { calzo, calzoAvailability, canBid, challenge, countMatches, minimum } from '../rules/dudo.ts'
import { lesson, scene, type Step } from '../lessons/tutorial.ts'
import { resume } from '../../../playback/progress.ts'
import { validateFlows } from '../../../playback/validateFlows.ts'

const steps: Step[] = lesson.flows.flatMap<Step>((f) => f.steps)
function at(id: string) {
  return scene(steps.find((s) => s.id === id)!)
}
const first = at('cantar').bid!,
  previous = at('subir').bid!,
  target = at('cinco').bid!
const toAces = at('ases').bid!,
  aces = at('volver').bid!,
  fromAces = at('nueve').bid!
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

  validateFlows(data.flows)
  for (const flow of data.flows) {
    let previous: Step | undefined
    for (const item of flow.steps as Step[]) {
      const hands = data.rounds[(item.round ?? flow.round) as keyof typeof data.rounds]
      assert.ok(
        hands?.length === 3 &&
          hands.every((hand) => hand.every((d) => Number.isInteger(d) && d >= 1 && d <= 6)),
        item.id + ' tirada',
      )
      if (item.bid) {
        assert.ok(item.bidder !== undefined && hands[item.bidder].length)
        if (item.doubt !== undefined || item.calzo !== undefined) assert.deepEqual(item.bid, previous?.bid)
        else if (flow.id !== 'limites' || !previous)
          assert.ok(canBid(previous?.bid ?? null, item.bid), item.id)
      }
      previous = item
    }
  }
}
test('catálogo, pasos, recorridos y referencias a las tiradas', () => {
  validate(lesson)
  const duplicate = structuredClone(lesson)
  duplicate.flows[0].steps[1].id = 'mesa'
  assert.throws(() => validate(duplicate), /duplicado/)
  const broken = structuredClone(lesson)
  broken.flows[0].round = 'no-existe'
  assert.throws(() => validate(broken), /tirada/)
  const partial = structuredClone(lesson)
  partial.flows[0].steps.pop()
  assert.throws(() => validate(partial), /incompleto/)
})

test('un as cuenta una sola vez, incluso en un canto a ases', () => {
  assert.equal(countMatches(lesson.rounds.opening[0], 4), 3)
  assert.equal(countMatches(lesson.rounds.opening.flat(), 4), 6)
  assert.equal(countMatches(lesson.rounds.opening.flat(), 1), 2)
  assert.equal(countMatches([3, 5, 6], 2), 0)
})

test('el turno pasa a quien responde al canto y al abrir se omiten los asientos eliminados', () => {
  assert.deepEqual(
    lesson.flows[0].steps.map(({ id }) => at(id).turn.label),
    [
      'Todos a la vez', 'Tu turno', 'Tu turno', 'Turno de Luna', 'Turno de Bruno',
      'Tu turno', 'Turno de Luna', 'Turno de Bruno', 'Tu turno', 'Próxima ronda · Bruno',
    ],
  )
  for (const step of steps) {
    const { turn, sizes, result } = scene(step)
    if (step.id === 'mesa' || result?.winner != null) assert.equal(turn.seat, undefined)
    else {
      assert.ok((result?.remaining ?? sizes)[turn.seat!] > 0, step.id)
      if (result) assert.equal(turn.seat, result.next, step.id)
      else assert.notEqual(turn.seat, step.bidder, step.id)
    }
  }
  assert.equal(at('exacto').turn.seat, 2)
  assert.equal(at('duelo').turn.seat, 0)
  assert.equal(at('fallo').turn.seat, 1)
  assert.equal(at('fin').turn.label, 'Fin de la partida')
})

test('apertura, subidas, cambio de pinta y cantidad', () => {
  assert.ok(canBid(null, first))
  assert.ok(!canBid(null, aces))
  assert.ok(!canBid(first, { count: 3, face: 3 }))
  assert.ok(!canBid(first, { count: 4, face: 7 }))
  const luna = { count: 3, face: 5 }
  assert.ok(canBid(first, luna) && canBid(luna, previous))
  assert.ok(canBid(previous, target))
})
test('al pasar a ases se supera la mitad, incluso para cantidades pares', () => {
  assert.equal(minimum({ count: 5, face: 2 }, 1), 3)
  assert.equal(aces.count, 4)
  assert.equal(fromAces.count, 9)
  assert.ok(!canBid(toAces, { count: 3, face: 1 }))
  assert.ok(canBid(aces, { count: 5, face: 1 }))
  assert.ok(!canBid(aces, { count: 8, face: 6 }))
  assert.ok(canBid(aces, fromAces))
  assert.equal(minimum(toAces, 1), aces.count)
  assert.equal(minimum(aces, 3), fromAces.count)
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

test('cada recorrido se puede recorrer al revés sin anticipar tiradas ni duplicar premios', () => {
  const forward = steps.map(scene)
  assert.deepEqual([...steps].reverse().map(scene).reverse(), forward)
  for (const frame of forward) if (!frame.result) assert.deepEqual(frame.visible.slice(1), [null, null])
  assert.deepEqual(at('mesa').visible, [null, null, null])
  assert.deepEqual(at('dudar').visible, [lesson.rounds.opening[0], null, null])
  assert.deepEqual(at('recuento').result?.remaining, [5, 5, 4])
  assert.equal(at('recuento').result?.total, 6)
  assert.deepEqual(at('perder').visible, at('recuento').visible)
  assert.deepEqual(at('perder').result?.remaining, [4, 5, 5])
  assert.equal(at('cumplido').result?.loser, 2)
  assert.equal(at('fin').result?.winner, 0)
  assert.equal(at('limite').availability?.allowed, false)
  assert.equal(at('ultimo').availability?.allowed, true)
  assert.equal(at('ganar').result?.remaining[0], 6)
  assert.equal(at('fallo').result?.remaining[0], 0)
})

test('los enlaces a pasos de cualquier recorrido no dependen del almacenamiento', () => {
  for (const flow of lesson.flows)
    for (const { id } of flow.steps) {
      const saved = resume(lesson, lesson.flows, '#leccion/primera-partida/paso/' + id, () => undefined)
      assert.ok(saved.linked)
      assert.equal(saved.position.flow, flow.id)
      assert.equal(saved.position.steps[flow.id], id)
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

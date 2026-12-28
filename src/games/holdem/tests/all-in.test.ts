import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lesson, replay, initial, feedback, allInStart } from '../lessons/replay.ts'
import { awardPot, splitRiver, best, visible, previousPot, play } from '../rules/holdem.ts'

const index = (id: string) => lesson.steps.findIndex((s) => s.id === id)
const scene = (id: string, solved = false) => replay({ ...initial, step: index(id), solved })

test('duelo: devuelve solo lo que nadie igualó y paga el bote de 46', () => {
  const opening = scene('duelo')
  assert.equal(previousPot(opening), 30)
  assert.equal(opening.balances[3], 80)
  assert.deepEqual(opening.pending, [0])
  assert.throws(() => play(opening, 'check'), /pendiente/)
  assert.deepEqual(play(opening, 'fold').won, [3])
  const matched = scene('duelo', true)
  assert.deepEqual(matched.paid, [8, 0, 0, 20])
  assert.deepEqual(matched, scene('devolver'))
  const refund = scene('devolver', true)
  assert.deepEqual(refund.pots, [{ amount: 46, eligible: [0, 3] }])
  assert.deepEqual(refund.refund, { seat: 3, amount: 12 })
  assert.deepEqual(refund.balances, [0, 80, 100, 92])
  assert.throws(() => splitRiver(refund))
  assert.deepEqual(visible(refund, 3), ['', ''])
  const result = scene('premio-duelo', true)
  assert.equal(result.pot, 0)
  assert.deepEqual(result.balances, [46, 80, 100, 92])
})

test('trío de jugadores: una respuesta pendiente impide devolver antes de tiempo', () => {
  const waiting = play(scene('trio'), 'call')
  assert.deepEqual(waiting.pending, [1])
  assert.throws(() => splitRiver(waiting))
  assert.deepEqual(splitRiver(play(waiting, 'fold')).pots, [{ amount: 46, eligible: [0, 3] }])
  const next = play(waiting, 'call')
  assert.deepEqual(next, scene('trio', true))
  assert.deepEqual(next.paid, [8, 20, 0, 20])
  assert.deepEqual(next.balances, [0, 60, 100, 80])
  assert.deepEqual(scene('separar', true).pots, [
    { amount: 54, eligible: [0, 1, 3] },
    { amount: 24, eligible: [1, 3] },
  ])
})

test('solo Luna y Bruno disputan el segundo bote, cada premio se entrega una vez', () => {
  const before = scene('secundario')
  assert.deepEqual(
    [0, 1, 3].map((i) => best([...before.board, ...visible(before, i)]).score[0]),
    [4, 3, 1],
  )
  assert.deepEqual(visible(before, 2), [])
  assert.match(feedback(lesson.steps[index('secundario')], 0, before), /escalera/)
  const paid = scene('secundario', true)
  assert.deepEqual(paid.pots?.[1].awardedTo, [1])
  assert.deepEqual(paid.balances, [0, 84, 100, 80])
  assert.equal(paid.pot, 54)
  assert.throws(() => awardPot(paid, 1))
  const result = scene('principal', true)
  assert.deepEqual(result.balances, [54, 84, 100, 80])
  assert.equal(result.pot, 0)
  assert.deepEqual(
    result.pots?.map((p) => p.awardedTo),
    [[0], [1]],
  )
  assert.throws(() => awardPot(result, 0))
})

test('conserva fichas y cartas al retroceder y volver a repartir ambos casos', () => {
  for (let step = allInStart; step < lesson.steps.length; step++) {
    for (const solved of [false, true]) {
      const progress = { ...initial, step, solved }
      const t = replay(progress)
      assert.equal(
        t.balances.reduce((sum, b) => sum + b, t.pot),
        318,
      )
      assert.equal(t.shown, lesson.steps[step].potIndex !== undefined)
      assert.deepEqual(t, replay(progress))
    }
  }
})

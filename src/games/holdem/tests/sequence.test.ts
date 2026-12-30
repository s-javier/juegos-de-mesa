import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lesson } from '../lessons/replay.ts'
import { flows } from '../lessons/turns.ts'
import { sequence, tableFor, turnFor, type PokerStep } from '../lessons/sequence.ts'
import { previousPot } from '../rules/holdem.ts'

const tutorials = [...lesson.flows, ...flows]
function playTo(id: string) {
  const steps: PokerStep[] = tutorials.find((flow) => flow.steps.some((s) => s.id === id))!.steps
  const i = steps.findIndex((s) => s.id === id)
  return sequence(steps[i - 1], steps[i])
}

test('el indicador sigue la acción en curso y al terminar señala a quien debe decidir', () => {
  for (const flow of tutorials) {
    for (const step of flow.steps) {
      const table = tableFor(step)
      const turn = turnFor(step, table)
      assert.equal(turn.seat, step.id === 'bienvenida' ? table.dealer : table.pending[0], step.id)
      assert.ok(turn.label && !turn.label.includes('undefined'), step.id)
      for (const cue of playTo(step.id)) {
        const current = turnFor(step, cue.table, cue)
        if (cue.result) assert.deepEqual(current, turn, step.id)
        else assert.equal(current.seat, cue.actor, step.id)
      }
    }
  }
})

test('una subida muestra primero a quien pone las fichas y luego a quien responde', () => {
  for (const [id, actor, next] of [
    ['subida', 0, 1],
    ['minimo', 1, 2],
    ['resubir', 2, 3],
    ['resubida', 3, 0],
  ] as const) {
    const [cue] = playTo(id)
    assert.equal(cue.actor, actor, id)
    assert.equal(cue.table.pending[0], next, id)
    assert.ok(cue.table.paid[actor] > cue.before!.paid[actor], id)
  }
})

test('cada decisión cambia solo el turno, las fichas y las cartas que le corresponden', () => {
  const calls = playTo('igualar')
  assert.deepEqual(
    calls.map((c) => c.actor),
    [0, 1, 2, 3],
  )
  assert.deepEqual(
    calls.map((c) => c.table.paid),
    [
      [2, 0, 1, 2],
      [2, 0, 1, 2],
      [2, 0, 2, 2],
      [2, 0, 2, 2],
    ],
  )
  assert.deepEqual(
    calls.map((c) => c.table.folded[1]),
    [false, true, true, true],
  )
  assert.deepEqual(
    calls.map((c) => c.table.pending[0]),
    [1, 2, 3, undefined],
  )
  assert.deepEqual(
    playTo('pasar').map((c) => c.actor),
    [2, 3],
  )
  assert.deepEqual(
    playTo('apostar').map((c) => [c.actor, c.table.board.length]),
    [
      [0, 3],
      [undefined, 4],
      [2, 4],
      [3, 4],
    ],
  )
  assert.deepEqual(
    playTo('igualada').map((c) => c.actor),
    [0, 2, 3],
  )
})

test('se reúnen las fichas, se actualiza el bote y recién entonces se reparten las comunes', () => {
  const flop = playTo('pareja')
  assert.ok(flop[0].gathering)
  assert.deepEqual(
    flop.map((c) => previousPot(c.table)),
    [0, 6, 6, 6, 6],
  )
  assert.deepEqual(
    flop.map((c) => c.table.board.length),
    [0, 0, 1, 2, 3],
  )
  const river = playTo('river')
  assert.deepEqual(
    river.map((c) => previousPot(c.table)),
    [6, 14, 14, 14],
  )
  assert.deepEqual(
    river.map((c) => c.table.paid[3]),
    [4, 0, 0, 6],
  )
  assert.deepEqual(
    river.map((c) => c.table.board.length),
    [4, 4, 5, 5],
  )
  const [call, gather] = playTo('cubierta')
  assert.equal(call.actor, 0)
  assert.equal(call.table.paid[0], 6)
  assert.ok(gather.gathering)
  const [show] = playTo('mostrar')
  assert.deepEqual(show.revealed, [3])
  assert.equal(previousPot(show.table), 26)
})

test('los ejercicios conservan el orden y separan el all-in, las respuestas y la comparación', () => {
  const [fold] = playTo('solo')
  assert.equal(fold.actor, 1)
  assert.equal(fold.table.folded[1], true)
  assert.deepEqual(fold.table.won, [])
  assert.deepEqual(
    playTo('vuelve').map((c) => c.actor),
    [2, 3, 0, 1],
  )
  assert.deepEqual(
    playTo('pasan').map((c) => c.actor),
    [2, 3, 0, 1],
  )
  assert.deepEqual(
    playTo('completar').map((c) => c.actor),
    [1, 2],
  )
  assert.deepEqual(
    playTo('separar').map((c) => c.table.paid),
    [
      [8, 0, 0, 20],
      [8, 20, 0, 20],
    ],
  )
  assert.deepEqual(
    playTo('secundario').map((c) => c.revealed),
    [[3], [3, 1]],
  )
  assert.deepEqual(
    playTo('sin-apuestas').map((c) => c.table.board.length),
    [3, 3, 4, 5, 5, 5],
  )
})

test('repetir la secuencia conserva el resultado y el total de fichas de cada mano', () => {
  for (const flow of tutorials) {
    for (const [i, step] of flow.steps.entries()) {
      if (!i) continue
      const final = tableFor(step)
      const cues = playTo(step.id)
      assert.deepEqual(cues, playTo(step.id))
      assert.deepEqual(tableFor(step), final)
      const total = final.balances.reduce((a, b) => a + b, final.pot)
      for (const { table, duration } of cues) {
        assert.ok(duration > 0)
        assert.equal(
          table.balances.reduce((a, b) => a + b, table.pot),
          total,
          step.id,
        )
      }
      if (cues.length && !final.shown && !final.won.length)
        assert.deepEqual(cues.at(-1)!.table, final, step.id)
    }
  }
})

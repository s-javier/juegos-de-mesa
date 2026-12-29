import assert from 'node:assert/strict'
import { test } from 'node:test'
import { timeline } from '../../../playback/timeline.ts'
import { lesson } from '../lessons/replay.ts'
import { sequence, tableFor } from '../lessons/sequence.ts'
import { flows } from '../lessons/turns.ts'

test('el reloj permite volver a cualquier instante de una acción, incluso tras terminar', () => {
  const steps = lesson.flows[0].steps
  const track = timeline(sequence(steps[1], steps[2]))
  const [you, luna, max, bruno] = track.segments
  assert.deepEqual(
    track.segments.map(({ cue }) => cue.actor),
    [0, 1, 2, 3],
  )
  assert.equal(track.at(-1).segment, you)
  assert.equal(track.at(luna.start - 1).segment, you)
  assert.equal(track.at(luna.start).segment, luna)
  assert.equal(track.at(bruno.start).segment, bruno)
  const halfway = track.at(max.start + 190)
  assert.equal(halfway.segment, max)
  assert.equal(halfway.offset, 190)
  assert.equal(track.at(track.duration).segment, undefined)
  assert.equal(track.at(track.duration + 1).time, track.duration)
  assert.deepEqual(track.at(max.start + 190), halfway)
  assert.equal(track.at(0).segment, you)
})

test('al rebobinar el flop se recuperan las cartas y el bote de ese momento', () => {
  const steps = lesson.flows[0].steps
  const track = timeline(sequence(steps[2], steps[3]))
  const reverse = track.segments.toReversed().map(({ start }) => track.at(start).segment!.cue)
  assert.deepEqual(
    reverse.map(({ table }) => table.board.length),
    [3, 2, 1, 0, 0],
  )
  assert.deepEqual(reverse[3].table.paid, [0, 0, 0, 0])
  assert.deepEqual(reverse[4].table.paid, [2, 0, 2, 2])
  assert.ok(reverse[4].gathering)
})

test('se puede revisar el pago de cada bote sin repetir el premio', () => {
  for (const flow of [...lesson.flows, ...flows]) {
    for (const [i, step] of flow.steps.entries()) {
      const target = tableFor(step)
      const track = timeline(sequence(flow.steps[i - 1], step))
      if (i > 0) assert.ok(track.duration > 0, step.id)
      if (!target.won.length) continue
      const payment = track.at(track.duration - 1).segment!
      assert.ok(payment.cue.result)
      assert.deepEqual(payment.cue.table, target)
      track.at(0)
      assert.deepEqual(track.at(payment.start).segment?.cue.table.balances, target.balances)
    }
  }
})

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { beforeCollection, potDisplay } from '../lessons/bets.ts'
import { lesson, replay } from '../lessons/replay.ts'
import { exercise } from '../lessons/turns.ts'

test('las apuestas visibles se cuentan una sola vez durante toda la primera mano', () => {
  const centers = [0, 0, 0, 6, 6, 6, 6, 14, 26, 26, 0]
  for (const [index, step] of lesson.flows[0].steps.entries()) {
    const table = replay(step.id)
    const { center, showBets } = potDisplay(table, step.id)
    assert.equal(center, centers[index], step.id)
    assert.equal(center + (showBets ? table.paid.reduce((a, b) => a + b, 0) : 0), table.pot, step.id)
  }
})

test('se recogen las apuestas antes del flop y del river, y tras la última igualada', () => {
  for (const [from, to, center, total] of [
    ['igualar', 'pareja', 0, 6],
    ['igualada', 'river', 6, 14],
    ['river', 'cubierta', 14, 26],
  ] as const) {
    const next = replay(to)
    const { table: frame, waitForCall } = beforeCollection(replay(from), next, to)!
    assert.equal(waitForCall, to === 'cubierta')
    assert.equal(potDisplay(frame, to, true).center, center)
    assert.equal(frame.pot, total)
    assert.equal(potDisplay(next, to).center, total)
  }
  assert.equal(beforeCollection(replay('pasar'), replay('apostar'), 'apostar'), null)
  assert.equal(beforeCollection(replay('river'), replay('igualada'), 'igualada'), null)
})

test('los ejercicios recogen también la última ficha igualada y conservan el bote previo', () => {
  const pair = beforeCollection(exercise('dos-antes').before, exercise('dos-despues').before, 'dos-despues')!
  assert.deepEqual(pair.table.paid, [2, 0, 2, 0])
  const { before, after } = exercise('completar')
  assert.equal(potDisplay(before, 'completar').center, 8)
  assert.equal(potDisplay(after, 'completo').center, 48)
})

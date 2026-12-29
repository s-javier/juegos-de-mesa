import { test } from 'node:test'
import assert from 'node:assert/strict'
import content from '../lessons/turns.json' with { type: 'json' }
import hand from '../lessons/home.json' with { type: 'json' }
import { exercise as scene, turnTable } from '../lessons/turns.ts'
import { positions, start, deal, play, minimumTotal, cost, visible } from '../rules/holdem.ts'

test('turnos: recorridos completos y reproducción sin efectos acumulados', () => {
  assert.ok(content.id && content.objective)
  for (const flow of content.flows)
    for (const step of flow.steps) {
      const t = turnTable(step)
      assert.deepEqual(t, turnTable(step))
      const { before, after } = scene(('after' in step && step.after) || step.id)
      assert.equal(
        before.balances.reduce((a, b) => a + b, before.pot),
        after.balances.reduce((a, b) => a + b, after.pot),
        step.id,
      )
    }
})

test('las ciegas y el primer turno rotan con el botón en los cuatro asientos', () => {
  for (let i = 0; i < 4; i++) {
    const dealer = (2 + i) % 4
    const { after } = scene('mover', i)
    assert.equal(after.dealer, dealer)
    assert.equal(after.paid[(dealer + 1) % 4], 1)
    assert.equal(after.paid[(dealer + 2) % 4], 2)
    assert.deepEqual(
      after.pending,
      [3, 0, 1, 2].map((n) => (n + dealer) % 4),
    )
    let t = after
    while (t.pending.length) t = play(t, cost(t) ? 'call' : 'check')
    for (const cards of [hand.board.slice(0, 3), [hand.board[3]], [hand.board[4]]]) {
      t = deal(t, cards)
      assert.equal(t.dealer, dealer)
      assert.deepEqual(
        t.pending,
        [1, 2, 3, 0].map((n) => (n + dealer) % 4),
      )
      while (t.pending.length) t = play(t, 'check')
    }
  }
})

test('la ciega grande aún tiene turno, una apuesta devuelve el turno a quien pasó', () => {
  const option = scene('opcion')
  assert.deepEqual(option.before.paid, [2, 2, 2, 2])
  assert.deepEqual(option.before.pending, [3])
  assert.throws(() => deal(option.before, hand.board.slice(0, 3)))
  assert.deepEqual(play(option.before, 'raise', 4).pending, [0, 1, 2])
  assert.deepEqual(option.after.pending, [])
  assert.deepEqual(scene('pasan').before.pending, [])
  assert.deepEqual(scene('vuelve').before.pending, [2])
  assert.deepEqual(scene('abrir-river').before.pending, [3, 0, 1])
  assert.deepEqual(visible(scene('abrir-river').before, 2), [])
  const allIn = scene('sin-fichas').before
  assert.equal(allIn.balances[2], 0)
  assert.deepEqual(allIn.pending, [3, 0, 1])
  assert.deepEqual(visible(allIn, 2), ['', ''])
})

test('subida mínima, respuesta de los rivales y cierre al completar 40 fichas en el flop', () => {
  const { before, after } = scene('subir')
  assert.equal(minimumTotal(before), 8)
  assert.deepEqual(after.pending, [1, 2, 3])
  assert.equal(after.pot, 26)
  assert.equal(minimumTotal(after), 16)
  const complete = scene('completar')
  assert.equal(cost(complete.before), 6)
  assert.deepEqual(complete.after.pending, [])
  assert.equal(complete.after.pot, 48)
  assert.equal(minimumTotal(scene('minima').before), 10)
  const again = scene('resubir')
  assert.equal(minimumTotal(again.before), 26)
  assert.equal(again.before.balances[3] - again.after.balances[3], 24)
  assert.deepEqual(scene('retirados').after.won, [2])
  assert.equal(scene('retirados').after.shown, false)
})

test('dos participantes: la D pone la pequeña y habla al final tras el flop', () => {
  const pair = scene('dos-antes').before
  assert.deepEqual(pair.paid, [1, 0, 2, 0])
  assert.deepEqual(pair.pending, [0, 2])
  assert.deepEqual(scene('dos-despues').before.pending, [2, 0])
  const swapped = scene('dos-cambio').before
  assert.equal(swapped.dealer, 2)
  assert.deepEqual(swapped.pending, [2, 0])
  assert.deepEqual(positions(swapped.pockets, swapped.dealer).postflop, [0, 2])
  const last = scene('dos-all-in')
  assert.deepEqual(last.before.pending, [])
  assert.deepEqual(deal(last.before, [hand.board[3]]).pending, [])
  assert.deepEqual(last.after.won, [0])
  assert.throws(() => start([[], [], hand.pockets[2], []], 2))
})

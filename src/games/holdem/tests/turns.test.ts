import { test } from 'node:test'
import assert from 'node:assert/strict'
import content from '../lessons/turns.json' with { type: 'json' }
import hand from '../lessons/home.json' with { type: 'json' }
import { steps, sections, openPractice, exercise, assess, validPractice } from '../lessons/turns.ts'
import { positions, start, deal, play, minimumTotal, cost, visible } from '../rules/holdem.ts'

const scene = (id: string) => exercise({ id, solved: false, rotation: 0 })

test('turnos: contenido completo, soluciones únicas y reproducción sin efectos acumulados', () => {
  assert.ok(content.id && content.objective)
  assert.equal(new Set(steps.map((s) => s.id)).size, steps.length)
  assert.deepEqual(
    [...new Set(steps.map((s) => s.section))],
    sections.map((_, i) => i),
  )
  for (const [i, step] of steps.entries()) {
    assert.ok(step.title && step.body && step.street && step.question && step.hint && step.success, step.id)
    const p = openPractice(i)
    assert.ok(validPractice(p))
    const ex = exercise(p)
    const answers =
      ex.kind === 'player'
        ? [0, 1, 2, 3]
        : ex.kind === 'raise'
          ? Array.from({ length: 101 }, (_, n) => n)
          : step.choices!.map((_, j) => j)
    assert.deepEqual(
      answers.filter((n) => !assess(p, ex, n)),
      [ex.answer],
      step.id,
    )
    assert.deepEqual(ex, exercise({ ...p, solved: true }))
    assert.equal(
      ex.before.balances.reduce((a, b) => a + b, ex.before.pot),
      ex.after.balances.reduce((a, b) => a + b, ex.after.pot),
      step.id,
    )
  }
  assert.ok(!validPractice({ ...openPractice(), id: 'inexistente' }))
  assert.ok(!validPractice({ ...openPractice(), rotation: 2 }))
})

test('las ciegas y el primer turno rotan con el botón en los cuatro asientos', () => {
  for (let i = 0; i < 4; i++) {
    const dealer = (2 + i) % 4
    const { after } = exercise({ id: 'mover', solved: true, rotation: i })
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
  assert.equal(scene('minima').answer, 10)
  const again = scene('resubir')
  assert.equal(again.answer, 26)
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

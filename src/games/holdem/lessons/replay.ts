import type { Practice } from './turns.ts'
import lesson from './home.json' with { type: 'json' }
import {
  start,
  play,
  deal,
  winners,
  collect,
  awardPot,
  splitRiver,
  minimumTotal,
  best,
  names,
  type Action,
  type Table,
} from '../rules/holdem.ts'

export { lesson }
export type Step = (typeof lesson.steps)[number]
export type Progress = { step: number; solved: boolean; challenge: number; practice?: Practice }
export const initial: Progress = { step: 0, solved: false, challenge: 0 }
export const allInStart = lesson.steps.findIndex((s) => s.case !== undefined)
export const caseCount = new Set(lesson.steps.slice(allInStart).map((s) => s.case)).size

function decision(step: Step, index: number, table: Table) {
  const action = step.actions![index] as Action
  if (step.id === 'igualar' && action === 'raise') return play(table, action, minimumTotal(table))
  return play(table, action, step.id === 'pasar' ? 2 : 4)
}

// La práctica parte del primer turno, sin aportes previos del jugador.
export function previewFirstRaise(table: Table, total: number) {
  const current = Math.max(...table.paid)
  const minimum = minimumTotal(table)
  const increase = total - current
  if (total === current) return { current, increase, minimum, kind: 'call' as const }
  if (total < minimum) return { current, increase, minimum, kind: 'short' as const }
  const raised = play(table, 'raise', total)
  return {
    current,
    increase,
    minimum,
    kind: total === minimum ? ('minimum' as const) : ('raise' as const),
    next: minimumTotal(raised),
  }
}

function replayAllIn(current: Step, solved: boolean): Table {
  const { pockets, board, pot, balances, bet } = lesson.allIn
  const lunaPlays = current.case === 2
  let t = play(
    {
      ...start(pockets),
      balances,
      pot,
      board,
      paid: [0, 0, 0, 0],
      folded: [false, !lunaPlays, true, false],
      pending: lunaPlays ? [3, 0, 1] : [3, 0],
    },
    'bet',
    bet,
  )
  for (const item of lesson.steps.filter((s) => s.case === current.case)) {
    if (item.potIndex !== undefined) t = { ...t, shown: true, won: [] }
    if (item === current && !solved) return t
    if (item.actions) {
      t = decision(item, item.answer!, t)
      if (lunaPlays) t = play(t, 'call')
    } else if (item.potIndex !== undefined) {
      t = awardPot(t, item.potIndex)
    } else {
      t = splitRiver(t)
    }
    if (item === current) return t
  }
  throw Error('Caso de all-in inexistente')
}

export function replay({ step, solved, challenge }: Progress): Table {
  if (lesson.steps[step].case) return replayAllIn(lesson.steps[step], solved)
  const data = lesson.challenges[challenge]
  if (lesson.steps[step].id === 'reto') {
    const t = {
      ...start(data.pockets),
      board: data.board,
      shown: true,
      folded: [false, true, true, false],
      balances: [88, 100, 100, 88],
      pot: 24,
      paid: [0, 0, 0, 0],
      pending: [],
    }
    return solved ? collect(t) : t
  }
  let t = start(lesson.pockets)
  const board = lesson.board
  for (const item of lesson.steps) {
    const current = lesson.steps[step] === item
    switch (item.id) {
      case 'pareja':
        t = deal(t, board.slice(0, 3))
        break
      case 'pasar':
        t = play(play(t, 'check'), 'check')
        break
      case 'apostar':
        t = play(play(deal(t, [board[3]]), 'check'), 'check')
        break
      case 'river':
        t = play(deal(t, [board[4]]), 'bet', 6)
        break
      case 'mostrar':
        t = { ...t, shown: true }
        break
    }
    if (current && !solved) return t
    if (item.actions) t = decision(item, item.answer!, t)
    switch (item.id) {
      case 'igualar':
        t = play(play(play(t, 'fold'), 'call'), 'check')
        break
      case 'apostar':
        t = play(play(t, 'fold'), 'call')
        break
      case 'mostrar':
        t = collect(t)
        break
    }
    if (current) return t
  }
  throw Error('Paso inexistente')
}

export function correct(step: Step, t: Table) {
  if (step.potIndex !== undefined) {
    const pot = t.pots![step.potIndex]
    const winner = winners(t, pot.eligible)[0]
    return playerAnswer(step, winner)
  }
  if (step.id === 'pareja')
    return step.choices!.indexOf(names[best([...t.board, ...t.pockets[0]]).score[0]])
  if (t.shown) {
    const wins = winners(t)
    return wins.length > 1 ? 2 : wins[0] === 0 ? 0 : 1
  }
  return step.answer
}

export function playerAnswer(step: Step, seat: number) {
  if (step.id === 'ciegas') return seat - 1
  if (step.id === 'mostrar' || step.id === 'reto') return [0, -1, -1, 1][seat]
  if (step.potIndex !== undefined) return (step.case === 1 ? [0, -1, -1, 1] : [0, 1, -1, 2])[seat]
  return -1
}

export function feedback(step: Step, index: number, t: Table) {
  if (step.actions) {
    try {
      decision(step, index, t)
    } catch (error) {
      if (step.case && step.actions[index] === 'check')
        return 'Bruno ya apostó. Para seguir con menos de 20, puedes poner todas tus fichas.'
      return (error as Error).message
    }
    if (index !== correct(step, t)) {
      const action = step.actions[index]
      if (action === 'fold')
        return 'Puedes retirarte, pero perderías la oportunidad de ganar el bote. Prueba otra vez.'
      if (action === 'raise')
        return 'Subir a 4 es válido. Para seguir con el menor gasto, prueba a cubrir solo la apuesta de Bruno.'
      if (action === 'check') return 'Pasar es válido, pero aquí queremos practicar la primera apuesta.'
      return 'Puedes apostar, pero el objetivo es seguir sin gastar fichas.'
    }
  }
  if (index === correct(step, t)) return ''
  if (step.wrong) return step.wrong[index]
  if (step.id === 'ciegas')
    return index === 1
      ? 'Max pone la ciega pequeña. Busca la ficha blanca con la D.'
      : 'Bruno pone la ciega grande. Mira quién tiene la D.'
  if (step.id === 'pareja')
    return index === 0
      ? 'Hay dos cartas con el mismo valor. Vuelve a contarlas.'
      : 'Un trío necesita tres cartas del mismo valor. Cuenta los ases.'
  return 'Revisa las cinco mejores cartas de cada jugador y vuelve a intentarlo.'
}

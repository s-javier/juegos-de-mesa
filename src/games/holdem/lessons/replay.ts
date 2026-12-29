import type { Frame } from '../../../playback/progress.ts'
import lesson from './home.json' with { type: 'json' }
import {
  start,
  play,
  deal,
  collect,
  awardPot,
  splitRiver,
  minimumTotal,
  type Table,
} from '../rules/holdem.ts'

export { lesson }
export type HandFlow = (typeof lesson.flows)[number]
export type Move = string | { bet: number }
export type Step = Frame & {
  seat?: number
  moves?: Move[]
  show?: boolean
  collect?: boolean
  potIndex?: number
  split?: boolean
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

function opening(flow: HandFlow): Table {
  if (flow.case) {
    const { pockets, board, pot, balances, bet } = lesson.allIn
    const luna = flow.case === 2
    return play(
      {
        ...start(pockets),
        balances,
        pot,
        board,
        paid: [0, 0, 0, 0],
        folded: [false, !luna, true, false],
        pending: luna ? [3, 0, 1] : [3, 0],
      },
      'bet',
      bet,
    )
  }
  if (flow.pockets && flow.board)
    return {
      ...start(flow.pockets),
      board: flow.board,
      shown: true,
      folded: [false, true, true, false],
      balances: [88, 100, 100, 88],
      pot: 24,
      paid: [0, 0, 0, 0],
      pending: [],
    }
  return start(lesson.pockets)
}

export function applyMoves(
  table: Table,
  moves: Move[],
  record?: (move: Move, before: Table, after: Table) => void,
) {
  let t = table
  for (const move of moves) {
    const before = t
    if (typeof move === 'object') t = play(t, 'bet', move.bet)
    else if (move === 'deal') {
      const from = t.board.length
      t = deal(t, lesson.board.slice(from, from ? from + 1 : 3))
    } else if (move === 'call' || move === 'fold' || move === 'check') t = play(t, move)
    else throw Error('Acción desconocida: ' + move)
    record?.(move, before, t)
  }
  return t
}

function apply(table: Table, item: Step) {
  let t = applyMoves(table, item.moves ?? [])
  if (item.split) t = splitRiver(t)
  if (item.show) t = { ...t, shown: true }
  if (item.collect) t = item.potIndex === undefined ? collect(t) : awardPot(t, item.potIndex)
  return t
}

export function replay(id: string) {
  const flow = lesson.flows.find((f) => f.steps.some((s) => s.id === id))
  if (!flow) throw Error('Paso inexistente: ' + id)
  let t = opening(flow)
  for (const item of flow.steps) {
    t = apply(t, item)
    if (item.id === id) return t
  }
  throw Error('Falta el paso ' + id)
}

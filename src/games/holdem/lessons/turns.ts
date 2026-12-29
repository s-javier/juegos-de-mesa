import type { Frame } from '../../../playback/progress.ts'
import content from './turns.json' with { type: 'json' }
import hand from './home.json' with { type: 'json' }
import {
  collect,
  cost,
  deal,
  minimumTotal,
  play,
  players,
  positions,
  start,
  type Table,
} from '../rules/holdem.ts'

export const { flows } = content
export type TurnStep = Frame & { after?: string; rotation?: number }

function closeRound(t: Table) {
  while (t.pending.length) t = play(t, cost(t) ? 'call' : 'check')
  return t
}
const flop = (t: Table) => deal(closeRound(t), hand.board.slice(0, 3))

function raise(before: Table, amount = minimumTotal(before)) {
  return { before, after: play(before, 'raise', amount) }
}

// Cada ejemplo se reconstruye desde el reparto para poder saltar a cualquier paso.
export function exercise(id: string, rotation = 0): { before: Table; after: Table } {
  const four = start(hand.pockets)
  const pair = start(
    hand.pockets.map((cards, i) => (i % 2 === 0 ? cards : [])),
    0,
  )
  function show(before: Table) {
    return { before, after: before }
  }
  switch (id) {
    case 'primero':
      return show(four)
    case 'opcion': {
      const before = play(play(play(four, 'call'), 'call'), 'call')
      return { before, after: play(before, 'check') }
    }
    case 'abrir-flop':
      return show(flop(four))
    case 'pasan': {
      const before = closeRound(flop(four))
      return { before, after: deal(before, [hand.board[3]]) }
    }
    case 'vuelve':
    case 'abrir-river': {
      const turn = deal(closeRound(flop(four)), [hand.board[3]])
      const before = play(play(play(play(turn, 'check'), 'bet', 4), 'call'), 'call')
      const after = play(before, 'fold')
      return id === 'vuelve' ? { before, after } : show(deal(after, [hand.board[4]]))
    }
    case 'sin-fichas':
      four.balances[2] = 1
      return show(flop(four))
    case 'mover': {
      const turn = deal(closeRound(flop(four)), [hand.board[3]])
      const river = closeRound(deal(closeRound(turn), [hand.board[4]]))
      const next = positions(four.pockets, four.dealer).nextDealer
      return { before: collect(river), after: start(hand.pockets, (next + rotation) % players.length) }
    }
    case 'subir':
    case 'completar': {
      const yours = play(play(flop(four), 'bet', 4), 'call')
      if (id === 'subir') return raise(yours, 10)
      const before = play(play(play(yours, 'raise', 10), 'call'), 'call')
      return { before, after: play(before, 'call') }
    }
    case 'minima':
      return raise(play(four, 'raise', 6))
    case 'resubir':
      return raise(play(play(play(four, 'raise', 6), 'raise', 10), 'raise', 18))
    case 'retirados': {
      const before = play(play(play(flop(four), 'bet', 4), 'fold'), 'fold')
      return { before, after: play(before, 'fold') }
    }
    case 'dos-antes':
      return { before: pair, after: closeRound(pair) }
    case 'dos-despues':
      return show(flop(pair))
    case 'dos-cambio':
      return show(start(pair.pockets, positions(pair.pockets, pair.dealer).nextDealer))
    case 'dos-all-in': {
      const t = flop(pair)
      t.balances[2] = 8
      const before = play(play(t, 'bet', 8), 'call')
      const turn = deal(before, [hand.board[3]])
      return { before, after: collect({ ...deal(turn, [hand.board[4]]), shown: true }) }
    }
    default:
      throw Error('Turno desconocido: ' + id)
  }
}

export function turnTable(step: TurnStep) {
  const tables = exercise(step.after ?? step.id, step.rotation)
  return step.after ? tables.after : tables.before
}

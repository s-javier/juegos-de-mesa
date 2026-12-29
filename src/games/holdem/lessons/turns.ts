import type { Frame } from '../../../playback/progress.ts'
import { applyMoves, type Move } from './replay.ts'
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

// Secuencias compartidas por la reconstrucción de ejercicios y su reproducción.
export const turnMoves = {
  opcion: ['call', 'call', 'call'],
  'abrir-flop': ['check', 'deal'],
  pasan: ['check', 'check', 'check', 'check'],
  turn: ['deal'],
  vuelve: ['check', { bet: 4 }, 'call', 'call'],
  'abrir-river': ['fold', 'deal'],
  completar: ['call', 'call'],
  completo: ['call'],
  'dos-despues': ['call', 'check', 'deal'],
  'sin-apuestas': ['deal', 'deal'],
} satisfies Record<string, Move[]>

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
      const before = applyMoves(four, turnMoves.opcion)
      return { before, after: play(before, 'check') }
    }
    case 'abrir-flop':
      return show(applyMoves(exercise('opcion').before, turnMoves['abrir-flop']))
    case 'pasan': {
      const before = applyMoves(flop(four), turnMoves.pasan)
      return { before, after: applyMoves(before, turnMoves.turn) }
    }
    case 'vuelve':
    case 'abrir-river': {
      const before = applyMoves(exercise('pasan').after, turnMoves.vuelve)
      if (id === 'abrir-river') return show(applyMoves(before, turnMoves['abrir-river']))
      return { before, after: play(before, 'fold') }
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
      const before = applyMoves(play(yours, 'raise', 10), turnMoves.completar)
      return { before, after: applyMoves(before, turnMoves.completo) }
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
      return show(applyMoves(pair, turnMoves['dos-despues']))
    case 'dos-cambio':
      return show(start(pair.pockets, positions(pair.pockets, pair.dealer).nextDealer))
    case 'dos-all-in': {
      const t = flop(pair)
      t.balances[2] = 8
      const before = play(play(t, 'bet', 8), 'call')
      const river = applyMoves(before, turnMoves['sin-apuestas'])
      return { before, after: collect({ ...river, shown: true }) }
    }
    default:
      throw Error('Turno desconocido: ' + id)
  }
}

export function turnTable(step: TurnStep) {
  const tables = exercise(step.after ?? step.id, step.rotation)
  return step.after ? tables.after : tables.before
}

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

export const { sections, steps } = content
export type Practice = { id: string; solved: boolean; rotation: number }
export function openPractice(index = 0): Practice {
  return { id: steps[index].id, solved: false, rotation: 0 }
}
export function validPractice(p: Practice) {
  return (
    p &&
    steps.some((s) => s.id === p.id) &&
    typeof p.solved === 'boolean' &&
    Number.isInteger(p.rotation) &&
    p.rotation >= 0 &&
    p.rotation < players.length &&
    (p.rotation === 0 || (p.id === 'mover' && p.solved))
  )
}

type Exercise = {
  before: Table
  after: Table
  kind: 'player' | 'choose' | 'raise'
  answer: number
  order?: number[]
  miss?: string
}

function first(t: Table): Exercise {
  return { before: t, after: t, kind: 'player', answer: t.pending[0], order: t.pending }
}
function choice(before: Table, after: Table, answer: number, miss: string): Exercise {
  return { before, after, kind: 'choose', answer, miss }
}
function raise(before: Table, amount = minimumTotal(before)): Exercise {
  const after = play(before, 'raise', amount)
  return { before, after, answer: amount, kind: 'raise', order: after.pending }
}

function closeRound(t: Table) {
  while (t.pending.length) t = play(t, cost(t) ? 'call' : 'check')
  return t
}
const flop = (t: Table) => deal(closeRound(t), hand.board.slice(0, 3))

export function exercise(p: Practice): Exercise {
  const four = start(hand.pockets)
  const pair = start(
    hand.pockets.map((cards, i) => (i % 2 === 0 ? cards : [])),
    0,
  )
  switch (p.id) {
    case 'primero':
      return first(four)
    case 'opcion': {
      const before = play(play(play(four, 'call'), 'call'), 'call')
      return choice(
        before,
        play(before, 'check'),
        before.pending.length ? 1 : 0,
        'Bruno aún no ha decidido. Si nadie subió, puede pasar o subir.',
      )
    }
    case 'abrir-flop':
      return first(flop(four))
    case 'pasan': {
      const before = closeRound(flop(four))
      return choice(
        before,
        deal(before, [hand.board[3]]),
        before.pending.length ? 1 : 0,
        'Ya todos pasaron sin apostar. No queda ninguna decisión pendiente.',
      )
    }
    case 'vuelve':
    case 'abrir-river': {
      const turn = deal(closeRound(flop(four)), [hand.board[3]])
      const before = play(play(play(play(turn, 'check'), 'bet', 4), 'call'), 'call')
      const after = play(before, 'fold')
      if (p.id === 'vuelve') return { ...first(before), after, order: undefined }
      return first(deal(after, [hand.board[4]]))
    }
    case 'sin-fichas': {
      four.balances[2] = 1
      return first(flop(four))
    }
    case 'mover': {
      const turn = deal(closeRound(flop(four)), [hand.board[3]])
      const river = closeRound(deal(closeRound(turn), [hand.board[4]]))
      const before = collect(river)
      const next = positions(four.pockets, four.dealer).nextDealer
      const after = start(hand.pockets, (next + p.rotation) % players.length)
      return { kind: 'player', before, after, answer: next, order: after.pending }
    }
    case 'subir':
    case 'completar': {
      const yours = play(play(flop(four), 'bet', 4), 'call')
      if (p.id === 'subir') return raise(yours, 10)
      const before = play(play(play(yours, 'raise', 10), 'call'), 'call')
      return choice(
        before,
        play(before, 'call'),
        [4, 6, 10].indexOf(cost(before)),
        'Para igualar, Bruno solo añade la diferencia entre 10 y las 4 que ya puso.',
      )
    }
    case 'minima':
      return raise(play(four, 'raise', 6))
    case 'resubir':
      return raise(play(play(play(four, 'raise', 6), 'raise', 10), 'raise', 18))
    case 'retirados': {
      const before = play(play(play(flop(four), 'bet', 4), 'fold'), 'fold')
      const after = play(before, 'fold')
      return choice(
        before,
        after,
        after.won.length ? 0 : 1,
        'Solo queda Max. No hace falta repartir más cartas si nadie le disputa el bote.',
      )
    }
    case 'dos-antes':
      return { ...first(pair), after: closeRound(pair) }
    case 'dos-despues':
      return first(flop(pair))
    case 'dos-cambio':
      return first(start(pair.pockets, positions(pair.pockets, pair.dealer).nextDealer))
    case 'dos-all-in': {
      const t = flop(pair)
      t.balances[2] = 8
      const before = play(play(t, 'bet', 8), 'call')
      const turn = deal(before, [hand.board[3]])
      const after = collect({ ...deal(turn, [hand.board[4]]), shown: true })
      return choice(
        before,
        after,
        turn.pending.length ? 0 : 1,
        'Para apostar tiene que quedar alguien que pueda responder. Max ya no tiene fichas.',
      )
    }
    default:
      throw Error('Ejercicio desconocido: ' + p.id)
  }
}

export function assess(p: Practice, scene: Exercise, value: number) {
  const t = scene.before
  if (scene.kind === 'raise') {
    try {
      play(t, 'raise', value)
    } catch (error) {
      return (error as Error).message
    }
    if (value !== scene.answer)
      return p.id === 'subir'
        ? 'Esa subida es válida. En este ejercicio queremos aumentar exactamente 6 sobre 4.'
        : 'Puedes subir a ese total, pero aún puedes hacerlo por menos.'
  }
  if (value === scene.answer) return ''
  if (scene.miss) return scene.miss
  if (t.folded[value]) return players[value] + ' se retiró y ya no tiene turno en esta mano.'
  if (!t.balances[value]) return players[value] + ' está all-in. Conserva sus cartas, pero ya no apuesta.'
  return steps.find((s) => s.id === p.id)!.hint
}

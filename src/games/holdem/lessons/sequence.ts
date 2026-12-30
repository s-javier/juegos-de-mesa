import { players, positions, previousPot, type Table } from '../rules/holdem.ts'
import { applyMoves, replay, type Move, type Step } from './replay.ts'
import { flows, turnMoves, turnTable, type TurnStep } from './turns.ts'
import { beforeCollection } from './bets.ts'
import { playerTurn, type Turn } from '../../../playback/turn.ts'

export type PokerStep = Step & TurnStep
export type PokerCue = {
  title: string
  body: string
  duration: number
  table: Table
  actor?: number
  before?: Table
  result?: boolean
  dealing?: boolean
  community?: boolean
  gathering?: boolean
  revealed?: number[]
}

const exerciseMoves = new Map(Object.entries(turnMoves))
const turns = new Set(flows.flatMap((flow) => flow.steps.map((step) => step.id)))
export const isTurn = (step: PokerStep) => turns.has(step.id)
export const tableFor = (step: PokerStep) => (isTurn(step) ? turnTable(step) : replay(step.id))

export function turnFor(step: PokerStep, table: Table, cue?: PokerCue): Turn {
  if (step.id === 'bienvenida' || cue?.dealing) {
    const seat = table.dealer
    return { seat, label: seat === 0 ? 'Repartes tú' : 'Reparte ' + players[seat] }
  }
  // Durante una acción la mesa ya contiene sus efectos y el siguiente turno pendiente.
  if (cue && !cue.result) {
    if (cue.actor !== undefined) return playerTurn(players, cue.actor)
    return { label: cue.community ? 'Reparto de cartas' : 'Apuestas cerradas' }
  }
  if (table.pending.length) return playerTurn(players, table.pending[0])
  if (table.won.length) return { label: table.pot ? 'Reparto de botes' : 'Fin de la mano' }
  return { label: table.shown ? 'Comparación de manos' : 'Apuestas cerradas' }
}

function decision(before: Table, table: Table, move: Move): PokerCue {
  const actor = before.pending[0]
  const name = players[actor]
  const you = actor === 0
  const spent = table.paid[actor] - before.paid[actor]
  const action = { table, actor, before }
  if (move === 'fold')
    return {
      ...action,
      duration: 1250,
      title: you ? 'Te retiras' : name + ' se retira',
      body: you ? 'Dejas de disputar el bote.' : name + ' deja de disputar el bote.',
    }
  if (move === 'check')
    return {
      ...action,
      duration: 1050,
      title: you ? 'Pasas' : name + ' pasa',
      body: table.pending.length ? 'El turno avanza sin añadir fichas.' : 'Se cierra la ronda de apuestas.',
    }
  if (!table.balances[actor])
    return {
      ...action,
      duration: 1450,
      title: you ? 'Vas all-in' : name + ' va all-in',
      body: (you ? 'Pones tus' : 'Pone sus') + ' últimas ' + spent + ' fichas.',
    }
  if (move === 'call')
    return {
      ...action,
      duration: 1350,
      title: you ? 'Igualas' : name + ' iguala',
      body:
        (you ? 'Añades ' : 'Añade ') +
        (spent === 1 ? '1 ficha' : spent + ' fichas') +
        (before.paid[actor] ? ' para llegar a ' + table.paid[actor] + '.' : ' para cubrir la apuesta.'),
    }
  if (move === 'raise')
    return {
      ...action,
      duration: 1250,
      title: (you ? 'Subes a ' : name + ' sube a ') + table.paid[actor],
      body: (you ? 'Pones ' : 'Pone ') + spent + ' fichas. La subida es de ' + table.minRaise + '.',
    }
  return {
    ...action,
    duration: 1250,
    title: you ? 'Apuestas' : name + ' apuesta',
    body: 'La apuesta es de ' + spent + ' fichas.',
  }
}

function community(table: Table): PokerCue[] {
  const count = table.board.length
  if (count === 3)
    return [1, 2, 3].map((n) => ({
      table: { ...table, board: table.board.slice(0, n) },
      community: true,
      title: 'Flop',
      body: 'Las tres primeras cartas son comunes.',
      duration: n === 3 ? 680 : 360,
    }))
  return [
    {
      table,
      community: true,
      duration: 1150,
      title: count === 4 ? 'Turn' : 'River',
      body: count === 4 ? 'Se descubre la cuarta carta común.' : 'Se descubre la última carta común.',
    },
  ]
}

// Solo se reproduce al avanzar. Los saltos, la vuelta atrás y la carga usan la mesa final.
export function sequence(from: PokerStep | undefined, to: PokerStep): PokerCue[] {
  const target = tableFor(to)
  function result(before?: Table): PokerCue {
    return {
      title: to.title,
      body: to.body,
      table: target,
      before,
      result: true,
      duration: target.won.length ? 800 : 650,
    }
  }
  if (!from) return target.paid.some(Boolean) || target.won.length ? [result()] : []
  const initial = tableFor(from)
  // Estas subidas se reconstruyen directamente en el ejercicio, sin una lista de jugadas.
  if (['subida', 'minimo', 'resubir', 'resubida'].includes(to.id))
    return [decision(initial, target, 'raise')]
  if (to.id === 'ciegas')
    return [
      {
        table: target,
        dealing: true,
        actor: target.dealer,
        duration: 1950,
        title: 'Reparto',
        body: 'Luna da una carta por turno, en dos vueltas.',
      },
    ]
  const cues: PokerCue[] = []
  function gather(table: Table) {
    const amount = table.pot - previousPot(table)
    const caption = { title: 'Al bote', body: 'Se reúnen las ' + amount + ' fichas de esta ronda.' }
    cues.push({ ...caption, table, gathering: true, duration: 450 })
    if (target.board.length > table.board.length) {
      cues.push({ ...caption, table: { ...table, paid: table.paid.map(() => 0) }, duration: 650 })
    }
  }

  const moves = to.moves ?? exerciseMoves.get(to.id) ?? []
  const table = applyMoves(initial, moves, (move, before, after) => {
    if (move === 'deal') {
      if (before.paid.some(Boolean)) gather(before)
      cues.push(...community(after))
    } else {
      cues.push(decision(before, after, move))
    }
  })
  if (target.board.length === initial.board.length) {
    const collection = beforeCollection(initial, target, to.id)
    if (collection) gather(collection.table)
  }

  // Al retirarse el último rival, el motor ya ha pagado el bote.
  if (to.id === 'solo') {
    cues.push(decision(initial, { ...initial, folded: target.folded, pending: [] }, 'fold'))
  }
  if (target.shown && !initial.shown) {
    const revealed: number[] = []
    const showdown = { ...table, paid: table.paid.map(() => 0) }
    for (const seat of positions(table.pockets, table.dealer).postflop) {
      if (seat === 0 || table.folded[seat]) continue
      revealed.push(seat)
      cues.push({
        table: showdown,
        revealed: [...revealed],
        actor: seat,
        duration: 1100,
        title: players[seat] + ' muestra su mano',
        body: 'Se comparan las mejores cinco cartas de cada mano.',
      })
    }
  }
  // Incluye las animaciones que antes solo se activaban al montar la mesa final.
  if (target.won.length || !cues.length) cues.push(result(cues.at(-1)?.table ?? initial))
  return cues
}

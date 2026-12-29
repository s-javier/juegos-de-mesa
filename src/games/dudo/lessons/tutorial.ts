import lesson from './first.json' with { type: 'json' }
import { storageKey, type Frame } from '../../../playback/progress.ts'
import { calzo, calzoAvailability, challenge, type Bid } from '../rules/dudo.ts'

export { lesson }
export const players = ['Tú', 'Luna', 'Bruno']
export const initialDice = lesson.rounds.opening.flat().length
export type Step = Frame & { round?: string; bid?: Bid; bidder?: number; doubt?: number; calzo?: number }

export function scene(item: Step) {
  const group = lesson.flows.find((flow) => flow.steps.some((s) => s.id === item.id))!
  const round = item.round ?? group.round
  const hands = lesson.rounds[round as keyof typeof lesson.rounds]
  const sizes = hands.map((hand) => hand.length)
  const { bid, bidder, doubt, calzo: caller } = item
  const result =
    bid && bidder !== undefined && caller !== undefined
      ? calzo(hands, bid, bidder, caller, initialDice)
      : bid && bidder !== undefined && doubt !== undefined
        ? challenge(hands, bid, bidder, doubt)
        : undefined
  if (result === null) throw Error('Calzo no permitido en ' + item.id)
  const visible = hands.map((dice, i) => (result || (i === 0 && item.id !== 'mesa') ? dice : null))
  const availability =
    ['limites', 'calzo'].includes(group.id) && !result ? calzoAvailability(initialDice, sizes, 0) : undefined
  return { item, visible, sizes, bid, bidder, result, availability }
}

export function legacy() {
  const ids = ['mesa', 'contar', 'cantar', 'subir', 'dudar', 'ases', 'volver', 'exacto', 'duelo']
  const recent = localStorage.getItem(storageKey(lesson, 2))
  if (recent) ids.splice(5, 0, 'calzar', 'limite')
  const old = recent ?? localStorage.getItem(storageKey(lesson, 1))
  if (old) return ids[JSON.parse(old).step]
}

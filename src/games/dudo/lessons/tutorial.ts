import lesson from './first.json' with { type: 'json' }
import {
  calzo,
  calzoAvailability,
  canBid,
  challenge,
  countMatches,
  minimum,
  type Bid,
} from '../rules/dudo.ts'

export { lesson }
export const players = ['Tú', 'Luna', 'Bruno']
export type Move = 'raise' | 'calzo' | 'doubt'
export type Progress = { step: number; solved: boolean; move?: Move; lastHand?: boolean }
export const initialDice = lesson.rounds.opening.flat().length
export const initial: Progress = { step: 0, solved: false }
export const key = ['juegos-de-mesa', lesson.game, lesson.edition, lesson.id, lesson.version].join('/')
export const first = { count: 3, face: 4 }
export const previous = { count: 4, face: 4 }
export const target = { count: 5, face: 4 }
export const toAces = { count: 6, face: 5 }
export const aces = { count: minimum(toAces, 1), face: 1 }
export const fromAces = { count: minimum(aces, 3), face: 3 }

export function scene({ step, solved, move, lastHand }: Progress) {
  const raised = move === 'raise'
  const item = lesson.steps[step]
  const round = item.alternative && lastHand ? item.alternative : item.round
  const hands = lesson.rounds[round as keyof typeof lesson.rounds]
  const sizes = hands.map((hand) => hand.length)
  let bid: Bid | undefined
  let bidder = 0
  let challenger: number | undefined
  switch (item.id) {
    case 'cantar':
      bid = first
      break
    case 'subir':
      bid = solved ? target : previous
      bidder = solved ? 0 : 2
      break
    case 'dudar':
      bid = { count: raised ? 8 : 7, face: 4 }
      bidder = raised ? 0 : 2
      if (solved) challenger = raised ? 1 : 0
      break
    case 'calzar':
    case 'limite':
      bid = item.bid
      bidder = 2
      if (solved) challenger = 0
      break
    case 'ases':
      bid = solved ? aces : toAces
      bidder = solved ? 0 : 2
      break
    case 'volver':
      bid = solved ? fromAces : aces
      bidder = solved ? 1 : 0
      break
    case 'exacto':
      bid = { count: 3, face: 5 }
      bidder = 1
      challenger = 2
      break
    case 'duelo':
      bid = { count: 2, face: 5 }
      bidder = 1
      if (solved) challenger = 0
      break
  }
  const availability = ['dudar', 'calzar', 'limite', 'duelo'].includes(item.id)
    ? calzoAvailability(initialDice, sizes, 0)
    : undefined
  const calledCalzo = solved && move === 'calzo'
  let result: ReturnType<typeof challenge> | undefined
  if (bid && challenger !== undefined) {
    if (calledCalzo) {
      const outcome = calzo(hands, bid, bidder, challenger, initialDice)
      if (!outcome) throw new Error('El calzo no está permitido en esta posición.')
      result = outcome
    } else {
      result = challenge(hands, bid, bidder, challenger)
    }
  }
  const visible = hands.map((dice, i) => (result || (i === 0 && item.id !== 'mesa') ? dice : null))
  return { item, visible, sizes, bid, bidder, challenger, result, availability, calledCalzo }
}

export function checkRaise(bid: Bid) {
  if (!canBid(previous, bid)) {
    if (bid.face === 1)
      return 'Para pasar a ases aquí necesitas al menos tres. Lo veremos en el paso de ases.'
    return 'Ese canto no supera el de Bruno. Sube la cantidad o, si la mantienes, elige una pinta más alta.'
  }
  if (bid.face !== target.face || bid.count !== target.count)
    return 'Es una subida válida. Para este ejercicio conserva la pinta de Bruno y suma solo un dado a la cantidad.'
  return ''
}

export function checkMinimum(answer: number, expected: Bid) {
  if (answer === expected.count) return ''
  return answer > expected.count
    ? 'Podrías cantar esa cantidad, pero hay una subida menor.'
    : 'Esa cantidad todavía no alcanza. Revisa si sumaste uno al final.'
}

export function explanation(state: Progress) {
  const { item, result, bid, visible, calledCalzo, sizes } = scene(state)
  if (!result || !bid) return item.success
  const ones = countMatches(
    visible.flatMap((hand) => hand ?? []),
    1,
  )
  if (calledCalzo) {
    if (result.loser === null)
      return `¡Calzaste! Dos cincos y un as suman justo tres. Ganas un dado y pasas de ${sizes[0]} a ${result.remaining[0]}. Puedes superar los cinco dados iniciales. Tú abres la próxima ronda.`
    if (result.winner !== null)
      return `Solo cuenta el as de Luna. Hay un cinco y necesitabas dos. Pierdes tu último dado y gana ${players[result.winner]}. Prueba a dudar con los mismos dados.`
    if (!result.remaining[0])
      return `Dos treses y un as suman ${result.total}. Hay más de los ${bid.count} que cantó Bruno. Pierdes tu último dado y sales de la partida. Empieza ${players[result.next]}, la siguiente persona en juego.`
    return `Hay ${result.total} cuatros contando los ases, menos de los ${bid.count} que cantó Bruno. Pierdes un dado y abres la próxima ronda. Si hubieras dudado, Bruno habría perdido uno.`
  }
  if (item.id === 'calzar')
    return 'Dos cincos y un as suman tres. El canto era exacto, así que al dudar pierdes un dado y te toca abrir. Prueba «¡Calzo!» con los mismos dados.'
  if (item.id === 'dudar') {
    const raised = state.move === 'raise'
    const action = raised ? 'Subiste a ocho y Luna dudó.' : '¡Bien dudado!'
    const loss = raised
      ? 'Pierdes un dado y abres la próxima ronda.'
      : 'Bruno pierde un dado y abre la próxima ronda.'
    return `${action} Hay ${result.total - ones} cuatros y ${ones} ases. Son ${result.total} en total, menos de ${bid.count}. ${loss}`
  }
  if (item.id === 'exacto')
    return 'Dos cincos y un as suman tres. El canto se cumple incluso si es exacto. Bruno dudó y perdió su último dado. Sale de la partida y empiezas tú.'
  return '¡Ganaste! El as de Luna cuenta como un cinco, pero tu dos no. Solo había un cinco. Luna pierde su último dado y tú conservas el tuyo.'
}

const oldSteps = ['mesa', 'contar', 'cantar', 'subir', 'dudar', 'ases', 'volver', 'exacto', 'duelo']
export const previousKey = ['juegos-de-mesa', lesson.game, lesson.edition, lesson.id, 1].join('/')

export function resume(hash: string) {
  const linked = lesson.steps.findIndex((item) => hash === '#leccion/' + lesson.id + '/paso/' + item.id)
  if (linked >= 0) return { progress: { ...initial, step: linked }, linked: true }
  try {
    const current = localStorage.getItem(key)
    const data = current ?? localStorage.getItem(previousKey)
    if (!data) return { progress: initial }
    const value = JSON.parse(data)
    const step =
      current === null ? lesson.steps.findIndex((item) => item.id === oldSteps[value.step]) : value.step
    const move = current === null ? (value.raised ? 'raise' : undefined) : value.move
    const id = lesson.steps[step]?.id
    if (
      Number.isInteger(value.step) &&
      id &&
      typeof value.solved === 'boolean' &&
      (!value.solved || step > 0) &&
      (value.lastHand === undefined || (id === 'limite' && typeof value.lastHand === 'boolean')) &&
      (id !== 'limite' || !value.solved || (value.lastHand && move === 'calzo')) &&
      (move === undefined ||
        (value.solved &&
          ((move === 'raise' && id === 'dudar') ||
            (move === 'calzo' && ['dudar', 'calzar', 'limite', 'duelo'].includes(id)) ||
            (move === 'doubt' && ['dudar', 'calzar', 'duelo'].includes(id)))))
    )
      return { progress: { step, solved: value.solved, move, lastHand: value.lastHand } as Progress }
    return { progress: initial, warning: 'El avance anterior no es compatible. Empezamos de nuevo.' }
  } catch {
    return { progress: initial, warning: 'No pudimos leer tu avance. Puedes jugar desde el inicio.' }
  }
}

export type Bid = { count: number; face: number }

export function matches(die: number, face: number) {
  return die === face || die === 1
}

export function countMatches(dice: number[], face: number) {
  return dice.filter((die) => matches(die, face)).length
}

// Variante chilena de esta mesa. Al pasar a ases se exige más de la mitad.
export function minimum(previous: Bid, face: number) {
  if (previous.face === face) return previous.count + 1
  if (face === 1) return Math.floor(previous.count / 2) + 1
  if (previous.face === 1) return previous.count * 2 + 1
  return previous.count + (face > previous.face ? 0 : 1)
}

export function canBid(previous: Bid | null, bid: Bid) {
  return (
    Number.isInteger(bid.face) &&
    bid.face >= 1 &&
    bid.face <= 6 &&
    Number.isInteger(bid.count) &&
    bid.count > 0 &&
    (previous ? bid.count >= minimum(previous, bid.face) : bid.face !== 1)
  )
}

export function calzoAvailability(initialDice: number, sizes: number[], seat: number) {
  const total = sizes.reduce((sum, size) => sum + size, 0)
  const threshold = Math.ceil(initialDice / 2)
  const lastDie = sizes[seat] === 1
  const allowed = sizes[seat] > 0 && (total >= threshold || lastDie)
  return { total, threshold, lastDie, allowed }
}

function settle(hands: number[][], total: number, seat: number, change: 1 | -1) {
  const remaining = hands.map((dice, index) => dice.length + (index === seat ? change : 0))
  const active = remaining.flatMap((count, index) => (count > 0 ? [index] : []))
  const next = active.find((index) => index >= seat) ?? active[0]
  const loser = change === -1 ? seat : null
  return { total, loser, remaining, next, winner: active.length === 1 ? active[0] : null }
}

export function challenge(hands: number[][], bid: Bid, bidder: number, challenger: number) {
  const total = countMatches(hands.flat(), bid.face)
  return settle(hands, total, total < bid.count ? bidder : challenger, -1)
}

export function nextPlayer(sizes: number[], bidder: number) {
  for (let offset = 1; offset < sizes.length; offset++) {
    const seat = (bidder + offset) % sizes.length
    if (sizes[seat]) return seat
  }
  throw Error('No queda nadie para responder al canto')
}

export function calzo(hands: number[][], bid: Bid, bidder: number, caller: number, initialDice: number) {
  const sizes = hands.map((hand) => hand.length)
  if (!sizes[bidder] || bidder === caller || !calzoAvailability(initialDice, sizes, caller).allowed)
    return null
  if (nextPlayer(sizes, bidder) !== caller) return null
  const total = countMatches(hands.flat(), bid.face)
  return settle(hands, total, caller, total === bid.count ? 1 : -1)
}

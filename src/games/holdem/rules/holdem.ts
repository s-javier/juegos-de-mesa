export const players = ['Tú', 'Luna', 'Max', 'Bruno'] as const
export const ranks = '23456789TJQKA'
export const suits = { s: 'picas', h: 'corazones', d: 'diamantes', c: 'tréboles' }
export const names = [
  'Carta alta',
  'Pareja',
  'Doble pareja',
  'Trío',
  'Escalera',
  'Color',
  'Full',
  'Póker',
  'Escalera de color',
  'Escalera real',
]

export function compare(a: number[], b: number[]) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]
  return 0
}

// La categoría se compara primero. Los demás valores desempatan en orden.
function rankFive(cards: string[]) {
  const values = cards.map((c) => ranks.indexOf(c[0]) + 2)
  const count = (v: number) => values.filter((x) => x === v).length
  const sorted = [...new Set(values)].sort((a, b) => count(b) - count(a) || b - a)
  const [a, b] = sorted
  const flush = cards.every((c) => c[1] === cards[0][1])
  const top = sorted.length === 5 && (a - sorted[4] === 4 ? a : sorted.join() === '14,5,4,3,2' ? 5 : 0)
  if (top && flush) return [top === 14 ? 9 : 8, top]
  if (count(a) === 4) return [7, a, b]
  if (count(a) === 3 && count(b) === 2) return [6, a, b]
  if (flush) return [5, ...sorted]
  if (top) return [4, top]
  if (count(a) === 3) return [3, ...sorted]
  if (count(a) === 2) return [count(b) === 2 ? 2 : 1, ...sorted]
  return [0, ...sorted]
}

export function best(cards: string[]) {
  if (cards.length < 5 || cards.length > 7) throw Error('Se necesitan entre 5 y 7 cartas')
  let winner = { cards: [] as string[], score: [-1] }
  function choose(from: number, hand: string[]) {
    if (hand.length === 5) {
      const score = rankFive(hand)
      if (compare(score, winner.score) > 0) winner = { cards: hand, score }
      return
    }
    for (let i = from; i < cards.length; i++) choose(i + 1, [...hand, cards[i]])
  }
  choose(0, [])
  return winner
}

export type Action = 'call' | 'fold' | 'check' | 'bet' | 'raise'
export type Pot = {
  amount: number
  eligible: number[]
  awardedTo?: number[]
}
export type Table = {
  dealer: number
  balances: number[]
  paid: number[]
  folded: boolean[]
  pending: number[]
  pot: number
  pots?: Pot[]
  refund?: { seat: number; amount: number }
  board: string[]
  pockets: string[][]
  shown: boolean
  won: number[]
  minRaise: number
}
// Los índices de asiento avanzan en sentido horario. Una mano vacía indica un sitio libre.
function clockwise(after: number, occupied: number[]) {
  return players.map((_, i) => (after + i + 1) % players.length).filter((i) => occupied.includes(i))
}

export function positions(pockets: string[][], dealer: number) {
  const seats = pockets.flatMap((cards, i) => (cards.length ? [i] : []))
  if (!seats.includes(dealer) || seats.length < 2) throw Error('Faltan jugadores o repartidor')
  const postflop = clockwise(dealer, seats)
  const small = seats.length === 2 ? dealer : postflop[0]
  const big = seats.length === 2 ? postflop[0] : postflop[1]
  return { small, big, preflop: clockwise(big, seats), postflop, nextDealer: postflop[0] }
}

function canAct(t: Table, order: number[]) {
  const active = order.filter((p) => !t.folded[p] && t.balances[p] > 0)
  return active.length > 1 ? active : []
}

export function start(pockets: string[][], dealer = 1): Table {
  const { small, big, preflop } = positions(pockets, dealer)
  const paid = players.map((_, i) => (i === small ? 1 : i === big ? 2 : 0))
  return {
    dealer,
    balances: paid.map((amount, i) => (pockets[i].length ? 100 - amount : 0)),
    paid,
    pending: preflop,
    pot: 3,
    folded: pockets.map((cards) => !cards.length),
    board: [],
    pockets,
    shown: false,
    won: [],
    minRaise: 2,
  }
}

export function cost(t: Table) {
  return Math.max(...t.paid) - t.paid[t.pending[0]]
}

export function minimumTotal(t: Table) {
  return Math.max(...t.paid) + t.minRaise
}

// Las subidas de los ejercicios son completas. Al igualar se puede agotar el saldo.
export function play(t: Table, action: Action, amount = 0): Table {
  const [p, ...pending] = t.pending
  if (p === undefined || t.shown) throw Error('La ronda terminó')
  const due = cost(t)
  const high = Math.max(...t.paid)
  const next = { ...t, pending, paid: [...t.paid], balances: [...t.balances], folded: [...t.folded] }
  let spend = 0
  switch (action) {
    case 'fold':
      next.folded[p] = true
      break
    case 'check':
      if (due) throw Error('Hay una apuesta pendiente. Para seguir, debes igualarla o subirla.')
      break
    case 'call':
      if (!due) throw Error('No hay nada que igualar. Puedes pasar sin poner fichas.')
      spend = Math.min(due, t.balances[p])
      break
    case 'bet':
    case 'raise':
      if ((action === 'bet') !== (high === 0))
        throw Error(high ? 'Ya hay una apuesta. Puedes subirla.' : 'Primero hay que apostar.')
      if (!Number.isInteger(amount) || amount < minimumTotal(t))
        throw Error(`El mínimo es ${minimumTotal(t)} fichas.`)
      spend = amount - t.paid[p]
      next.minRaise = amount - high
      next.pending = [1, 2, 3].map((n) => (n + p) % 4).filter((i) => !t.folded[i] && t.balances[i] > 0)
      break
    default:
      throw Error('Acción desconocida')
  }
  if (spend > t.balances[p]) throw Error('No tienes suficientes fichas.')
  next.paid[p] += spend
  next.balances[p] -= spend
  next.pot += spend
  if (next.folded.filter(Boolean).length === 3) return collect(next, [next.folded.indexOf(false)])
  return next
}

export function deal(t: Table, cards: string[]): Table {
  if (t.pending.length || t.won.length || t.board.length >= 5 || cards.length !== (t.board.length ? 1 : 3))
    throw Error('Reparto fuera de turno')
  return {
    ...t,
    board: [...t.board, ...cards],
    paid: [0, 0, 0, 0],
    minRaise: 2,
    pending: canAct(t, positions(t.pockets, t.dealer).postflop),
  }
}

export function winners(t: Table, eligible = [0, 1, 2, 3]) {
  const standing = eligible.filter((i) => !t.folded[i])
  const hands = standing.map((i) => best([...t.board, ...t.pockets[i]]).score)
  const highest = hands.reduce((a, b) => (compare(a, b) > 0 ? a : b))
  return standing.filter((_, i) => compare(hands[i], highest) === 0)
}

function pay(t: Table, amount: number, won: number[]): Table {
  if (amount % won.length) throw Error('Revisa el reparto de la ficha sobrante')
  return {
    ...t,
    won,
    pending: [],
    pot: t.pot - amount,
    balances: t.balances.map((n, i) => n + (won.includes(i) ? amount / won.length : 0)),
  }
}

export function collect(t: Table, won = winners(t)): Table {
  if (t.pots) throw Error('Reparte cada bote por separado.')
  return pay(t, t.pot, won)
}

export function previousPot(t: Table) {
  return t.pot - t.paid.reduce((sum, amount) => sum + amount, 0)
}

// Todos los jugadores activos llegaron al river con la misma aportación previa.
export function splitRiver(t: Table): Table {
  if (t.board.length !== 5 || t.pending.length || t.pots || t.won.length)
    throw Error('Cierra las apuestas del river antes de separar los botes.')
  const balances = [...t.balances]
  const pots: Pot[] = []
  let refund: Table['refund']
  let lower = 0
  for (const limit of [...new Set(t.paid)].sort((a, b) => a - b)) {
    if (!limit) continue
    const contributors = t.paid.flatMap((amount, i) => (amount >= limit ? [i] : []))
    const amount = (limit - lower) * contributors.length
    if (contributors.length === 1) {
      refund = { seat: contributors[0], amount }
      balances[refund.seat] += amount
    } else pots.push({ amount, eligible: contributors.filter((i) => !t.folded[i]) })
    lower = limit
  }
  if (!pots.length) throw Error('Faltan aportes para separar los botes.')
  pots[0].amount += previousPot(t)
  return {
    ...t,
    balances,
    pots,
    refund,
    pot: pots.reduce((sum, p) => sum + p.amount, 0),
    paid: t.paid.map(() => 0),
  }
}

export function awardPot(t: Table, index: number): Table {
  const pot = t.pots?.[index]
  if (!t.shown || !pot || pot.awardedTo) throw Error('Este bote no está disponible.')
  const won = winners(t, pot.eligible)
  return {
    ...pay(t, pot.amount, won),
    pots: t.pots?.map((p, i) => (i === index ? { ...p, awardedTo: won } : p)),
  }
}

export function visible(t: Table, i: number) {
  if (t.folded[i]) return []
  return !i || t.shown ? t.pockets[i] : ['', '']
}

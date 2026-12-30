export type Turn = { label: string; seat?: number }

export function playerTurn(players: readonly string[], seat: number): Turn {
  return { seat, label: seat === 0 ? 'Tu turno' : 'Turno de ' + players[seat] }
}

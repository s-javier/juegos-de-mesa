import { previousPot, type Table } from '../rules/holdem.ts'
import { exercise } from './turns.ts'

// Estos pasos terminan la ronda con la última igualada, sin repartir otra carta.
function closesWithCall(step: string) {
  return step === 'cubierta' || step === 'completo'
}

export function potDisplay(table: Table, step: string, gathering = false) {
  const showBets = !table.shown && !table.won.length && (gathering || !closesWithCall(step))
  return { showBets, center: showBets ? previousPot(table) : table.pot }
}

// Estado inmediatamente anterior a recoger las fichas, aún sin las cartas de la ronda siguiente.
export function beforeCollection(from: Table, to: Table, step: string) {
  if (closesWithCall(step)) return { table: to, waitForCall: true }
  if (to.board.length <= from.board.length || !from.paid.some(Boolean)) return null
  if (step === 'dos-despues') return { table: exercise('dos-antes').after, waitForCall: true }
  return { table: from, waitForCall: false }
}

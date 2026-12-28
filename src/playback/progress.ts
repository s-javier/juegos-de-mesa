import { initial, lesson, type Progress } from '../games/holdem/lessons/replay'

import { validPractice } from '../games/holdem/lessons/turns'

export const storageKey = ['juegos-de-mesa', lesson.game, lesson.edition, lesson.id, lesson.version].join(
  '/',
)
export function resume() {
  try {
    const text = localStorage.getItem(storageKey)
    if (!text) return { progress: initial }
    const value: Progress = JSON.parse(text)
    if (
      (value.practice === undefined || validPractice(value.practice)) &&
      Number.isInteger(value.step) &&
      lesson.steps[value.step] &&
      typeof value.solved === 'boolean' &&
      Number.isInteger(value.challenge) &&
      lesson.challenges[value.challenge] &&
      (!value.solved || value.step > 0)
    ) {
      return { progress: value }
    }
  } catch {
    return { progress: initial, warning: 'No se pudo leer el progreso. Puedes seguir jugando.' }
  }
  return { progress: initial, warning: 'El progreso guardado no es compatible. Empezamos desde el inicio.' }
}

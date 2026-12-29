export type Frame = { id: string; title: string; body: string; next?: string }
export type Flow<T extends Frame = Frame> = { id: string; title: string; steps: T[] }
export type Lesson = { game: string; edition: string; id: string; version: number }
export type Position = { flow: string; steps: Record<string, string> }

export function storageKey(lesson: Lesson, version = lesson.version) {
  return ['juegos-de-mesa', lesson.game, lesson.edition, lesson.id, version].join('/')
}

function locate(flows: Flow[], id: string) {
  const flow = flows.find((f) => f.steps.some((step) => step.id === id))
  if (flow) return { flow: flow.id, steps: { [flow.id]: id } }
}

export function resume(lesson: Lesson, flows: Flow[], hash: string, legacy: () => string | undefined) {
  const prefix = '#leccion/' + lesson.id + '/paso/'
  const linked = hash.startsWith(prefix) && locate(flows, hash.slice(prefix.length))
  if (linked) return { position: linked, linked: true }
  const position = locate(flows, flows[0].steps[0].id)!
  try {
    const data = localStorage.getItem(storageKey(lesson))
    if (!data) {
      const old = legacy()
      return { position: old ? (locate(flows, old) ?? position) : position }
    }
    const saved: Position = JSON.parse(data)
    if (
      flows.some((f) => f.id === saved.flow && f.steps.some((s) => s.id === saved.steps[f.id])) &&
      Object.entries(saved.steps).every(([flow, id]) =>
        flows.some((f) => f.id === flow && f.steps.some((s) => s.id === id)),
      )
    ) {
      return { position: saved }
    }
    return { position, warning: 'Avance incompatible. Empezamos de nuevo.' }
  } catch {
    return { position, warning: 'No pudimos leer tu avance. Puedes seguir jugando.' }
  }
}

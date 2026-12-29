export type Cue = { title: string; body: string; duration: number }

export function timeline<C extends Cue>(cues: C[]) {
  let duration = 0
  const segments = cues.map((cue) => {
    const start = duration
    duration += cue.duration
    return { cue, start, end: duration }
  })

  function at(time: number) {
    const clamped = Math.max(0, Math.min(time, duration))
    const segment = segments.find(({ end }) => clamped < end)
    return { time: clamped, segment, offset: segment ? clamped - segment.start : 0 }
  }

  return { duration, segments, at }
}

export function seconds(time: number) {
  return (Math.round(time / 100) / 10).toFixed(1).replace('.', ',')
}

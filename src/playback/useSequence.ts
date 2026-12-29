import { useLayoutEffect, useRef, useState } from 'react'
import { seconds, timeline, type Cue } from './timeline'

export function useSequence<C extends Cue>(initial: () => C[], suspended: boolean, autoStart: boolean) {
  const [track, setTrack] = useState(() => timeline(initial()))
  const [segment, setSegment] = useState(autoStart ? track.segments[0] : undefined)
  const [paused, setPaused] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const slider = useRef<HTMLInputElement>(null)
  const clock = useRef<HTMLSpanElement>(null)
  const time = useRef(autoStart ? 0 : track.duration)
  const motions = useRef<Animation[]>([])

  // Solo el cambio de acción requiere dibujar otra mesa en React.
  function display(ms: number) {
    const position = track.at(ms)
    time.current = position.time
    if (position.segment !== segment) {
      setSegment(position.segment)
      return
    }
    for (const motion of motions.current) motion.currentTime = position.offset
    const input = slider.current
    if (!input || !clock.current) return
    input.value = String(Math.round(position.time))
    input.style.setProperty('--progress', (100 * position.time) / track.duration + '%')
    const shown = seconds(position.time)
    const description = shown + ' de ' + seconds(track.duration) + ' segundos'
    if (input.getAttribute('aria-valuetext') !== description) {
      clock.current.textContent = shown
      input.setAttribute('aria-valuetext', description)
    }
  }

  useLayoutEffect(() => {
    // Al terminar un vuelo, getAnimations() deja de incluirlo. Guardamos sus
    // referencias hasta el cambio de acción para poder rebobinar desde la pausa.
    motions.current = segment ? stage.current!.getAnimations({ subtree: true }) : []
    display(time.current)
  }, [track, segment])

  useLayoutEffect(() => {
    if (!segment || paused || suspended) return
    let last = performance.now()
    let frame: number
    function tick(now: number) {
      const delta = Math.max(0, now - last)
      last = now
      display(time.current + delta)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [track, segment, paused, suspended])

  function load(cues: C[], play: boolean) {
    const next = timeline(cues)
    time.current = play ? 0 : next.duration
    setTrack(next)
    setSegment(next.at(time.current).segment)
    setPaused(false)
  }

  function seek(ms: number) {
    setPaused(true)
    display(ms)
  }

  return {
    stage,
    slider,
    clock,
    track,
    load,
    seek,
    paused,
    current: segment?.cue,
    pause: () => setPaused(true),
    toggle: () => setPaused(!paused),
    replay: () => {
      display(0)
      setPaused(false)
    },
    finish: () => display(track.duration),
  }
}

import { RotateCcw } from 'lucide-react'
import { seconds, type Cue } from '../playback/timeline'
import type { useSequence } from '../playback/useSequence'

export function Timeline<C extends Cue>({ playback }: { playback: ReturnType<typeof useSequence<C>> }) {
  const { track, slider, clock, seek, pause, replay } = playback
  return (
    <div className="timeline">
      <button onClick={replay} type="button" aria-label="Repetir animación" title="Repetir animación">
        <RotateCcw size={19} strokeWidth={2.5} />
      </button>
      <div className="timeline-track">
        <input
          type="range"
          ref={slider}
          min={0}
          max={track.duration}
          step={1}
          aria-label="Progreso de la animación"
          onPointerDown={pause}
          onChange={(event) => seek(event.currentTarget.valueAsNumber)}
          onKeyDown={(event) => {
            const { key, currentTarget } = event
            if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
              event.preventDefault()
              const forward = key === 'ArrowRight' || key === 'ArrowUp'
              seek(currentTarget.valueAsNumber + (forward ? 100 : -100))
            }
          }}
        />
        <div className="timeline-marks" aria-hidden="true">
          {track.segments.slice(1).map(({ start }) => (
            <i key={start} style={{ left: (100 * start) / track.duration + '%' }} />
          ))}
        </div>
      </div>
      <span className="timeline-time" aria-hidden="true">
        <span ref={clock} />
        <span className="timeline-total"> / {seconds(track.duration)}</span> s
      </span>
    </div>
  )
}

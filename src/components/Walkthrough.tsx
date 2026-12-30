import { useEffect, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, ListVideo, Pause, Play, RotateCcw, UserRound } from 'lucide-react'
import { useSequence } from '../playback/useSequence'
import type { Cue } from '../playback/timeline'
import type { Turn } from '../playback/turn'
import { Timeline } from './Timeline'
import { Modal } from './Modal'
import { resume, storageKey, type Flow, type Frame, type Lesson } from '../playback/progress'

type Props<T extends Frame, C extends Cue> = {
  home: string
  name: string
  logo: ReactNode
  lesson: Lesson
  flows: Flow<T>[]
  legacy: () => string | undefined
  guides: { title: string; icon: ReactNode; content: ReactNode }[]
  sequence?: (from: T | undefined, to: T) => C[]
  avatars: string[]
  children: (step: T, advance: () => void, cue?: C) => { board: ReactNode; turn: Turn }
}

export function Walkthrough<T extends Frame, C extends Cue = Cue>({
  home,
  name,
  logo,
  lesson,
  flows,
  legacy,
  guides,
  sequence,
  avatars,
  children,
}: Props<T, C>) {
  const [saved] = useState(() => resume(lesson, flows, location.hash, legacy))
  const [position, setPosition] = useState(saved.position)
  const [warning, setWarning] = useState(saved.warning)
  const [modal, setModal] = useState<string>()
  const flow = flows.find((f) => f.id === position.flow)!
  const index = flow.steps.findIndex((s) => s.id === position.steps[flow.id])
  const step = flow.steps[index]
  const last = index === flow.steps.length - 1
  const playback = useSequence<C>(() => sequence?.(flow.steps[index - 1], step) ?? [], !!modal, index === 0)
  const cue = playback.current
  const pauseLabel = playback.paused ? 'Reanudar' : 'Pausar'
  const { board, turn } = children(step, advance, cue)

  function go(target: T, group = flow, play = false) {
    const previous = group.steps[group.steps.indexOf(target) - 1]
    playback.load(sequence?.(previous, target) ?? [], play)
    setModal(undefined)
    const next = { flow: group.id, steps: { ...position.steps, [group.id]: target.id } }
    setPosition(next)
    if (saved.linked) return
    try {
      localStorage.setItem(storageKey(lesson), JSON.stringify(next))
      setWarning(undefined)
    } catch {
      setWarning('El avance solo se conserva mientras esta página esté abierta.')
    }
  }
  function advance() {
    if (cue) playback.finish()
    else if (last) setModal('Recorridos')
    else {
      const next = flow.steps[index + 1]
      go(next, flow, true)
    }
  }
  function back() {
    if (index) go(flow.steps[index - 1])
  }
  useEffect(() => {
    function navigate(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.defaultPrevented ||
        document.querySelector('dialog[open]') ||
        (e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [contenteditable]'))
      )
        return
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      e.preventDefault()
      if (e.key === 'ArrowLeft') back()
      else if (cue || !last) advance()
    }
    window.addEventListener('keydown', navigate)
    return () => window.removeEventListener('keydown', navigate)
  })

  return (
    <div className={'walkthrough ' + lesson.game}>
      <header>
        <div className="frame flex items-center justify-between">
          <div className="brand flex items-center">
            <a className="home-link" href={home} title="Volver a los juegos" aria-label="Volver a los juegos">
              <ArrowLeft />
            </a>
            {logo}
            <h1>{name}</h1>
          </div>
          <div className="toolbar flex items-center">
            {guides.map((g) => (
              <button
                key={g.title}
                className="guide"
                title={g.title}
                aria-label={g.title}
                aria-haspopup="dialog"
                onClick={() => setModal(g.title)}
              >
                {g.icon}
                <span>{g.title}</span>
              </button>
            ))}
            <button
              className="icon-button"
              title="Reiniciar recorrido"
              aria-label="Reiniciar recorrido"
              onClick={() => go(flow.steps[0])}
            >
              <RotateCcw />
            </button>
          </div>
        </div>
      </header>
      <main className="player">
        <div className="track">
          <button
            className="flow-select"
            onClick={() => setModal('Recorridos')}
            aria-haspopup="dialog"
            aria-label={'Recorridos · ' + flow.title}
            title="Ver recorridos"
          >
            <ListVideo aria-hidden="true" />
            {flow.title}
            <ChevronDown size={19} />
          </button>
          <nav className="track-steps" aria-label="Pasos del recorrido">
            {flow.steps.map((s, i) => (
              <button
                key={s.id}
                aria-current={i === index ? 'step' : undefined}
                className={i < index ? 'past' : ''}
                title={s.title}
                aria-label={`Paso ${i + 1} · ${s.title}`}
                onClick={() => go(s)}
              />
            ))}
          </nav>
          <b>
            Paso {index + 1} de {flow.steps.length}
          </b>
        </div>
        <div className="stage" key={flow.id} ref={playback.stage} data-timed={!!cue}>
          {board}
        </div>
        <section className="console" aria-label="Controles del recorrido">
          <button
            className="back"
            disabled={!index}
            onClick={back}
            aria-label="Paso anterior"
            title="Paso anterior (←)"
            aria-keyshortcuts="ArrowLeft"
          >
            <ArrowLeft strokeWidth={3} />
          </button>
          <div className="caption" aria-live="polite" aria-atomic="true">
            <span className="sr-only">
              {flow.title}, paso {index + 1} de {flow.steps.length}.{' '}
            </span>
            <span className="turn-label" data-player={turn.seat !== undefined}>
              {turn.seat === 0 ? (
                <UserRound size={17} strokeWidth={3} aria-hidden="true" />
              ) : turn.seat !== undefined ? (
                <img src={avatars[turn.seat]} alt="" />
              ) : null}
              {turn.label}
            </span>
            <h2>{cue?.title ?? step.title}</h2>
            <p>{cue?.body ?? step.body}</p>
          </div>
          <button
            className="primary"
            onClick={cue ? playback.toggle : advance}
            title={cue ? pauseLabel : last ? 'Ver recorridos' : 'Paso siguiente (→)'}
            aria-keyshortcuts={cue || last ? undefined : 'ArrowRight'}
          >
            {cue ? (
              <>
                {playback.paused ? <Play size={19} /> : <Pause size={19} />}
                {pauseLabel}
              </>
            ) : last ? (
              <>
                Recorridos
                <ListVideo />
              </>
            ) : (
              <>
                {step.next}
                <ArrowRight strokeWidth={3} />
              </>
            )}
          </button>
          {playback.track.duration > 0 && <Timeline playback={playback} />}
        </section>
        {warning && <small role="status">{warning}</small>}
      </main>
      {modal && (
        <Modal title={modal} close={() => setModal(undefined)}>
          {modal === 'Recorridos' ? (
            <nav className="flow-list" aria-label="Recorridos">
              {flows.map((f) => {
                const current = f === flow
                const frame = f.steps.find((s) => s.id === position.steps[f.id]) ?? f.steps[0]
                return (
                  <button
                    key={f.id}
                    aria-current={current ? 'true' : undefined}
                    onClick={() => go(current ? f.steps[0] : frame, f)}
                  >
                    {current ? (
                      <RotateCcw size={20} />
                    ) : frame === f.steps.at(-1) ? (
                      <Check size={20} />
                    ) : (
                      <ArrowRight size={20} />
                    )}
                    {f.title}
                    <small>
                      {current
                        ? 'Repetir'
                        : frame === f.steps[0]
                          ? f.steps.length + ' pasos'
                          : 'Paso ' + (f.steps.indexOf(frame) + 1)}
                    </small>
                  </button>
                )
              })}
            </nav>
          ) : (
            guides.find((g) => g.title === modal)?.content
          )}
        </Modal>
      )}
    </div>
  )
}

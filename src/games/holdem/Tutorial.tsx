import { useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CircleCheck,
  CircleHelp,
  House,
  Lightbulb,
  RotateCcw,
  Repeat2,
  Undo2,
} from 'lucide-react'
import { Table } from './components/Table'
import { Logo, Suit } from './components/Pieces'
import { Modal } from '../../components/Modal'
import { Hands, Rules } from './components/Guide'
import { initial, lesson, replay, feedback, allInStart, caseCount, type Progress } from './lessons/replay'
import { PotBreakdown } from './components/AllIn'
import { FirstRaise } from './components/FirstRaise'
import { TurnPractice } from './components/TurnPractice'
import { openPractice, steps, type Practice } from './lessons/turns'
import { resume, storageKey } from '../../playback/progress'

const raiseTitle = '¿Por qué subir a 4?'
type Popup =
  'Guía de manos' | 'Reglas de casa' | '¿Volver al inicio?' | '¿Seguimos jugando?' | typeof raiseTitle
function rich(text: string) {
  return text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))
}
function Tip({ text }: { text: string }) {
  return (
    <div className="tip flex items-start gap-3">
      <Lightbulb size={25} className="shrink-0" fill="#ffd34c" strokeWidth={2.2} aria-hidden="true" />
      <span>{text}</span>
    </div>
  )
}

export default function Tutorial({ home }: { home: string }) {
  const [saved] = useState(resume)
  const [progress, setProgress] = useState(saved.progress)
  const [warning, setWarning] = useState(saved.warning)
  const [modal, setModal] = useState<Popup | null>(
    progress.step || progress.practice ? '¿Seguimos jugando?' : null,
  )
  const [hint, setHint] = useState(false)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState<number>()
  const title = useRef<HTMLHeadingElement>(null)
  const responseArea = useRef<HTMLDivElement>(null)
  const focusStep = useRef(false)
  useLayoutEffect(() => {
    if (focusStep.current) title.current?.focus({ preventScroll: true })
    focusStep.current = false
  }, [progress])
  function revealFeedback() {
    requestAnimationFrame(() => responseArea.current?.scrollIntoView({ block: 'nearest' }))
  }
  const { step, solved, challenge, practice } = progress
  const practiceLabel = practice ? 'Volver al tutorial' : 'Turnos y apuestas'
  const practiceStep = steps.find((s) => s.id === practice?.id)
  function switchPractice(value?: Practice) {
    go({ ...progress, practice: value })
  }
  const item = lesson.steps[step]
  const triedRaise = item.id === 'igualar' && attempt !== undefined && item.actions?.[attempt] === 'raise'
  const table = replay(progress)
  const final = item.id === 'reto'
  const totalChallenges = lesson.challenges.length
  const lastChallenge = challenge + 1 === totalChallenges
  const stepTitle = final ? `${item.title} ${challenge + 1} de ${totalChallenges}` : item.title
  const lastStep = step === lesson.steps.length - 1
  const counter = item.case
    ? `All-in · Caso ${item.case} de ${caseCount}`
    : `Paso ${step + 1} de ${allInStart}`

  function go(next: Progress) {
    focusStep.current = true
    setProgress(next)
    setHint(false)
    setError('')
    setAttempt(undefined)
    setModal(null)
    try {
      if (next.step === 0 && !next.practice) localStorage.removeItem(storageKey)
      else localStorage.setItem(storageKey, JSON.stringify(next))
      setWarning('')
    } catch {
      setWarning('El avance solo se conserva mientras esta página esté abierta.')
    }
  }

  function jump(index: number) {
    go({ ...initial, step: index })
  }
  function answer(index: number) {
    const response = feedback(item, index, table)
    if (response) {
      setError(response)
      setAttempt(index)
      if (item.id === 'igualar' && item.actions?.[index] === 'raise') {
        setModal(raiseTitle)
        return
      }
      revealFeedback()
    } else go({ ...progress, solved: true })
  }
  function previous() {
    if (solved) go({ ...progress, solved: false })
    else if (final && challenge > 0) go({ ...progress, challenge: challenge - 1 })
    else if (step === allInStart) go({ step: step - 1, challenge: totalChallenges - 1, solved: false })
    else jump(step - 1)
  }
  function advance() {
    if (final && !lastChallenge) go({ ...progress, solved: false, challenge: challenge + 1 })
    else jump(lastStep ? allInStart : step + 1)
  }

  return (
    <>
      <header>
        <div className="frame flex items-center justify-between">
          <div className="brand flex items-center">
            <a className="home-link" href={home} aria-label="Volver a los juegos" title="Volver a los juegos">
              <ArrowLeft />
            </a>
            <Logo />
            <h1>Póker<span className="house-label"> en casa</span></h1>
          </div>
          <div className="toolbar flex items-center">
            <button
              className="guide"
              aria-label={practiceLabel}
              title={practiceLabel}
              onClick={() => switchPractice(practice ? undefined : openPractice())}
            >
              {practice ? <ArrowLeft /> : <Repeat2 />}
              <span>{practiceLabel}</span>
            </button>
            <button
              className="guide"
              onClick={() => setModal('Guía de manos')}
              aria-label="Guía de manos"
              title="Guía de manos"
            >
              <BookOpen />
              <span>Guía de manos</span>
            </button>
            <button
              className="guide"
              onClick={() => setModal('Reglas de casa')}
              aria-label="Reglas de casa"
              title="Reglas de casa"
            >
              <House />
              <span>Reglas de casa</span>
            </button>
            <button
              className="icon-button"
              title="Reiniciar tutorial"
              aria-label="Reiniciar tutorial"
              onClick={() => setModal('¿Volver al inicio?')}
            >
              <RotateCcw />
            </button>
          </div>
        </div>
      </header>
      {practice ? (
        <TurnPractice
          progress={practice}
          go={switchPractice}
          leave={() => switchPractice()}
          warning={warning}
        />
      ) : (
        <main className="frame">
          <nav aria-label="Etapas del tutorial" className="phases flex items-center">
            {lesson.phases.map((label, i) => (
              <div className="phase flex items-center" key={label}>
                {i > 0 && <div className="connector" />}
                <button
                  aria-current={i === item.phase ? 'step' : undefined}
                  className={i < item.phase ? 'past' : ''}
                  onClick={() => jump(lesson.steps.findIndex((s) => s.phase === i))}
                >
                  <span className="number">
                    {i < item.phase ? <Check size={19} strokeWidth={3} /> : i + 1}
                  </span>
                  {label}
                </button>
              </div>
            ))}
          </nav>
          <div className="lesson-layout">
            <Table choose={answer} table={table} item={item} solved={solved} />
            <section className="lesson" aria-labelledby="lesson-title">
              <div className="flex items-center justify-between mb-4">
                <span className="counter">{counter}</span>
                {item.id === 'igualar' ? (
                  <button
                    className="case-link raise-link"
                    aria-haspopup="dialog"
                    onClick={() => setModal(raiseTitle)}
                  >
                    <CircleHelp size={17} />
                    {raiseTitle}
                  </button>
                ) : item.case ? (
                  <button
                    className="case-link"
                    onClick={() => jump(lesson.steps.findIndex((s) => s.case && s.case !== item.case))}
                  >
                    Ver caso {item.case === 1 ? 2 : 1}
                  </button>
                ) : (
                  <svg className="suits" aria-hidden="true" viewBox="0 0 100 26">
                    {['s', 'h', 'c', 'd'].map((s, i) => (
                      <g key={s} fill={i % 2 ? '#ea5348' : 'currentColor'}>
                        <Suit s={s} size={18} x={11 + i * 26} y={13} />
                      </g>
                    ))}
                  </svg>
                )}
              </div>
              <h2 id="lesson-title" ref={title} tabIndex={-1}>
                {stepTitle}
              </h2>
              {solved ? (
                <div className="success flex items-start gap-3" role="status">
                  <CircleCheck className="shrink-0 mt-0.5" size={24} />
                  {final ? (
                    <div className="grid gap-2">
                      <strong>¡Reto superado!</strong>
                      {lesson.challenges[challenge].explain.split('\n').map((paragraph) => (
                        <p key={paragraph}>{rich(paragraph)}</p>
                      ))}
                    </div>
                  ) : (
                    <p>{rich(item.success!)}</p>
                  )}
                </div>
              ) : (
                <>
                  <p>{rich(item.body)}</p>
                  {item.detail && <p>{rich(item.detail)}</p>}
                  {item.tip && <Tip text={item.tip} />}
                  {item.question && <p className="question">{item.question}</p>}
                  <div className="choices">
                    {item.choices?.map((choice, i) => (
                      <button
                        key={choice}
                        className={attempt === i ? (triedRaise ? 'explored' : 'tried') : ''}
                        onClick={() => answer(i)}
                      >
                        {choice}
                      </button>
                    ))}
                  </div>
                  <div ref={responseArea}>
                    {error && (
                      <p
                        role={triedRaise ? 'status' : 'alert'}
                        className={triedRaise ? 'raise-note' : 'error'}
                      >
                        {error}
                      </p>
                    )}
                    {hint && item.hint && <Tip text={item.hint} />}
                  </div>
                </>
              )}
              {solved && table.pots && (item.potIndex === undefined || !table.pot) && (
                <PotBreakdown table={table} initialPot={lesson.allIn.pot} />
              )}
              <div className="controls flex items-center justify-between gap-3">
                {step > 0 && (
                  <button className="back" aria-label="Atrás" title="Atrás" onClick={previous}>
                    <ArrowLeft />
                  </button>
                )}
                {item.choices && !solved ? (
                  <button
                    className="hint"
                    aria-expanded={hint}
                    onClick={() => {
                      setHint(!hint)
                      if (!hint) revealFeedback()
                    }}
                  >
                    <Lightbulb size={19} />
                    {hint ? 'Ocultar pista' : 'Dame una pista'}
                  </button>
                ) : (
                  <button className="primary" onClick={advance}>
                    {final ? (lastChallenge ? 'Practicar all-in' : 'Siguiente reto') : item.next}
                    <ArrowRight strokeWidth={2.7} />
                  </button>
                )}
              </div>
              {final && lastChallenge && solved && (
                <button className="hint mx-auto mt-3" onClick={() => jump(step)}>
                  <RotateCcw size={18} /> Repetir retos
                </button>
              )}
              {(step === 0 || (item.id === 'ciegas' && solved) || (lastStep && solved)) && (
                <button
                  className={`hint mx-auto mt-3 practice-link ${step === 0 ? 'intro-practice' : ''}`}
                  onClick={() => switchPractice(openPractice())}
                >
                  <Repeat2 size={19} /> Practicar turnos y apuestas
                </button>
              )}
              {(final || lastStep) && solved && (
                <button className="hint mx-auto mt-3" onClick={() => jump(0)}>
                  <Undo2 size={18} />
                  Volver al inicio
                </button>
              )}
              {warning && (
                <small role="status" className="block mt-4">
                  {warning}
                </small>
              )}
            </section>
          </div>
        </main>
      )}
      {modal && (
        <Modal title={modal} close={() => setModal(null)}>
          {modal === raiseTitle ? (
            <FirstRaise table={replay({ ...progress, solved: false })} close={() => setModal(null)} />
          ) : modal === 'Guía de manos' ? (
            <Hands />
          ) : modal === 'Reglas de casa' ? (
            <Rules />
          ) : (
            <>
              <p>
                {modal === '¿Seguimos jugando?'
                  ? practiceStep
                    ? `Guardamos tu práctica de turnos y apuestas en «${practiceStep.title}».`
                    : `Guardamos tu partida en «${stepTitle}» (${counter}).`
                  : 'Se reiniciará la mano y volverás al primer paso del tutorial.'}
              </p>
              <div className="flex flex-wrap gap-4 mt-6">
                <button
                  className="back px-4"
                  onClick={() => (modal === '¿Seguimos jugando?' ? jump(0) : setModal(null))}
                >
                  {modal === '¿Seguimos jugando?' ? 'Reiniciar' : 'Cancelar'}
                </button>
                <button
                  className="primary"
                  onClick={() => (modal === '¿Seguimos jugando?' ? setModal(null) : jump(0))}
                >
                  {modal === '¿Seguimos jugando?' ? 'Continuar' : 'Reiniciar'}
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
    </>
  )
}

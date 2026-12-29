import cupIcon from './assets/cacho.svg'
import { useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CircleCheck,
  Dices,
  Lightbulb,
  LockKeyhole,
  Minus,
  Target,
  Plus,
  RotateCcw,
  Trophy,
} from 'lucide-react'
import { Modal } from '../../components/Modal'
import { Table, Die } from './Table'
import { Rules } from './Rules'
import { countMatches, matches } from './rules/dudo'
import {
  aces,
  checkMinimum,
  checkRaise,
  explanation,
  first,
  fromAces,
  initial,
  key,
  lesson,
  players,
  previous,
  previousKey,
  initialDice,
  type Move,
  resume,
  scene,
  type Progress,
} from './lessons/tutorial'
import './dudo.css'

function rich(text: string) {
  return text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))
}

type Popup = 'Reglas de Dudo' | '¿Reiniciar tutorial?' | '¿Seguimos jugando?'

export default function Tutorial({ home }: { home: string }) {
  const [saved] = useState(() => resume(location.hash))
  const [progress, setProgress] = useState(saved.progress)
  const [warning, setWarning] = useState(saved.warning)
  const [popup, setPopup] = useState<Popup | null>(
    progress.step && !saved.linked ? '¿Seguimos jugando?' : null,
  )
  const [selected, setSelected] = useState<number[]>([])
  const [bid, setBid] = useState(previous)
  const [hint, setHint] = useState(false)
  const [error, setError] = useState('')
  const history = useRef<Progress[]>([])
  const [rolled, setRolled] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const feedback = useRef<HTMLDivElement>(null)
  const { step, solved, lastHand = false } = progress
  const table = scene(progress)
  const { item, result, availability } = table
  const lost = result?.loser === 0
  const retry = solved && lost && (item.id === 'calzar' || item.id === 'duelo')
  const last = step === lesson.steps.length - 1
  const action = item.id === 'mesa' || solved

  useLayoutEffect(() => {
    if (error || hint) feedback.current?.scrollIntoView({ block: 'nearest' })
  }, [error, hint])

  function go(next: Progress) {
    setRolled(step === 0 && next.step === 1)
    save(next)
    setPopup(null)
    setSelected([])
    setHint(false)
    setError('')
    setBid(previous)
    requestAnimationFrame(() => {
      if (!title.current) return
      const focus =
        next.step === 1 && !next.solved
          ? document.querySelector<HTMLButtonElement>('.d-hand button')
          : title.current
      focus?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    })
  }

  function save(next: Progress) {
    setProgress(next)
    if (saved.linked) return
    try {
      if (next.step === 0) localStorage.removeItem(key)
      else localStorage.setItem(key, JSON.stringify(next))
      localStorage.removeItem(previousKey)
      setWarning('')
    } catch {
      setWarning('Tu avance solo se conserva mientras esta página esté abierta.')
    }
  }

  function jump(index: number) {
    history.current = []
    go({ ...initial, step: index })
  }
  function advance() {
    history.current.push(progress)
    go({ ...initial, step: step + 1 })
  }
  function back() {
    if (solved) go({ ...initial, step, lastHand: progress.lastHand })
    else go(history.current.pop() ?? { ...initial, step: step - 1 })
  }
  function answer(message = '', move?: Move) {
    if (message) {
      setHint(false)
      setError(message)
    } else go({ ...progress, solved: true, move })
  }

  function pick(index: number) {
    const dice = table.visible[0]!
    if (!matches(dice[index], first.face)) {
      answer('El ' + dice[index] + ' no cuenta como cuatro. Solo el as puede cambiar de pinta.')
      return
    }
    const next = selected.includes(index) ? selected.filter((i) => i !== index) : [...selected, index]
    setSelected(next)
    setError('')
    if (next.length === countMatches(dice, first.face)) answer()
  }

  const calzoButton = availability && (
    <button
      className="d-calzo"
      disabled={!availability.allowed}
      aria-describedby="calzo-status"
      onClick={() => answer('', 'calzo')}
    >
      ¡Calzo!
    </button>
  )

  function options() {
    switch (item.id) {
      case 'contar':
        return (
          <div className="d-count" role="status">
            {selected.length === 1 ? '1 dado seleccionado' : selected.length + ' dados seleccionados'}
          </div>
        )
      case 'cantar':
        return item.choices!.map((choice, i) => (
          <button key={choice} onClick={() => answer(item.errors![i])}>
            {choice}
          </button>
        ))
      case 'subir':
        return (
          <div className="d-picker">
            <div className="flex items-center justify-between">
              Cantidad
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setBid({ ...bid, count: bid.count - 1 })
                    setError('')
                  }}
                  aria-label="Quitar un dado"
                  disabled={bid.count === 1}
                >
                  <Minus />
                </button>
                <output>{bid.count}</output>
                <button
                  onClick={() => {
                    setBid({ ...bid, count: bid.count + 1 })
                    setError('')
                  }}
                  aria-label="Añadir un dado"
                  disabled={bid.count === 15}
                >
                  <Plus />
                </button>
              </div>
            </div>
            <div className="d-faces" role="group" aria-label="Pinta">
              {[1, 2, 3, 4, 5, 6].map((face) => (
                <button
                  key={face}
                  aria-label={'Pinta ' + face}
                  aria-pressed={bid.face === face}
                  onClick={() => {
                    setBid({ ...bid, face })
                    setError('')
                  }}
                >
                  <Die face={face} />
                </button>
              ))}
            </div>
            <button className="primary w-full" onClick={() => answer(checkRaise(bid))}>
              Cantar {bid.count} × <Die face={bid.face} />
            </button>
          </div>
        )
      case 'dudar':
        return (
          <>
            <button onClick={() => answer('', 'doubt')}>¡Dudo!</button>
            {calzoButton}
            <button onClick={() => answer('', 'raise')}>Subir a 8</button>
          </>
        )
      case 'calzar':
        return (
          <>
            <button onClick={() => answer('', 'doubt')}>¡Dudo!</button>
            {calzoButton}
          </>
        )
      case 'limite':
        return calzoButton
      case 'ases':
      case 'volver': {
        const expected = item.id === 'ases' ? aces : fromAces
        return (item.id === 'ases' ? [3, 4, 5] : [8, 10, 9]).map((n) => (
          <button key={n} onClick={() => answer(checkMinimum(n, expected))}>
            {n} × <Die face={expected.face} />
          </button>
        ))
      }
      case 'exacto':
        return [1, 2].map((i) => (
          <button
            key={i}
            onClick={() =>
              answer(
                i === result!.loser
                  ? ''
                  : 'Para que Luna pierda tiene que haber menos de tres. Recuerda sumar el as.',
              )
            }
          >
            {players[i]}
          </button>
        ))
      case 'duelo':
        return (
          <>
            <button
              onClick={() => answer('El as también puede valer por un cinco. Mira qué pinta tienes tú.')}
            >
              Dudo porque el as ya no cuenta
            </button>
            <button onClick={() => answer('', 'doubt')}>Dudo porque solo puede haber un cinco</button>
            {calzoButton}
            <button
              onClick={() =>
                answer(
                  'Es una subida legal, pero tu dos tampoco suma para los seises. Luna podría dudar y ganar.',
                )
              }
            >
              Subir a 2 × <Die face={6} />
            </button>
          </>
        )
    }
  }

  return (
    <div className="dudo">
      <header>
        <div className="frame flex items-center justify-between">
          <div className="flex items-center gap-3">
            <a className="home-link" href={home} title="Volver a los juegos" aria-label="Volver a los juegos">
              <ArrowLeft />
            </a>
            <h1 className="brand flex items-center">
              <img src={cupIcon} alt="" />
              Dudo
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button className="d-rules" onClick={() => setPopup('Reglas de Dudo')}>
              <BookOpen size={20} />
              Reglas
            </button>
            <button
              className="icon-button"
              title="Reiniciar tutorial"
              aria-label="Reiniciar tutorial"
              onClick={() => setPopup('¿Reiniciar tutorial?')}
            >
              <RotateCcw />
            </button>
          </div>
        </div>
      </header>
      <main className="frame">
        <nav className="phases flex items-center" aria-label="Etapas de Dudo">
          {lesson.phases.map((phase, i) => (
            <div className="phase flex items-center" key={phase}>
              {i > 0 && <span className="connector" />}
              <button
                className={i < item.phase ? 'past' : ''}
                aria-current={i === item.phase ? 'step' : undefined}
                onClick={() => jump(lesson.steps.findIndex((s) => s.phase === i))}
              >
                <span className="number">{i < item.phase ? <Check size={18} strokeWidth={3} /> : i + 1}</span>
                {phase}
              </button>
            </div>
          ))}
        </nav>
        <div className="d-layout">
          <Table
            table={table}
            solved={solved}
            selected={selected}
            pick={pick}
            roll={advance}
            rolled={rolled}
          />
          <section className="lesson">
            <div className="flex items-center justify-between mb-4">
              <span className="counter">
                Paso {step + 1} de {lesson.steps.length}
              </span>
              {last && solved && !lost ? <Trophy fill="#ffce48" /> : <Dices size={28} />}
            </div>
            <h2 ref={title} tabIndex={-1}>
              {last && solved && !lost ? '¡Reto superado!' : item.title}
            </h2>
            {solved ? (
              <div className={`success flex items-start gap-3${lost ? ' d-lost' : ''}`} role="status">
                {lost ? <Dices className="shrink-0" /> : <CircleCheck className="shrink-0" />}
                <span>{explanation(progress)}</span>
              </div>
            ) : (
              <>
                <p>{rich(item.body)}</p>
                {item.detail && <p>{rich(item.detail)}</p>}
                {item.question && (
                  <p id="d-question" className="question">
                    {item.question}
                  </p>
                )}
                {item.id === 'limite' && (
                  <div className="d-hands" role="group" aria-label="Dados en tu cacho">
                    {[false, true].map((one) => (
                      <button
                        key={String(one)}
                        aria-pressed={lastHand === one}
                        onClick={() => {
                          save({ ...progress, lastHand: one })
                          setHint(false)
                        }}
                      >
                        {one ? '1 dado' : '2 dados'}
                      </button>
                    ))}
                  </div>
                )}
                {availability && (
                  <div
                    className={'d-availability' + (availability.allowed ? '' : ' blocked')}
                    role="status"
                    id="calzo-status"
                  >
                    {availability.allowed ? <Target size={21} /> : <LockKeyhole size={20} />}
                    <span>
                      <b>{availability.allowed ? 'Puedes calzar' : 'Calzo bloqueado'}</b>
                      {availability.total >= availability.threshold
                        ? `${availability.total} de ${initialDice} en juego. El mínimo es ${availability.threshold}.`
                        : availability.lastDie
                          ? `Quedan ${availability.total} de ${initialDice}. Tienes un solo dado.`
                          : `Quedan ${availability.total} de ${initialDice} y tienes ${table.sizes[0]} dados.`}
                    </span>
                  </div>
                )}
                <div className={'d-options opt-' + item.id}>{options()}</div>
                <div ref={feedback}>
                  {error && (
                    <p role="alert" className="error">
                      {error}
                    </p>
                  )}
                  {hint && (
                    <div className="tip" role="status">
                      {item.hint}
                    </div>
                  )}
                </div>
              </>
            )}
            <div className="controls flex items-center justify-between gap-3">
              {retry ? (
                <button className="primary" onClick={back}>
                  <RotateCcw size={19} />
                  Volver a intentar
                </button>
              ) : (
                <>
                  {step > 0 && (
                    <button className="back" aria-label="Atrás" onClick={back}>
                      <ArrowLeft />
                    </button>
                  )}
                  {action ? (
                    last ? (
                      <a className="primary" href={home}>
                        {item.next}
                        <ArrowRight />
                      </a>
                    ) : (
                      <button className="primary" onClick={advance}>
                        {item.next}
                        {step === 0 ? <Dices /> : <ArrowRight />}
                      </button>
                    )
                  ) : (
                    <button
                      className="hint"
                      aria-expanded={hint}
                      onClick={() => {
                        setHint(!hint)
                        setError('')
                      }}
                    >
                      <Lightbulb size={18} />
                      {hint ? 'Ocultar pista' : 'Dame una pista'}
                    </button>
                  )}
                </>
              )}
            </div>
            {last && solved && !lost && (
              <button className="hint mx-auto mt-3" onClick={() => jump(0)}>
                <RotateCcw size={18} />
                Repetir tutorial
              </button>
            )}
            {warning && (
              <small className="block mt-4" role="status">
                {warning}
              </small>
            )}
          </section>
        </div>
      </main>
      {popup && (
        <Modal title={popup} close={() => setPopup(null)}>
          {popup === 'Reglas de Dudo' ? (
            <Rules />
          ) : (
            <>
              <p>
                {popup === '¿Seguimos jugando?'
                  ? 'Guardamos tu avance en «' +
                    item.title +
                    '». Puedes continuar desde aquí o empezar de nuevo.'
                  : 'Volverás al primer paso de Dudo.'}
              </p>
              <div className="flex gap-4 mt-6">
                <button
                  className="back px-4"
                  onClick={() => (popup === '¿Seguimos jugando?' ? jump(0) : setPopup(null))}
                >
                  {popup === '¿Seguimos jugando?' ? 'Reiniciar' : 'Cancelar'}
                </button>
                <button
                  className="primary"
                  onClick={() => (popup === '¿Seguimos jugando?' ? setPopup(null) : jump(0))}
                >
                  {popup === '¿Seguimos jugando?' ? 'Continuar' : 'Reiniciar'}
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  )
}

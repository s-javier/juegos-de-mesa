import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CircleCheck, Lightbulb, Minus, Plus, RotateCw } from 'lucide-react'
import { exercise, assess, steps, sections, openPractice, type Practice } from '../lessons/turns'
import { players, positions, type Table as State } from '../rules/holdem'
import { Table } from './Table'

function TurnOrder({ label, seats }: { label: string; seats: number[] }) {
  return (
    <div className="order-row">
      <b>{label}</b>
      <ol>
        {seats.map((i, k) => (
          <li key={i}>
            {k > 0 && <ArrowRight size={15} aria-hidden="true" />}
            {players[i]}
          </li>
        ))}
      </ol>
    </div>
  )
}

function RaiseControl({
  table,
  answer,
  clear,
}: {
  table: State
  answer: (amount: number) => void
  clear: () => void
}) {
  const high = Math.max(...table.paid)
  const [input, update] = useState(String(high + 1))
  function setInput(value: string) {
    clear()
    update(value)
  }
  const seat = table.pending[0]
  const paid = table.paid[seat]
  const limit = table.balances[seat] + paid
  const total = Number(input)
  const valid = Number.isInteger(total) && total > high && total <= limit
  return (
    <form
      className="raise-form"
      onSubmit={(e) => {
        e.preventDefault()
        if (valid) answer(total)
      }}
    >
      <div className="raise-control">
        <button
          type="button"
          aria-label="Restar una ficha"
          disabled={total <= high + 1}
          onClick={() => setInput(String(total - 1))}
        >
          <Minus />
        </button>
        <label>
          Apuesta total
          <input
            inputMode="numeric"
            value={input}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              if (/^\d{0,3}$/.test(e.target.value)) setInput(e.target.value)
            }}
          />
        </label>
        <button
          type="button"
          aria-label="Sumar una ficha"
          disabled={total >= limit}
          onClick={() => setInput(String(Math.max(total + 1, high + 1)))}
        >
          <Plus />
        </button>
      </div>
      <div aria-live="polite" className="raise-info">
        {valid
          ? `Ya en la mesa: ${paid} · Por añadir: ${total - paid}`
          : `Elige un total mayor que ${high} y hasta ${limit}.`}
      </div>
      <button className="primary w-full" disabled={!valid}>
        {valid ? `Subir a ${total}` : 'Indica el total'}
      </button>
    </form>
  )
}

export function TurnPractice({
  progress,
  go,
  leave,
  warning,
}: {
  progress: Practice
  go: (p: Practice) => void
  leave: () => void
  warning?: string
}) {
  const index = steps.findIndex((s) => s.id === progress.id)
  const step = steps[index]
  const scene = exercise(progress)
  const { solved } = progress
  const table = solved ? scene.after : scene.before
  const [hint, setHint] = useState(false)
  const [incorrect, setIncorrect] = useState<number>()
  const error = incorrect !== undefined ? assess(progress, scene, incorrect) : ''
  const feedback = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [step.id, solved])
  const sectionSteps = steps.filter((s) => s.section === step.section)
  const last = index === steps.length - 1
  const rotating = step.id === 'mover'
  const next = last
    ? 'Terminar práctica'
    : steps[index + 1].section !== step.section
      ? 'Ir a ' + sections[step.section + 1].toLowerCase()
      : 'Continuar'
  const order = positions(table.pockets, table.dealer)
  function showFeedback() {
    requestAnimationFrame(() => feedback.current?.scrollIntoView({ block: 'nearest' }))
  }
  function move(p: Practice) {
    setIncorrect(undefined)
    setHint(false)
    go(p)
  }
  function choose(value: number) {
    if (!assess(progress, scene, value)) move({ ...progress, solved: true })
    else {
      setIncorrect(value)
      setHint(false)
      showFeedback()
    }
  }
  const seats = players.flatMap((name, i) =>
    table.pockets[i].length ? [{ label: i === 0 ? 'Yo' : name, value: i }] : [],
  )
  const options = scene.kind === 'player' ? seats : step.choices?.map((label, value) => ({ label, value }))
  return (
    <main className="frame practice">
      <nav aria-label="Turnos y apuestas" className="practice-nav">
        {sections.map((name, i) => (
          <button
            key={name}
            aria-current={step.section === i ? 'step' : undefined}
            onClick={() => move(openPractice(steps.findIndex((s) => s.section === i)))}
          >
            <span className="number">{i + 1}</span>
            {name}
          </button>
        ))}
      </nav>
      <div className="lesson-layout">
        <Table
          table={table}
          turns={{
            pick: scene.kind === 'player',
            highlight:
              solved && scene.kind === 'player' ? (rotating ? table.dealer : scene.answer) : undefined,
          }}
          choose={choose}
          solved={solved}
        />
        <section className="lesson" aria-labelledby="turn-title">
          <div className="flex items-center justify-between mb-4">
            <span className="counter">
              {solved && step.id === 'dos-all-in'
                ? 'Final'
                : solved && step.id === 'pasan'
                  ? 'Turn'
                  : step.street}
            </span>
            <b>
              {sectionSteps.indexOf(step) + 1} de {sectionSteps.length}
            </b>
          </div>
          <h2 ref={heading} id="turn-title" tabIndex={-1}>
            {step.title}
          </h2>
          {solved ? (
            <div role="status">
              <div className="success flex gap-3">
                <CircleCheck className="shrink-0 mt-0.5" />
                <p>
                  {rotating && progress.rotation
                    ? `${table.dealer === 0 ? 'Ahora repartes tú' : 'Ahora reparte ' + players[table.dealer]}. Las ciegas avanzan junto con la D.`
                    : step.success}
                </p>
              </div>
              {rotating ? (
                <div className="rotation">
                  <TurnOrder label="Preflop" seats={order.preflop} />
                  <TurnOrder label="Desde el flop" seats={order.postflop} />
                  <button
                    className="guide"
                    onClick={() => go({ ...progress, rotation: (progress.rotation + 1) % players.length })}
                  >
                    <RotateCw size={18} />
                    Siguiente mano
                  </button>
                </div>
              ) : scene.order?.length ? (
                <TurnOrder
                  label={scene.kind === 'raise' ? 'Deben responder' : 'Orden de juego'}
                  seats={scene.order}
                />
              ) : null}
            </div>
          ) : (
            <>
              <p>
                {step.body.split('**').map((text, i) => (i % 2 ? <strong key={i}>{text}</strong> : text))}
              </p>
              <p className="question">{step.question}</p>
              {scene.kind === 'raise' ? (
                <RaiseControl
                  key={step.id}
                  table={table}
                  answer={choose}
                  clear={() => setIncorrect(undefined)}
                />
              ) : (
                <div className="choices">
                  {options?.map(({ label, value }) => (
                    <button
                      key={value}
                      className={incorrect === value ? 'tried' : ''}
                      onClick={() => choose(value)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
              <div ref={feedback}>
                {error && (
                  <p className="error" role="alert">
                    {error}
                  </p>
                )}
                {hint && (
                  <div className="tip flex gap-3">
                    <Lightbulb className="shrink-0" fill="#ffd34c" />
                    {step.hint}
                  </div>
                )}
              </div>
            </>
          )}
          <div className="controls flex items-center justify-between gap-3">
            <button
              className="back"
              aria-label="Atrás"
              onClick={() =>
                solved ? move(openPractice(index)) : index ? move(openPractice(index - 1)) : leave()
              }
            >
              <ArrowLeft />
            </button>
            {solved ? (
              <button className="primary" onClick={() => (last ? leave() : move(openPractice(index + 1)))}>
                {next}
                {last ? <Check /> : <ArrowRight />}
              </button>
            ) : (
              <button
                className="hint"
                aria-expanded={hint}
                onClick={() => {
                  setIncorrect(undefined)
                  setHint(!hint)
                  if (!hint) showFeedback()
                }}
              >
                <Lightbulb size={19} />
                {hint ? 'Ocultar pista' : 'Dame una pista'}
              </button>
            )}
          </div>
          {warning && <small role="status">{warning}</small>}
        </section>
      </div>
    </main>
  )
}

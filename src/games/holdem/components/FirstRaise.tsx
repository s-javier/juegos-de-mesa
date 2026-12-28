import { useState } from 'react'
import { ArrowLeft, CircleCheck, CircleAlert, Equal, Plus } from 'lucide-react'
import { previewFirstRaise } from '../lessons/replay'
import { minimumTotal, type Table } from '../rules/holdem'
import { Chip } from './Pieces'

function Term({ amount, label }: { amount: number; label: string }) {
  return (
    <div className="raise-term">
      <span>{label}</span>
      <b>{amount}</b>
      <svg viewBox="-56 -16 112 32" aria-hidden="true">
        {Array.from({ length: amount }, (_, i) => (
          <Chip key={i} x={(i - (amount - 1) / 2) * Math.min(32, 80 / Math.max(1, amount - 1))} />
        ))}
      </svg>
    </div>
  )
}

export function FirstRaise({ table, close }: { table: Table; close: () => void }) {
  const [total, setTotal] = useState(() => minimumTotal(table))
  const { current, increase, minimum, kind, next } = previewFirstRaise(table, total)
  const amounts = Array.from({ length: minimum - current + 3 }, (_, i) => current + i)
  return (
    <div className="first-raise">
      <p>
        Para calcular el <strong>mínimo para subir</strong>, suma la apuesta actual y el último incremento
        completo. Como nadie ha subido, usamos la ciega grande de Bruno ({current}) como incremento mínimo.
      </p>
      <fieldset>
        <legend>Prueba un total de fichas</legend>
        <div className="raise-options">
          {amounts.map((n) => (
            <button key={n} aria-pressed={total === n} onClick={() => setTotal(n)}>
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="raise-equation" aria-hidden="true">
        <Term amount={current} label="Igualas" />
        <Plus size={19} strokeWidth={3} />
        <Term amount={increase} label="Añades" />
        <Equal size={19} strokeWidth={3} />
        <Term amount={total} label="Tu total" />
      </div>
      <div className={`raise-verdict ${kind}`} role="status" aria-atomic="true">
        <span className="sr-only">
          {current} más {increase} son {total} fichas.{' '}
        </span>
        <strong>
          {kind === 'short' ? <CircleAlert size={21} /> : <CircleCheck size={21} />}
          {
            {
              call: 'Igualas la apuesta',
              short: 'Falta 1 ficha',
              minimum: 'Subida mínima',
              raise: 'Subida válida',
            }[kind]
          }
        </strong>
        {kind === 'call' ? (
          <>Cubres las {current} fichas de Bruno sin subir. Es la forma más barata de seguir en la mano.</>
        ) : kind === 'short' ? (
          <>
            Solo aumentas {increase} ficha. Para subir necesitas añadir al menos {table.minRaise}. El mínimo
            es {current} + {table.minRaise} = {minimum}.
          </>
        ) : (
          <>
            Igualas {current} y añades {increase} más. Si Luna quiere volver a subir, su mínimo es{' '}
            <b>
              {total} + {increase} = {next}
            </b>
            .
          </>
        )}
      </div>
      <button className="primary w-full" onClick={close}>
        <ArrowLeft size={21} />
        Volver a mi turno
      </button>
    </div>
  )
}

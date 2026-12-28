import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { names } from '../rules/holdem'
import { cardName, Suit } from './Pieces'

export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const modal = ref.current!
    const opener = document.activeElement
    modal.showModal()
    return () => {
      modal.close()
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
      aria-labelledby="modal-title"
    >
      <section className="popup">
        <div className="flex items-center justify-between gap-3">
          <h2 id="modal-title">{title}</h2>
          <button className="icon-button" onClick={close} aria-label="Cerrar">
            <X />
          </button>
        </div>
        <div className="contents-scroll">{children}</div>
      </section>
    </dialog>
  )
}

export const examples = [
  ['As Kd 9c 5h 3s', 'La más alta decide.'],
  ['8s 8h Qd 7s 3c', 'Dos del mismo valor.'],
  ['Kh Ks 6h 6d 3c', 'Dos pares distintos.'],
  ['Js Jh Jc 8h 4s', 'Tres del mismo valor.'],
  ['9h 8c 7h 6d 5s', 'Cinco valores consecutivos.'],
  ['Ah Jh 9h 6h 4h', 'Cinco del mismo palo.'],
  ['Qs Qh Qd 9h 9s', 'Un trío y una pareja.'],
  ['7s 7h 7c 7d Kh', 'Cuatro del mismo valor.'],
  ['9c 8c 7c 6c 5c', 'Cinco seguidas del mismo palo.'],
  ['As Ks Qs Js Ts', 'Del 10 al as del mismo palo.'],
]

export function Hands() {
  return (
    <>
      <p>De mayor a menor. Compara siempre las mejores cinco cartas.</p>
      <ol className="ranking">
        {examples
          .map(([cards, text], i) => (
            <li key={i}>
              <div>
                <b>{names[i]}</b>
                <small>{text}</small>
              </div>
              <div className="flex gap-1">
                {cards.split(' ').map((c) => (
                  <span key={c} className={/[hd]/.test(c) ? 'red' : ''} aria-label={cardName(c)}>
                    {c[0] === 'T' ? '10' : c[0]}
                    <svg viewBox="-24 -24 48 48" fill="currentColor">
                      <Suit s={c[1]} />
                    </svg>
                  </span>
                ))}
              </div>
            </li>
          ))
          .reverse()}
      </ol>
      <p>El as puede ir arriba (10 a A) o abajo (A a 5) en una escalera. Nunca va en medio.</p>
      <p>
        En la misma categoría, compara primero el valor del grupo principal y luego las demás cartas de
        mayor a menor. El palo no desempata. Si las cinco valen lo mismo, se reparte el bote.
      </p>
    </>
  )
}

export function Rules() {
  return (
    <div className="rules">
      <p>Texas Hold’em sin límite para cuatro personas. Jugaremos con fichas sin dinero.</p>
      <h3>Preparen la mesa</h3>
      <p>
        Usen una baraja inglesa de 52 cartas sin comodines y un objeto para señalar al repartidor (D).
        Pueden usar botones o porotos como fichas.
      </p>
      <p>
        Para esta partida proponemos 100 puntos por persona. Por ejemplo, 10 fichas de 1, 8 de 5 y 5 de 10.
        Acuerden los valores, las ciegas y cuántas manos van a jugar.
      </p>
      <h3>El reparto</h3>
      <p>
        Elijan al primer repartidor al azar. A su izquierda se pone la ciega pequeña (1) y después la grande
        (2). Barajen y repartan una carta boca abajo por persona, en sentido horario, durante dos vueltas
        desde la ciega pequeña.
      </p>
      <h3>Las cuatro rondas</h3>
      <p>
        <b>Preflop.</b> Empieza quien está a la izquierda de la ciega grande. Si nadie sube, la ciega grande
        todavía puede pasar o subir.
      </p>
      <p>
        <b>Flop, turn y river.</b> Antes de cada reparto, descarten una carta boca abajo. Descubran tres
        cartas en el flop, una en el turn y una en el river. Cada vez abre la ronda la primera persona que
        siga jugando a la izquierda de la D.
      </p>
      <h3>En tu turno</h3>
      <p>
        Sin una apuesta pendiente puedes <b>pasar</b> gratis. Para <b>apostar</b> primero, pon al menos una
        ciega grande. Para <b>igualar</b>, completa la diferencia con la apuesta más alta de la ronda.
      </p>
      <p>
        Para <b>subir</b>, aumenta al menos lo que aumentó la última apuesta o subida completa. Por ejemplo,
        si alguien sube de 2 a 6, la siguiente subida mínima es a 10. Puedes <b>retirarte</b> y perder lo
        que ya pusiste.
      </p>
      <p>
        La ronda cierra cuando todos los que siguen han tenido turno y han igualado la apuesta o han pasado,
        salvo quienes se quedaron sin fichas.
      </p>
      <p>
        Si juegas todas tus fichas (<b>all-in</b>), sigues en la mano. Solo disputas la parte cubierta por
        tus fichas. Si otros siguen apostando entre sí, separen el excedente en otro bote. Devuelvan
        cualquier cantidad sin igualar.
      </p>
      <h3>¿Quién se lleva el bote?</h3>
      <p>
        Si los demás se retiran, ganas sin mostrar tus cartas. Si queda más de uno tras el river, comparen
        las mejores cinco cartas de cada persona. Pueden usar dos, una o ninguna de sus cartas privadas. Si
        empatan, dividan el bote entre los ganadores.
      </p>
      <p>
        Pasen la D un puesto a la izquierda para la nueva mano. Si solo quedan dos personas, la D pone la
        ciega pequeña y actúa primero antes del flop y última después. Al terminar las manos acordadas,
        cuenten las fichas.
      </p>
    </div>
  )
}

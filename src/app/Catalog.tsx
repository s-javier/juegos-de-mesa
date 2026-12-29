import { useState } from 'react'
import { ArrowRight, CircleHelp, Clock3, UsersRound, BookmarkCheck } from 'lucide-react'
import { Modal } from '../components/Modal'
import logo from './dado.svg'
import type catalog from './catalog.json'

const covers = import.meta.glob<string>('../games/*/assets/cover.svg', {
  eager: true,
  import: 'default',
  query: '?inline',
})

function Rays() {
  return (
    <svg viewBox="0 0 53 60" aria-hidden="true" fill="#f6a51c">
      <path d="M48 19Q46 22 43 19L27 8Q22 3 28 1Q31 0 35 4ZM40 32Q40 35 36 35L9 32Q1 31 3 25Q4 21 11 23ZM43 44Q45 46 42 48L24 58Q18 60 17 55Q17 52 21 51Z" />
    </svg>
  )
}

type Entry = (typeof catalog)[number] & { href: string }

function storageNotice() {
  try {
    if (window.localStorage) return 'Tu progreso se guarda en este dispositivo'
  } catch {
    return 'El navegador bloquea el guardado de tu progreso'
  }
  return 'El guardado no está disponible en este navegador'
}

export function Catalog({ games }: { games: Entry[] }) {
  const [help, setHelp] = useState(false)
  return (
    <div className="library">
      <header>
        <div className="library-bar flex items-center justify-between">
          <div className="wordmark flex items-center">
            <img src={logo} alt="" />
            Juegos de mesa
          </div>
          <button className="library-help" aria-haspopup="dialog" onClick={() => setHelp(true)}>
            <CircleHelp size={20} strokeWidth={2.5} />
            Cómo funciona
          </button>
        </div>
      </header>
      <main>
        <h1 className="flex items-center justify-center">
          <Rays />
          Elige un juego
          <Rays />
        </h1>
        <p>Aprende a jugar paso a paso con tutoriales interactivos.</p>
        <div className="game-shelf">
          {games.map((game) => (
            <a key={game.id} href={game.href} className={'game-box box-' + game.id}>
              <img
                className="box-art"
                src={covers['../games/' + game.id + '/assets/cover.svg']}
                alt=""
                width="480"
                height="264"
              />
              <div className="box-caption">
                <div>
                  <h2>{game.title}</h2>
                  <div className="box-meta flex items-center">
                    <UsersRound />
                    {game.players} jugadores
                    <span aria-hidden="true" />
                    <Clock3 />
                    <span className="sr-only">Tutorial de </span>
                    {game.minutes} min
                  </div>
                </div>
                <span className="box-go">
                  <ArrowRight strokeWidth={3} />
                </span>
              </div>
            </a>
          ))}
        </div>
        <p className="save-note flex items-center justify-center">
          <BookmarkCheck size={20} />
          {storageNotice()}
        </p>
      </main>
      {help && (
        <Modal title="Cómo funciona" close={() => setHelp(false)}>
          <div className="rules">
            <h3>Elige un juego</h3>
            <p>
              Puedes aprender a solas. La cantidad de jugadores indica cuántas personas pueden jugar en una
              mesa real. Los minutos son una estimación de lo que dura el tutorial.
            </p>
            <h3>Prueba una jugada</h3>
            <p>
              Juega con dados o cartas de ejemplo. Si te equivocas, verás por qué y podrás volver a
              intentarlo. Abre las reglas o pide una pista cuando quieras.
            </p>
            <h3>Continúa a tu ritmo</h3>
            <p>
              Al volver en este navegador puedes retomar el tutorial o empezar de nuevo. Para guardar tu
              avance debes permitir el almacenamiento local.
            </p>
          </div>
        </Modal>
      )}
    </div>
  )
}

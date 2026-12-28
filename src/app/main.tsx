import { createRoot } from 'react-dom/client'
import { lazy, Suspense } from 'react'
import '@fontsource/lilita-one/latin-400.css'
import '@fontsource/kalam/latin-700.css'
import '../styles/main.css'
import catalog from './catalog.json'

const games = import.meta.glob<{ default: React.ComponentType }>('../games/*/Tutorial.tsx')
const Game = lazy(() =>
  games[catalog[0].module]().catch(() => ({
    default: () => (
      <main className="m-auto p-8">
        <h1>No se pudo cargar el tutorial.</h1>
        <button className="primary" onClick={() => location.reload()}>
          Reintentar
        </button>
      </main>
    ),
  })),
)
createRoot(document.getElementById('root')!).render(
  <Suspense fallback={<p className="m-auto">Preparando la mesa…</p>}>
    <Game />
  </Suspense>,
)

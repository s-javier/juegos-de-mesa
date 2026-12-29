import { createRoot } from 'react-dom/client'
import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react'
import '@fontsource/lilita-one/latin-400.css'
import '@fontsource/kalam/latin-700.css'
import '../styles/main.css'
import '../styles/catalog.css'
import catalog from './catalog.json'
import { Catalog } from './Catalog'

const modules = import.meta.glob<{ default: ComponentType<{ home: string }> }>('../games/*/Tutorial.tsx')
const pathGame = location.pathname.match(/\/juegos\/([^/]+)\/(?:index\.html)?$/)?.[1]
const offline = location.protocol === 'file:' && !pathGame
const home = offline ? '#' : location.protocol === 'file:' ? '../../index.html' : '../../'

const games = catalog.map((entry) => ({
  ...entry,
  href: offline ? '#' + entry.id : './juegos/' + entry.id + '/',
  Tutorial: lazy(() =>
    modules[entry.module]().catch(() => ({
      default: () => (
        <main className="m-auto p-8 grid gap-5">
          <h1>No se pudo cargar el tutorial.</h1>
          <button className="primary" onClick={() => location.reload()}>
            Reintentar
          </button>
          <a href={home} className="underline">
            Volver a los juegos
          </a>
        </main>
      ),
    })),
  ),
}))

function App() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    function navigate() {
      setHash(location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  const current = games.find((game) => game.id === (offline ? hash.slice(1) : pathGame))
  useEffect(() => {
    document.title = current ? current.title + ' · Juegos de mesa' : 'Juegos de mesa · Aprende a jugar'
  }, [current])

  if (!current) return <Catalog games={games} />
  return (
    <Suspense fallback={<p className="m-auto">Preparando la mesa…</p>}>
      <current.Tutorial key={hash} home={home} />
    </Suspense>
  )
}

createRoot(document.getElementById('root')!).render(<App />)

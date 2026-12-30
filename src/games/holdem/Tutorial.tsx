import { BookOpen, House, Coins } from 'lucide-react'
import { Walkthrough } from '../../components/Walkthrough'
import { storageKey } from '../../playback/progress'
import { avatars, Table } from './components/Table'
import { Logo } from './components/Pieces'
import { Hands, Rules } from './components/Guide'
import { lesson, replay } from './lessons/replay'
import { FirstRaise } from './components/FirstRaise'
import { flows as turnFlows } from './lessons/turns'
import { isTurn, sequence, tableFor, turnFor, type PokerCue, type PokerStep } from './lessons/sequence'

const flows = [...lesson.flows, ...turnFlows]

function legacy() {
  const data = localStorage.getItem(storageKey(lesson, 1))
  if (!data) return
  const { step, challenge, practice } = JSON.parse(data)
  if (practice) {
    if (practice.id === 'mover' && practice.solved)
      return practice.rotation ? 'rotar-' + practice.rotation : 'rotar'
    return practice.id
  }
  if (step === 8) return ['empate', 'desempate', 'color'][challenge]
  return [
    'bienvenida',
    'bienvenida',
    'ciegas',
    'pareja',
    'pasar',
    'apostar',
    'river',
    'mostrar',
    'empate',
    'duelo',
    'devolver',
    'premio-duelo',
    'trio',
    'separar',
    'secundario',
    'principal',
  ][step]
}

export default function Tutorial({ home }: { home: string }) {
  return (
    <Walkthrough<PokerStep, PokerCue>
      sequence={sequence}
      name="Póker"
      logo={<Logo />}
      home={home}
      lesson={lesson}
      flows={flows}
      avatars={avatars}
      legacy={legacy}
      guides={[
        { title: 'Subida inicial', icon: <Coins />, content: <FirstRaise table={replay('ciegas')} /> },
        { title: 'Guía de manos', icon: <BookOpen />, content: <Hands /> },
        { title: 'Reglas de casa', icon: <House />, content: <Rules /> },
      ]}
    >
      {(step, advance, cue) => {
        const table = cue?.table ?? tableFor(step)
        const turn = turnFor(step, table, cue)
        return {
          turn,
          board: (
            <Table
              item={step}
              cue={cue}
              table={table}
              activeSeat={turn.seat}
              turns={isTurn(step)}
              action={cue || step.next ? advance : undefined}
            />
          ),
        }
      }}
    </Walkthrough>
  )
}

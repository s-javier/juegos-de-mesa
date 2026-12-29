import { BookOpen, House, Coins } from 'lucide-react'
import { Walkthrough } from '../../components/Walkthrough'
import { storageKey } from '../../playback/progress'
import { Table } from './components/Table'
import { Logo } from './components/Pieces'
import { Hands, Rules } from './components/Guide'
import { lesson, replay, type Step } from './lessons/replay'
import { FirstRaise } from './components/FirstRaise'
import { flows as turnFlows, turnTable, type TurnStep } from './lessons/turns'

const flows = [...lesson.flows, ...turnFlows]
const turns = new Set(turnFlows.flatMap((f) => f.steps.map((s) => s.id)))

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
    <Walkthrough<Step | TurnStep>
      name="Póker"
      logo={<Logo />}
      home={home}
      lesson={lesson}
      flows={flows}
      legacy={legacy}
      guides={[
        { title: 'Subida inicial', icon: <Coins />, content: <FirstRaise table={replay('ciegas')} /> },
        { title: 'Guía de manos', icon: <BookOpen />, content: <Hands /> },
        { title: 'Reglas de casa', icon: <House />, content: <Rules /> },
      ]}
    >
      {(step, advance) => {
        const turn = turns.has(step.id)
        return (
          <Table
            item={step}
            table={turn ? turnTable(step) : replay(step.id)}
            turns={turn}
            action={step.next ? advance : undefined}
          />
        )
      }}
    </Walkthrough>
  )
}

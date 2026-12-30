import { BookOpen } from 'lucide-react'
import { Walkthrough } from '../../components/Walkthrough'
import cup from './assets/cacho.svg'
import { avatars, Table } from './Table'
import { Rules } from './Rules'
import { legacy, lesson, scene, type Step } from './lessons/tutorial'
import './dudo.css'

export default function Tutorial({ home }: { home: string }) {
  return (
    <Walkthrough<Step>
      name="Dudo"
      logo={<img src={cup} alt="" />}
      home={home}
      lesson={lesson}
      flows={lesson.flows}
      avatars={avatars}
      legacy={legacy}
      guides={[{ title: 'Reglas', icon: <BookOpen />, content: <Rules /> }]}
    >
      {(step, advance) => {
        const table = scene(step)
        return { board: <Table table={table} advance={advance} />, turn: table.turn }
      }}
    </Walkthrough>
  )
}

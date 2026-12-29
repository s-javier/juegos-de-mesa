import { BookOpen } from 'lucide-react'
import { Walkthrough } from '../../components/Walkthrough'
import cup from './assets/cacho.svg'
import { Table } from './Table'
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
      legacy={legacy}
      guides={[{ title: 'Reglas', icon: <BookOpen />, content: <Rules /> }]}
    >
      {(step, advance) => <Table table={scene(step)} advance={advance} />}
    </Walkthrough>
  )
}

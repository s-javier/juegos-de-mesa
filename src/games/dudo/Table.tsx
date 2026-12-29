import { Check, Dices } from 'lucide-react'
import cup from './assets/cacho.svg'
import felt from './assets/table.svg'
import luna from '../../components/avatars/luna.svg'
import bruno from '../../components/avatars/bruno.svg'
import { players, type scene } from './lessons/tutorial'
import { matches } from './rules/dudo'

const pips = ['', '5', '19', '159', '1379', '13579', '134679']
export function Die({ face }: { face: number }) {
  return (
    <span className="d-die" role="img" aria-label={'Dado ' + face}>
      {[...pips[face]].map((p) => (
        <i key={p} style={{ gridArea: Math.ceil(+p / 3) + ' / ' + (((+p - 1) % 3) + 1) }} />
      ))}
    </span>
  )
}

type Props = {
  table: ReturnType<typeof scene>
  solved: boolean
  selected: number[]
  pick: (index: number) => void
  roll: () => void
  rolled: boolean
}

export function Table({ table, solved, selected, pick, roll, rolled }: Props) {
  const { item, sizes, visible, bid, result, bidder } = table
  const selecting = item.id === 'contar' && !solved
  return (
    <section className="d-table" aria-label="Mesa de Dudo">
      <img className="d-felt" src={felt} alt="" />
      {visible.map((hand, seat) => {
        if (!sizes[seat]) return null
        const changed = solved && result && result.remaining[seat] !== sizes[seat]
        return (
          <div key={seat} className={'d-seat seat-' + seat + (sizes[2] === 0 && seat ? ' alone' : '')}>
            <div className="d-name">
              {seat > 0 && <img src={seat === 1 ? luna : bruno} alt="" />}
              {players[seat]}
              <span className={changed ? (result.loser === seat ? 'd-loss' : 'd-gain') : ''}>
                {changed ? sizes[seat] + ' → ' + result.remaining[seat] : sizes[seat]}
                <span className="sr-only"> dados</span>
              </span>
            </div>
            {hand ? (
              <div
                className={rolled && seat === 0 ? 'd-hand d-rolled' : 'd-hand'}
                key={item.round + hand.length}
              >
                {hand.map((face, i) => {
                  if (selecting)
                    return (
                      <button
                        key={i}
                        aria-describedby={i === 0 ? 'd-question' : undefined}
                        aria-label={'Dado ' + (i + 1) + ', pinta ' + face}
                        aria-pressed={selected.includes(i)}
                        onClick={() => pick(i)}
                      >
                        <Die face={face} />
                      </button>
                    )
                  const marked =
                    (result && solved && bid && matches(face, bid.face)) ||
                    (item.id === 'contar' && solved && matches(face, 4))
                  return (
                    <span key={i} className={marked ? 'd-mark' : ''}>
                      <Die face={face} />
                      {marked && <Check aria-label="Cuenta para el canto" />}
                    </span>
                  )
                })}
              </div>
            ) : seat === 0 ? (
              <button className="d-roll" aria-label="Agitar mi cacho y mirar los dados" onClick={roll}>
                <svg viewBox="0 0 200 120" aria-hidden="true">
                  <path
                    d="M31 40L18 31M38 27L31 14M28 55L10 54M169 40L182 31M162 27L169 14M172 55L190 54"
                    stroke="#ffdc5e"
                    fill="none"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
                <img src={cup} alt="" />
              </button>
            ) : (
              <img className="d-cup" src={cup} alt="Cacho cerrado" />
            )}
          </div>
        )
      })}
      <div className="d-announcement" aria-live="polite">
        {bid ? (
          <>
            <span>
              {item.id === 'cantar' && !solved
                ? 'Tu propuesta'
                : bidder === 0
                  ? 'Tu canto'
                  : players[bidder] + ' canta'}
            </span>
            <b>{bid.count} ×</b> <Die face={bid.face} />
          </>
        ) : (
          <>
            <Dices /> {sizes.reduce((a, b) => a + b)} dados en juego
          </>
        )}
      </div>
    </section>
  )
}

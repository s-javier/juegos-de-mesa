import { useState } from 'react'
import { Check, Dices, Hand, LockKeyhole, LockKeyholeOpen } from 'lucide-react'
import cup from './assets/cacho.svg'
import felt from './assets/table.svg'
import luna from '../../components/avatars/luna.svg'
import bruno from '../../components/avatars/bruno.svg'
import { players, type scene } from './lessons/tutorial'
import { countMatches, matches } from './rules/dudo'

export const avatars = ['', luna, bruno]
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

function Count({ dice, advance }: { dice: number[]; advance: () => void }) {
  const [face, select] = useState(4)
  return (
    <>
      <div className="d-hand d-rolled">
        {dice.map((value, i) => (
          <button
            key={i}
            onClick={() => select(value)}
            aria-pressed={matches(value, face)}
            aria-label={'Contar ' + (value === 1 ? 'ases' : 'pinta ' + value)}
          >
            <Die face={value} />
          </button>
        ))}
      </div>
      <button className="d-total" title="Contar cuatros" onClick={advance}>
        <output>
          {countMatches(dice, face)} × <Die face={face} />
        </output>
      </button>
    </>
  )
}

export function Table({ table, advance }: { table: ReturnType<typeof scene>; advance: () => void }) {
  const { item, sizes, visible, bid, result, bidder, availability } = table
  const counting = item.id === 'contar'
  const announcement = (
    <>
      {bid && bidder !== undefined ? (
        <>
          <span>{bidder === 0 ? 'Tu canto' : 'Canto de ' + players[bidder]}</span>
          <b>{bid.count} ×</b>
          <Die face={bid.face} />
          {result && (
            <span className="d-comparison">
              → {result.total} {result.total === 1 ? 'dado' : 'dados'}
            </span>
          )}
          {availability &&
            (availability.allowed ? (
              <LockKeyholeOpen aria-label="Puedes calzar" />
            ) : (
              <LockKeyhole aria-label="Calzo bloqueado" />
            ))}
        </>
      ) : item.id === 'cuatros' ? (
        <>
          <Die face={4} /> + <Die face={4} /> + <Die face={1} /> = <b>3 ×</b>
          <Die face={4} />
        </>
      ) : (
        <>
          <Dices />
          {sizes.reduce((a, b) => a + b)} dados en juego
        </>
      )}
    </>
  )
  return (
    <section className="d-table" aria-label="Mesa de Dudo">
      <img className="d-felt" src={felt} alt="" />
      {visible.map((hand, seat) => {
        if (!sizes[seat]) return null
        const changed = result && result.remaining[seat] !== sizes[seat]
        return (
          <div key={seat} className={'d-seat seat-' + seat + (sizes[2] === 0 && seat ? ' alone' : '')}>
            <div className="d-name" data-active={table.turn.seat === seat}>
              {seat > 0 && <img src={avatars[seat]} alt="" />}
              {players[seat]}
              <span className={changed ? (result.loser === seat ? 'd-loss' : 'd-gain') : ''}>
                {changed ? sizes[seat] + ' → ' + result.remaining[seat] : sizes[seat]}
                <span className="sr-only"> dados</span>
              </span>
            </div>
            {hand && seat === 0 && counting ? (
              <Count dice={hand} advance={advance} />
            ) : hand ? (
              <div className="d-hand" key={hand.join()}>
                {hand.map((face, i) => {
                  const marked =
                    (bid && matches(face, bid.face)) || (item.id === 'cuatros' && matches(face, 4))
                  return (
                    <span key={i} className={marked ? 'd-mark' : ''}>
                      <Die face={face} />
                      {marked && <Check aria-label="Cuenta para el canto" />}
                    </span>
                  )
                })}
              </div>
            ) : seat === 0 ? (
              <button className="d-roll" aria-label="Agitar mi cacho y mirar los dados" onClick={advance}>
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
      {!counting &&
        (item.next && item.id !== 'mesa' ? (
          <button className="d-announcement d-touch" title={item.next} onClick={advance}>
            <span key={item.id} className={'d-bid from-' + bidder}>
              {announcement}
            </span>
            <span className="sr-only">{item.next}</span>
            <Hand aria-hidden="true" />
          </button>
        ) : (
          <div className="d-announcement">{announcement}</div>
        ))}
    </section>
  )
}

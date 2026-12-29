import { players, previousPot, type Table } from '../rules/holdem'
import { Stack } from './Pieces'

export function potPosition(small: boolean, count = 1, index = 0) {
  const offset = (index - (count - 1) / 2) * 39
  return { x: small ? 182 : 294, y: (small ? -205 : -237) + offset }
}

function label(index: number, count: number) {
  return count === 1 ? 'Bote' : index === 0 ? 'Principal' : 'Secundario'
}

export function AllInPots({
  table,
  small,
  active,
  moving,
  result,
}: {
  table: Table
  small: boolean
  active?: number
  moving: number[]
  result?: boolean
}) {
  const pots = table.pots
  const positions = small
    ? [
        [140, 91],
        [-116, -117],
        [0, 0],
        [116, -117],
      ]
    : [
        [157, 111],
        [-221, -70],
        [0, 0],
        [221, -70],
      ]
  if (!pots) {
    const { x, y } = potPosition(small)
    return (
      <>
        <g transform={`translate(${x} ${y})`} role="status" aria-label={`Bote previo: ${previousPot(table)}`}>
          <rect x="-83" y="-19" width="166" height="38" rx="19" fill="#095c44" />
          <Stack x={-64} y={7} count={3} color="#ffca39" scale={0.6} />
          <text x="13" textAnchor="middle" y="6" fontSize="17" fontWeight="950" fill="#fffdf6">
            Bote previo: {previousPot(table)}
          </text>
        </g>
        {table.paid.map(
          (amount, i) =>
            amount > 0 && (
              <g
                key={i}
                transform={`translate(${positions[i].join(' ')})`}
                role="img"
                aria-label={`${i === 0 ? 'Tu all-in' : players[i] + ' apuesta'} de ${amount}`}
              >
                <g className={moving.includes(i) ? 'deal' : undefined}>
                  <rect
                    x="-50"
                    y="-16"
                    width="100"
                    height="32"
                    rx="16"
                    fill={i === 0 ? '#ffcf3d' : '#fff9ec'}
                    stroke="#24221f"
                    strokeWidth="2.5"
                  />
                  <text textAnchor="middle" y="6" fontSize="18" fontWeight="950">
                    {i === 0 ? 'All-in' : players[i]} · {amount}
                  </text>
                </g>
              </g>
            ),
        )}
      </>
    )
  }

  const refund = table.refund
  return (
    <>
      {refund && !table.shown && (
        <g
          transform={`translate(${positions[refund.seat].join(' ')})`}
          role="img"
          aria-label={`${players[refund.seat]} recupera ${refund.amount} fichas`}
        >
          <g className={result ? 'deal' : undefined}>
            <rect
              x="-56"
              y="-16"
              width="112"
              height="32"
              rx="16"
              fill="#fff9ec"
              stroke="#24221f"
              strokeWidth="2.5"
            />
            <text textAnchor="middle" y="6" fontSize="18" fontWeight="950">
              {players[refund.seat]} +{refund.amount}
            </text>
          </g>
        </g>
      )}
      <g role="status">
        {pots.map((pot, i) => {
          const name = label(i, pots.length)
          const awarded = pot.awardedTo?.map((p) => players[p]).join(' y ')
          const { x, y } = potPosition(small, pots.length, i)
          const width = pots.length === 1 ? 144 : 156
          const current = active === i
          return (
            <g
              key={i}
              transform={`translate(${x} ${y})`}
              role="img"
              aria-label={`${name}: ${pot.amount}${awarded ? ', gana ' + awarded : ''}`}
            >
              <g
                key={awarded || name}
                className={result && (!table.won.length || current) ? 'deal' : undefined}
              >
                <rect
                  x={-width / 2}
                  y="-16"
                  width={width}
                  height="32"
                  rx="16"
                  fill={i === 0 ? '#d5f4db' : '#ffda64'}
                  stroke="#24221f"
                  strokeWidth={current ? 4 : 2.5}
                />
                {pots.length === 1 && <Stack x={-52} y={7} count={3} color="#ffca39" scale={0.57} />}
                <text
                  x={pots.length === 1 ? 13 : 0}
                  textAnchor="middle"
                  y="6.5"
                  fontSize="19"
                  fontWeight="950"
                  fill="#24221f"
                >
                  {awarded ? `${awarded} +${pot.amount}` : `${name} ${pot.amount}`}
                </text>
              </g>
            </g>
          )
        })}
      </g>
    </>
  )
}

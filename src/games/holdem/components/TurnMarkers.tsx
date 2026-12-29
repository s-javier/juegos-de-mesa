import { players, type Table } from '../rules/holdem'
import { Chip } from './Pieces'

const buttons = {
  small: [
    [-80, 211],
    [-203, 76],
    [-90, -155],
    [203, 76],
  ],
  wide: [
    [-93, 237],
    [-326, 67],
    [-103, -179],
    [326, 67],
  ],
}
export function dealerPosition(table: Table, small: boolean) {
  if (table.folded[table.dealer]) return small ? 'translate(-140px, 84px)' : 'translate(-240px, 84px)'
  const [x, y] = buttons[small ? 'small' : 'wide'][table.dealer]
  return `translate(${x}px, ${y}px)`
}

export function TurnMarkers({
  table,
  small,
  gathering,
  moving,
}: {
  table: Table
  small: boolean
  gathering?: boolean
  moving: number[]
}) {
  const coords = small
    ? [
        [135, 95],
        [-135, -117],
        [36, -103],
        [120, -43],
      ]
    : [
        [156, 112],
        [-225, -68],
        [105, -124],
        [225, -68],
      ]
  return (
    <>
      {table.paid.map((amount, i) => {
        if (!amount) return null
        const [x, y] = coords[i]
        return (
          <g
            key={i}
            transform={`translate(${x} ${y})`}
            className={gathering ? 'gather-bet' : undefined}
            role="img"
            aria-label={`${players[i]} · ${amount} en esta ronda`}
          >
            <g
              className={moving.includes(i) ? 'bet moving-bet' : 'bet'}
              key={amount}
              style={
                {
                  '--from-x': [-105, -71, small ? -36 : -75, 71][i] + 'px',
                  '--from-y': [86, 85, -39, small ? 60 : 85][i] + 'px',
                } as React.CSSProperties
              }
            >
              <rect
                x="-30"
                y="-16"
                width="60"
                height="32"
                rx="16"
                fill="#fff4c5"
                stroke="#241f18"
                strokeWidth="2.5"
              />
              <Chip x={-13} scale={0.65} />
              <text x="10" y="7" textAnchor="middle" fontSize="20" fontWeight="1000">
                {amount}
              </text>
            </g>
          </g>
        )
      })}
    </>
  )
}

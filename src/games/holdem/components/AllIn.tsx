import { players, previousPot, type Table } from '../rules/holdem'

function label(index: number, count: number) {
  return count === 1 ? 'Bote' : index === 0 ? 'Principal' : 'Secundario'
}

export function AllInPots({ table, small, active }: { table: Table; small: boolean; active?: number }) {
  const pots = table.pots
  const y = small ? -43 : -59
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
    return (
      <>
        <g transform={`translate(0 ${y})`} role="status" aria-label={`Bote previo: ${previousPot(table)}`}>
          <rect x="-81" y="-17" width="162" height="34" rx="17" fill="#095c44" />
          <text textAnchor="middle" y="6" fontSize="19" fontWeight="950" fill="#fffdf6">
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
                <g className="deal">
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
          <g className="deal">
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
      <g transform={`translate(0 ${y})`} role="status">
        {pots.map((pot, i) => {
          const name = label(i, pots.length)
          const awarded = pot.awardedTo?.map((p) => players[p]).join(' y ')
          const x = pots.length === 1 ? 0 : i === 0 ? -81 : 78
          const width = i === 0 ? 144 : 158
          const current = active === i
          return (
            <g
              key={i}
              transform={`translate(${x} 0)`}
              role="img"
              aria-label={`${name}: ${pot.amount}${awarded ? ', gana ' + awarded : ''}`}
            >
              <g key={awarded || name} className="deal">
                <rect
                  x={-width / 2}
                  y="-17"
                  width={width}
                  height="34"
                  rx="17"
                  fill={i === 0 ? '#d5f4db' : '#ffda64'}
                  stroke={current ? '#fff' : '#24221f'}
                  strokeWidth={current ? 4 : 2.5}
                />
                <text textAnchor="middle" y="6.5" fontSize="19" fontWeight="950" fill="#24221f">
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

export function PotBreakdown({ table, initialPot }: { table: Table; initialPot: number }) {
  const pots = table.pots
  if (!pots) return null
  const paid = pots.every((p) => p.awardedTo)
  return (
    <div className="payouts" aria-label={paid ? 'Premios' : 'Cómo se forma cada bote'}>
      {pots.map((p, i) => {
        const perPlayer = (p.amount - (i === 0 ? initialPot : 0)) / p.eligible.length
        const terms = [...(i === 0 ? [initialPot] : []), ...p.eligible.map(() => perPlayer)]
        return (
          <div key={i}>
            <strong>{label(i, pots.length)}</strong>
            <span>{paid ? p.awardedTo?.map((n) => players[n]).join(' y ') : terms.join(' + ')}</span>
            <b>
              {paid ? '+' : '= '}
              {p.amount}
            </b>
          </div>
        )
      })}
    </div>
  )
}

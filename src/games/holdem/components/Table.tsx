import { useSyncExternalStore } from 'react'
import { best, players, visible, type Table as State } from '../rules/holdem'
import { Card, Chip, Stack } from './Pieces'
import { TurnMarkers, dealerPosition } from './TurnMarkers'
import { AllInPots } from './AllIn'
import { playerAnswer, type Step } from '../lessons/replay'
import luna from '../../../components/avatars/luna.svg'
import max from '../assets/max.svg'
import bruno from '../../../components/avatars/bruno.svg'

const narrow = matchMedia('(max-width: 620px)')
function subscribe(callback: () => void) {
  narrow.addEventListener('change', callback)
  return () => narrow.removeEventListener('change', callback)
}

function Materials() {
  return (
    <defs>
      <pattern id="cardback" width="18" height="18" patternUnits="userSpaceOnUse">
        <rect width="18" height="18" fill="#e84f48" />
        <path d="M0 0L18 18M0 18L18 0" stroke="#ffb99b" strokeWidth="2.5" />
      </pattern>
      <radialGradient id="felt" r=".67">
        <stop stopColor="#32a679" />
        <stop offset="1" stopColor="#198660" />
      </radialGradient>
      <pattern id="grain" width="140" height="140" patternUnits="userSpaceOnUse">
        <filter id="fiber" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="140" height="140" filter="url(#fiber)" />
      </pattern>
      <path
        id="glint"
        stroke="#25211c"
        strokeWidth="2.8"
        fill="#ffcf3e"
        strokeLinejoin="round"
        d="M0 -19Q3 -2 14 0Q3 2 0 19Q-3 2 -14 0Q-3 -2 0 -19Z"
      />
    </defs>
  )
}

function Felt({ compact }: { compact: boolean }) {
  const w = compact ? 476 : 714,
    h = compact ? 340 : 391
  function rim(inset: number, offset: number, color: string, stroke?: string, weight = 3) {
    return (
      <rect
        x={-w / 2 + inset}
        y={-h / 2 + inset + offset}
        width={w - 2 * inset}
        height={h - 2 * inset}
        rx={h / 2 - inset - 5}
        fill={color}
        stroke={stroke}
        strokeWidth={weight}
      />
    )
  }
  return (
    <>
      {rim(-2, 18, '#38281c20')}
      {rim(0, 12, '#955233', '#241e19', 5)}
      {rim(0, 0, '#e69b54', '#241e19', 4.6)}
      {rim(5, 0, 'none', '#ffcb7c', 4)}
      {rim(12, 0, 'none', '#c37c3e', 1.8)}
      {rim(21, 0, '#12563e', '#291f18', 4)}
      {rim(24, 4, 'url(#felt)')}
      <g opacity=".22" style={{ mixBlendMode: 'overlay' }}>
        {rim(23, 2, 'url(#grain)')}
      </g>
      <g strokeDasharray="7 7" opacity=".57">
        {rim(38, 2, 'none', '#b2efb7', 2)}
      </g>
      {!compact && (
        <g stroke="#9b592d" opacity=".65" strokeWidth="2" strokeLinecap="round" fill="none">
          <path d="M-157 -179Q-108 -182 -86 -179M76 -187Q96 -184 158 -186M123 180L165 180M-199 183L-138 186M-277 -145Q-262 -160 -223 -170M301 112L288 125M-331 63Q-338 42 -338 33M329 -72Q336 -54 337 -43" />
          <ellipse cx="-121" cy="-187" rx="11" ry="2.4" />
          <ellipse cx="94" cy="187" rx="10" ry="2.1" />
        </g>
      )}
    </>
  )
}

function Name({
  i,
  table,
  x,
  y,
  compact,
  highlight,
}: {
  i: number
  table: State
  x: number
  y: number
  compact: boolean
  highlight: boolean
}) {
  const folded = table.folded[i]
  const width = i === 0 ? 118 : 138
  return (
    <g
      transform={`translate(${x} ${y}) scale(${compact ? 0.86 : 1})`}
      role="img"
      aria-label={`${players[i]}, ${table.balances[i]} fichas${folded ? ', se retiró' : ''}`}
    >
      {i !== 0 && <image href={['', luna, max, bruno][i]} width="110" height="110" x="-55" y="-108" />}
      {highlight && (
        <rect
          x={-width / 2 - 5}
          y="-24"
          width={width + 10}
          height="48"
          rx="24"
          fill="#ffe051"
          stroke="#24221f"
          strokeWidth="2.5"
        />
      )}
      <rect x={-width / 2} y="-16" width={width} height="37" rx="18" fill="#241f18" />
      <rect
        x={-width / 2}
        y="-19"
        width={width}
        height="36"
        rx="18"
        fill={i === 0 ? '#ffd343' : '#fffbed'}
        stroke="#241f18"
        strokeWidth="3.2"
      />
      <g fontSize="19" fontWeight="950" textAnchor="middle" fill="#23201c">
        <text x={i === 0 ? -33 : -34} y="5.4">
          {players[i]}
        </text>
        <Chip x={i === 0 ? -3 : 10} y={-1} scale={0.63} />
        <text x={i === 0 ? 27 : 39} y="5.4">
          {table.balances[i]}
        </text>
      </g>
      {folded && (
        <text
          y="43"
          fontSize="18"
          stroke="#fff9e8"
          strokeWidth="6"
          paintOrder="stroke"
          fontWeight="950"
          textAnchor="middle"
        >
          Se retiró
        </text>
      )}
    </g>
  )
}

export function Table({
  table,
  item,
  turns,
  solved,
  choose,
}: {
  table: State
  item?: Step
  turns?: { pick: boolean; highlight?: number }
  solved: boolean
  choose: (index: number) => void
}) {
  const small = useSyncExternalStore(subscribe, () => narrow.matches)
  const step = item?.id
  const mid = small ? 268 : 400
  const height = small ? 246 : 288
  const dx = small ? 203 : 326
  const row = small ? 15 : 10
  const win = table.won[0]
  const marks =
    win !== undefined && table.shown
      ? best([...table.board, ...table.pockets[win]]).cards
      : solved && step === 'pareja'
        ? ['As', 'Ah']
        : []
  function pocket(i: number, x: number, y: number, w: number, angle = 0) {
    const cards = visible(table, i)
    const gap = i === 0 ? 0.396 : table.shown ? 0.438 : 0.31
    return (
      <g transform={`translate(${x} ${y}) rotate(${angle})`}>
        {cards.map((c, k) => (
          <Card
            key={k}
            c={c}
            x={w * (k ? gap : -gap)}
            y={k ? 2 : 0}
            angle={k ? 9 : -9}
            w={w}
            lit={marks.includes(c)}
          />
        ))}
      </g>
    )
  }
  function pickPlayer(i: number) {
    if (solved) return
    const answer = item ? playerAnswer(item, i) : turns?.pick ? i : -1
    if (answer < 0) return
    return {
      role: 'button',
      tabIndex: 0,
      'aria-label': `${i === 0 ? (turns ? 'Elegirme' : 'Elegir mi mano') : 'Elegir a ' + players[i]}, ${table.balances[i]} fichas`,
      className: 'pick-player',
      onClick: () => choose(answer),
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          choose(answer)
        }
      },
    }
  }
  const pot = table.won.length
    ? table.won.length > 1
      ? 'Empate'
      : win === 0
        ? '¡Ganaste!'
        : 'Gana ' + players[win]
    : `Bote: ${table.pot}`
  return (
    <svg
      className="table-art"
      viewBox={small ? '0 0 536 490' : '0 0 800 578'}
      aria-label="Mesa de Texas Hold’em"
      role="group"
    >
      <Materials />
      <g transform={`translate(${mid} ${height})`}>
        <Felt compact={small} />
        {!small && (
          <>
            <use href="#glint" x="-298" y="-192" />
            <use href="#glint" transform="translate(-270 -213) scale(.54)" />
            <use href="#glint" transform="translate(318 190) scale(.85)" />
          </>
        )}
        {(turns || step === 'ciegas' || step === 'igualar') && (
          <TurnMarkers table={table} small={small} />
        )}
        {pocket(2, 0, small ? -103 : -123, turns && table.shown ? (small ? 48 : 54) : small ? 37 : 43)}
        {item?.case ? (
          [1, 3].map((i) => {
            const direction = i === 1 ? -1 : 1
            const x = small ? 124 : 226
            const y = small ? (table.shown || table.pots?.length === 2 ? -104 : -64) : table.shown ? -69 : 7
            const width = small ? (table.shown ? 47 : 37) : table.shown ? 57 : 49
            return <g key={i}>{pocket(i, direction * x, y, width, direction * 6)}</g>
          })
        ) : (
          <>
            {pocket(1, small ? -132 : -226, small ? -66 : 7, small ? 37 : 49, small ? -16 : -13)}
            {pocket(
              3,
              small ? 121 : 221,
              small ? -74 : table.shown ? -65 : 7,
              table.shown ? (small ? 48 : 58) : small ? 37 : 49,
              table.shown ? 6 : 10,
            )}
          </>
        )}
        <g
          transform={
            turns
              ? undefined
              : small
                ? 'translate(-141 83)'
                : item?.case
                  ? 'translate(-245 75)'
                  : 'translate(-259 -74)'
          }
          role="img"
          aria-label={table.dealer === 0 ? 'Tienes el botón D' : 'Botón D junto a ' + players[table.dealer]}
          onClick={step === 'ciegas' && !solved ? () => choose(0) : undefined}
          className={turns ? 'moving-dealer' : undefined}
          style={{
            transform: turns ? dealerPosition(table, small) : undefined,
            cursor: step === 'ciegas' && !solved ? 'pointer' : undefined,
          }}
        >
          <circle r="18" cy="3" fill="#2c231e" />
          <circle r="18" fill="#fffdf5" stroke="#251f1b" strokeWidth="3" />
          <circle r="13.5" fill="none" stroke="#c5b89f" strokeWidth="1.5" />
          <text textAnchor="middle" y="7" fontSize="20" fontWeight="1000">
            D
          </text>
        </g>
        {item?.case ? (
          <AllInPots table={table} small={small} active={item.potIndex} />
        ) : (
          <g transform={`translate(0 ${small ? -43 : -58})`} role="status" aria-label={pot}>
            <rect
              width={table.won.length ? 166 : 138}
              height="37"
              x={table.won.length ? -83 : -69}
              y="-19"
              rx="19"
              fill="#095c44"
            />
            <Stack x={table.won.length ? -60 : -48} y={7} count={3} color="#ffca39" scale={0.63} />
            <text x="14" y="7" textAnchor="middle" fill="#fffceb" fontWeight="900" fontSize="21">
              {pot}
            </text>
          </g>
        )}
        <g
          transform={`translate(0 ${row})`}
          role="group"
          aria-label={table.board.length ? 'Cartas comunitarias' : 'Espacio para cinco cartas comunitarias'}
        >
          {Array.from({ length: 5 }, (_, i) => {
            const x = (i - 2) * (small ? 57 : 67)
            return table.board[i] ? (
              <g key={table.board[i]} className="deal">
                <Card c={table.board[i]} x={x} w={small ? 51 : 59} lit={marks.includes(table.board[i])} />
              </g>
            ) : (
              <rect
                key={i}
                x={x - (small ? 24 : 28)}
                width={small ? 48 : 56}
                y={small ? -35 : -40}
                height={small ? 70 : 80}
                rx="8"
                fill="#09674e"
                fillOpacity=".24"
                stroke="#ace1bd"
                strokeOpacity=".77"
                strokeWidth="2.4"
                strokeDasharray="6 5"
              />
            )
          })}
        </g>
        {pocket(0, 0, small ? 134 : 145, small ? 82 : 101)}
        {players.map(
          (_, i) =>
            table.pockets[i].length > 0 && (
              <g
                key={i}
                {...pickPlayer(i)}
                style={{ filter: table.folded[i] ? 'grayscale(.85)' : undefined }}
              >
                <Name
                  i={i}
                  table={table}
                  compact={small}
                  highlight={turns?.highlight === i}
                  x={i === 1 ? -dx : i === 3 ? dx : 0}
                  y={i === 2 ? (small ? -155 : -179) : i === 0 ? (small ? 211 : 237) : small ? 31 : 19}
                />
              </g>
            ),
        )}
        {step === 'bienvenida' && (
          <g
            transform={small ? 'translate(87 177) scale(.80)' : 'translate(107 216)'}
            fill="#28221c"
            aria-hidden="true"
          >
            <path
              d="M74 17Q26 29 0 0M4 18L0 0L19 -2"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text
              x="86"
              y="25"
              fontFamily="Kalam"
              fontSize="25"
              fontWeight="700"
              transform="rotate(-6 86 25)"
            >
              Tus cartas
            </text>
          </g>
        )}
      </g>
    </svg>
  )
}

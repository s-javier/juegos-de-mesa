import { useState, useSyncExternalStore } from 'react'
import { best, players, positions, visible, type Table as State } from '../rules/holdem'
import { Card, Chip, Stack } from './Pieces'
import { TurnMarkers, dealerPosition } from './TurnMarkers'
import { AllInPots, potPosition } from './AllIn'
import type { Step } from '../lessons/replay'
import type { PokerCue } from '../lessons/sequence'
import { potDisplay } from '../lessons/bets'
import luna from '../../../components/avatars/luna.svg'
import max from '../assets/max.svg'
import bruno from '../../../components/avatars/bruno.svg'

export const avatars = ['', luna, max, bruno]

const narrow = matchMedia('(max-width: 539px), (max-width: 620px) and (orientation: portrait)')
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
  active,
  highlight,
  order,
}: {
  i: number
  table: State
  x: number
  y: number
  compact: boolean
  active: boolean
  highlight: boolean
  order?: number
}) {
  const folded = table.folded[i]
  const width = i === 0 ? 118 : 138
  const orderX = [69, -59, -69, 59][i]
  return (
    <g
      transform={`translate(${x} ${y}) scale(${compact ? 0.86 : 1})`}
      role="img"
      aria-label={`${players[i]}, ${table.balances[i]} fichas${order ? ', turno ' + order : ''}${folded ? ', se retiró' : ''}`}
    >
      {i !== 0 && <image href={avatars[i]} width="110" height="110" x="-55" y="-108" />}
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
        fill={active ? 'var(--gold)' : '#fffbed'}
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
      {order && (
        <g key={order} transform={`translate(${orderX} ${i === 0 ? 0 : -20})`}>
          <circle r="16" fill={order === 1 ? '#ffcf3d' : '#d4fbea'} stroke="#24221f" strokeWidth="3" />
          <text y="7" textAnchor="middle" fontSize="20" fontWeight="1000">
            {order}
          </text>
        </g>
      )}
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
  cue,
  activeSeat,
  turns,
  action,
}: {
  table: State
  item: Step
  cue?: PokerCue
  activeSeat?: number
  turns?: boolean
  action?: () => void
}) {
  const small = useSyncExternalStore(subscribe, () => narrow.matches)
  const step = item.id
  const { center, showBets } = potDisplay(table, step, !!cue)
  const { x: potX, y: potY } = potPosition(small, table.pots?.length, item.potIndex)
  const stackX = table.won.length ? -60 : -48
  const mid = small ? 268 : 400
  const height = small ? 246 : 288
  const dx = small ? 203 : 326
  const row = small ? 15 : 10
  const win = table.won[0]
  const [choice, select] = useState<{ id: string; seat: number }>()
  const eligible = item.potIndex === undefined ? undefined : table.pots?.[item.potIndex].eligible
  const compare = table.shown && win === undefined
  const selected = compare ? (choice?.id === step ? choice.seat : (item.seat ?? 0)) : win
  const revealedBoard = cue?.community ? table.board.slice(0, -1) : table.board
  const paired = ['pareja', 'pasar', 'apostar', 'igualada'].includes(step)
    ? revealedBoard.filter((c) => table.pockets[0].some((p) => p[0] === c[0]))
    : []
  const marks =
    selected !== undefined && table.shown
      ? best([...table.board, ...table.pockets[selected]]).cards
      : [...paired, ...table.pockets[0].filter((c) => paired.some((p) => p[0] === c[0]))]
  const allIn = !!table.pots || ['duelo', 'devolver', 'trio', 'separar'].includes(step)
  const compactBets = small && !allIn && !table.shown
  const dealerTransform = dealerPosition(table, small)
  const dealerFrom = cue?.before && dealerPosition(cue.before, small)
  const movingDealer = dealerFrom && dealerFrom !== dealerTransform
  const movingBets = table.paid.flatMap((amount, i) =>
    cue && (cue.before || cue.result) && amount && amount !== cue.before?.paid[i] ? [i] : [],
  )
  const dealWidth = small ? 39 : 51
  const dealOrder = cue?.dealing ? positions(table.pockets, table.dealer).postflop : null

  function pickPlayer(seat: number) {
    if (!compare || table.folded[seat] || (eligible && !eligible.includes(seat))) return
    const pick = () => select({ id: step, seat })
    return {
      role: 'button',
      tabIndex: 0,
      'aria-label': 'Ver las cinco cartas de ' + (seat === 0 ? 'tu mano' : players[seat]),
      'aria-pressed': selected === seat,
      className: 'pick-player',
      onClick: (e: React.MouseEvent) => {
        e.stopPropagation()
        pick()
      },
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          pick()
        }
      },
    }
  }
  function pocket(i: number, x: number, y: number, w: number, angle = 0) {
    if (step === 'bienvenida') return null
    const revealed = cue?.revealed?.includes(i)
    const cards = revealed ? table.pockets[i] : visible(table, i)
    const pick = pickPlayer(i)
    const gap = i === 0 ? 0.396 : table.shown ? 0.438 : 0.31
    const hand = `translate(${x}px, ${y}px) rotate(${angle}deg)`
    return (
      <g
        key={`${i}-${cards.join()}`}
        className={revealed && cue?.actor === i ? 'deal' : undefined}
        onClick={pick?.onClick}
        cursor={pick ? 'pointer' : undefined}
      >
        {cards.map((c, k) => {
          const offset = w * (k ? gap : -gap)
          const tilt = k ? 9 : -9
          const style = {
            transform: `${hand} translate(${offset}px, ${k ? 2 : 0}px) rotate(${tilt}deg)`,
            ...(dealOrder && {
              '--start': `${dealerTransform} scale(${dealWidth / w})`,
              '--delay': `${(k * dealOrder.length + dealOrder.indexOf(i)) * 220 + k * 80}ms`,
            }),
          }
          return (
            <g key={k} className={dealOrder ? 'from-dealer' : undefined} style={style}>
              <Card c={c} w={w} lit={marks.includes(c)} />
              {dealOrder && c && (
                <g className="card-cover" aria-hidden="true">
                  <Card c="" w={w} />
                </g>
              )}
            </g>
          )
        })}
      </g>
    )
  }
  const pot = table.won.length
    ? table.won.length > 1
      ? 'Empate'
      : win === 0
        ? '¡Ganaste!'
        : 'Gana ' + players[win]
    : `Bote: ${center}`
  return (
    <svg
      className={'table-art' + (action && !compare ? ' actionable' : '')}
      onClick={compare ? undefined : action}
      viewBox={small ? '0 0 536 490' : '0 0 800 578'}
      aria-label="Mesa de Texas Hold’em"
      role="group"
    >
      <Materials />
      <g
        transform={`translate(${mid} ${height})`}
        style={
          {
            '--pot-x': potX + (table.pots ? 0 : stackX) + 'px',
            '--pot-y': potY + (table.pots ? 0 : 7) + 'px',
          } as React.CSSProperties
        }
      >
        <Felt compact={small} />
        {!small && (
          <>
            <use href="#glint" x="-298" y="-192" />
            <use href="#glint" transform="translate(-270 -213) scale(.54)" />
            <use href="#glint" transform="translate(318 190) scale(.85)" />
          </>
        )}
        <g
          role="img"
          aria-label={table.dealer === 0 ? 'Tienes el botón D' : 'Botón D junto a ' + players[table.dealer]}
          className={movingDealer ? 'moving-dealer' : undefined}
          style={{ transform: dealerTransform, '--dealer-from': dealerFrom } as React.CSSProperties}
        >
          <circle r="18" cy="3" fill="#2c231e" />
          <circle r="18" fill="#fffdf5" stroke="#251f1b" strokeWidth="3" />
          <circle r="13.5" fill="none" stroke="#c5b89f" strokeWidth="1.5" />
          <text textAnchor="middle" y="7" fontSize="20" fontWeight="1000">
            D
          </text>
        </g>
        <g
          transform={`translate(0 ${row})`}
          role="group"
          aria-label={table.board.length ? 'Cartas comunitarias' : 'Espacio para cinco cartas comunitarias'}
        >
          {Array.from({ length: 5 }, (_, i) => {
            const x = (i - 2) * (small ? 57 : 67)
            return table.board[i] ? (
              <g
                key={table.board[i]}
                className={cue?.community && i === table.board.length - 1 ? 'deal' : undefined}
              >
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
        {pocket(
          2,
          compactBets ? -36 : 0,
          small ? -103 : -123,
          turns && table.shown ? (small ? 48 : 54) : small ? 37 : 43,
        )}
        {allIn ? (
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
              compactBets ? 108 : small ? 121 : 221,
              compactBets ? -96 : small ? -74 : table.shown ? -65 : 7,
              table.shown ? (small ? 48 : 58) : small ? 37 : 49,
              table.shown ? 6 : 10,
            )}
          </>
        )}
        {pocket(0, 0, small ? 134 : 145, small ? 82 : 101)}
        {!allIn && showBets && (
          <TurnMarkers table={table} small={small} gathering={cue?.gathering} moving={movingBets} />
        )}
        {cue?.result &&
          table.won.map((seat) => {
            const x = seat === 1 ? -dx : seat === 3 ? dx : 0
            const y = seat === 0 ? (small ? 197 : 218) : seat === 2 ? -140 : 0
            return (
              <g
                key={step + seat}
                aria-hidden="true"
                className="prize"
                style={{ '--dest-x': x + 'px', '--dest-y': y + 'px' } as React.CSSProperties}
              >
                <Stack x={0} y={0} color="#ffca39" />
              </g>
            )
          })}
        {allIn ? (
          <g onClick={compare ? action : undefined} cursor={compare ? 'pointer' : undefined}>
            <AllInPots
              table={table}
              small={small}
              active={item.potIndex}
              moving={movingBets}
              result={cue?.result}
            />
          </g>
        ) : (
          <g
            transform={`translate(${potX} ${potY})`}
            role="status"
            aria-label={pot}
            cursor={compare ? 'pointer' : undefined}
            onClick={compare ? action : undefined}
          >
            <rect
              width={table.won.length ? 166 : 138}
              height="37"
              x={table.won.length ? -83 : -69}
              y="-19"
              rx="19"
              fill="#095c44"
            />
            <Stack x={stackX} y={7} count={3} color="#ffca39" scale={0.63} />
            <text x="14" y="7" textAnchor="middle" fill="#fffceb" fontWeight="900" fontSize="21">
              {pot}
            </text>
          </g>
        )}
        {players.map(
          (_, i) =>
            table.pockets[i].length > 0 && (
              <g
                key={i}
                {...pickPlayer(i)}
                style={{ filter: table.folded[i] && cue?.actor !== i ? 'grayscale(.85)' : undefined }}
              >
                <Name
                  i={i}
                  table={table}
                  compact={small}
                  order={
                    turns && (!cue || cue.result) && table.pending.includes(i)
                      ? table.pending.indexOf(i) + 1
                      : undefined
                  }
                  active={activeSeat === i}
                  highlight={selected === i || table.won.includes(i)}
                  x={i === 1 ? -dx : i === 3 ? dx : 0}
                  y={i === 2 ? (small ? -155 : -179) : i === 0 ? (small ? 211 : 237) : small ? 31 : 19}
                />
              </g>
            ),
        )}
      </g>
    </svg>
  )
}

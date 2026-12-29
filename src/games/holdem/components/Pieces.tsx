import { suits } from '../rules/holdem'

const shapes = {
  s: 'M0 -23C-6 -14 -21 -6 -21 5C-21 17 -8 20 -3 12L-8 23H8L3 12C8 20 21 17 21 5C21 -6 6 -14 0 -23',
  h: 'M0 21C-6 13 -22 4 -22 -8C-22 -22 -6 -24 0 -13C6 -24 22 -22 22 -8C22 4 6 13 0 21',
  d: 'M0 -24L18 0L0 24L-18 0Z',
  c: 'M-6 -4A11 11 0 1 1 6 -4A11 11 0 1 1 3 12L8 23H-8L-3 12A11 11 0 1 1 -6 -4',
}

export function Suit({ s, x = 0, y = 0, size = 44 }: { s: string; x?: number; y?: number; size?: number }) {
  return <path transform={`translate(${x} ${y}) scale(${size / 44})`} d={shapes[s as keyof typeof shapes]} />
}
export function Logo() {
  return (
    <svg viewBox="0 0 72 58" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="3" strokeLinejoin="round">
        <g transform="translate(24 30) rotate(-18)">
          <rect x="-16" y="-22" width="32" height="44" rx="5" fill="#ffdf60" />
          <g stroke="none" fill="currentColor">
            <Suit s="s" size={18} x={-3} y={-4} />
          </g>
        </g>
        <g transform="translate(43 30) rotate(12)">
          <rect x="-16" y="-22" width="32" height="44" rx="5" fill="#fffef6" />
          <g stroke="none" fill="#ef5146">
            <Suit s="h" size={21} />
            <Suit s="h" x={-10} y={-15} size={6} />
            <Suit s="h" x={10} y={15} size={6} />
          </g>
        </g>
        <path d="M62 5V1M67 9L70 6" strokeLinecap="round" />
      </g>
    </svg>
  )
}

export function cardName(c: string) {
  const special: Record<string, string> = { A: 'As', K: 'Rey', Q: 'Dama', J: 'Jota', T: '10' }
  return c ? `${special[c[0]] || c[0]} de ${suits[c[1] as keyof typeof suits]}` : 'Carta boca abajo'
}

export function Card({
  c,
  x = 0,
  y = 0,
  w = 60,
  angle = 0,
  lit = false,
}: {
  c: string
  x?: number
  y?: number
  w?: number
  angle?: number
  lit?: boolean
}) {
  const s = c[1]
  const color = s === 'h' || s === 'd' ? '#e4433d' : '#202125'
  const label = c[0] === 'T' ? '10' : c[0]
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${angle}) scale(${w / 100})`}
      role="img"
      aria-label={cardName(c) + (lit ? ', destacada' : '')}
    >
      <rect x="-49" y="-64" width="101" height="140" rx="11" fill="#17201a" opacity=".42" />
      {lit && (
        <rect
          x="-54"
          y="-74"
          width="108"
          height="148"
          rx="13"
          fill="#ffd341"
          stroke="#ffe987"
          strokeWidth="4"
        />
      )}
      <rect
        x="-50"
        y="-70"
        width="100"
        height="140"
        rx="10"
        fill={lit ? '#ffe477' : '#fffef8'}
        stroke="#221e19"
        strokeWidth={w > 78 ? 3.6 : 4.6}
      />
      {lit && (
        <path
          d="M-14 50l10 9 20-20"
          fill="none"
          stroke="#105740"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {c ? (
        <g fill={color}>
          <Suit s={s} size={48} y={2} />
          {[0, 180].map((angle) => (
            <g key={angle} transform={`rotate(${angle})`}>
              <text x="-33" y="-37" textAnchor="middle" fontWeight="1000" fontSize={label === '10' ? 27 : 34}>
                {label}
              </text>
              <Suit s={s} x={-33} y={-23} size={20} />
            </g>
          ))}
        </g>
      ) : (
        <>
          <rect
            x="-41"
            y="-61"
            width="82"
            height="122"
            rx="6"
            fill="url(#cardback)"
            stroke="#bc322f"
            strokeWidth="2"
          />
          <rect x="-34" y="-54" width="68" height="108" rx="4" fill="none" stroke="#ffe3b3" strokeWidth="2" />
        </>
      )}
    </g>
  )
}

export function Chip({
  x = 0,
  y = 0,
  scale = 1,
  color = '#f15a47',
}: {
  x?: number
  y?: number
  scale?: number
  color?: string
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="#282121" strokeWidth="2.3" fill={color}>
      <circle r="14" />
      <circle r="11" fill="none" stroke="#fff8da" strokeWidth="5" strokeDasharray="5.76 5.76" />
      <circle r="8" strokeWidth="1.6" />
    </g>
  )
}

export function Stack({
  x,
  y,
  count = 4,
  color = '#f15a47',
  scale = 1,
}: {
  x: number
  y: number
  count?: number
  color?: string
  scale?: number
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cy="4" rx="22" ry="11" opacity=".22" />
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`translate(0 ${-i * 6})`}>
          <path d="M-18 -6V0A18 9 0 0 0 18 0V-6Z" fill={color} stroke="#271e1b" strokeWidth="2.2" />
          <path d="M-13 4V-1 M0 8V3M13 4V-1" stroke="#fff2cb" strokeWidth="5" />
          <g transform="translate(0 -6) scale(1.27 .67)">
            <Chip color={color} />
          </g>
        </g>
      ))}
    </g>
  )
}

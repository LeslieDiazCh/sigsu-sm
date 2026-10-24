/**
 * Ilustración isométrica en SVG (cubos y esferas con degradados), complemento visual inspirado
 * en las referencias 3D. Es decorativa: aria-hidden.
 */
const K = 0.866

function Cubo({ x, y, s, h, colores, id }) {
  const [arriba, izq, der] = colores
  const top = `${x},${y - s / 2} ${x + s * K},${y} ${x},${y + s / 2} ${x - s * K},${y}`
  const left = `${x - s * K},${y} ${x},${y + s / 2} ${x},${y + s / 2 + h} ${x - s * K},${y + h}`
  const right = `${x},${y + s / 2} ${x + s * K},${y} ${x + s * K},${y + h} ${x},${y + s / 2 + h}`
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-t`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={arriba[0]} />
          <stop offset="1" stopColor={arriba[1]} />
        </linearGradient>
        <linearGradient id={`${id}-l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={izq[0]} />
          <stop offset="1" stopColor={izq[1]} />
        </linearGradient>
        <linearGradient id={`${id}-r`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={der[0]} />
          <stop offset="1" stopColor={der[1]} />
        </linearGradient>
      </defs>
      <polygon points={left} fill={`url(#${id}-l)`} />
      <polygon points={right} fill={`url(#${id}-r)`} />
      <polygon points={top} fill={`url(#${id}-t)`} />
    </g>
  )
}

function Esfera({ x, y, r, color, id }) {
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.35" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity="0.85" />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y + r + 6} rx={r * 0.9} ry={r * 0.28} fill="#1E1B4B" opacity="0.12" />
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </g>
  )
}

const VIOLETA = [['#C4B5FD', '#A78BFA'], ['#7C6BF2', '#5B4BEA'], ['#4C3BD6', '#3B2DB0']]
const ROSA = [['#FBCFE8', '#F9A8D4'], ['#F472B6', '#EC4899'], ['#DB2777', '#BE185D']]
const LILA = [['#EDE9FE', '#DDD6FE'], ['#C4B5FD', '#A78BFA'], ['#A78BFA', '#8B5CF6']]
const AMBAR = [['#FDE68A', '#FCD34D'], ['#FBBF24', '#F59E0B'], ['#F59E0B', '#D97706']]
const CIELO = [['#E0F2FE', '#BAE6FD'], ['#7DD3FC', '#38BDF8'], ['#38BDF8', '#0EA5E9']]

export function Ilustracion3D({ className, style, variante = 'completa' }) {
  if (variante === 'mini') {
    return (
      <svg viewBox="0 0 160 140" className={className} style={style} aria-hidden focusable="false">
        <Cubo id="m1" x={80} y={70} s={46} h={34} colores={VIOLETA} />
        <Cubo id="m2" x={62} y={42} s={22} h={18} colores={ROSA} />
        <Esfera id="m3" x={112} y={44} r={11} color="#F59E0B" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 340 280" className={className} style={style} aria-hidden focusable="false">
      <ellipse cx="170" cy="236" rx="140" ry="26" fill="#1E1B4B" opacity="0.08" />
      <Cubo id="c1" x={170} y={150} s={110} h={46} colores={VIOLETA} />
      <Cubo id="c2" x={128} y={112} s={44} h={40} colores={ROSA} />
      <Cubo id="c3" x={204} y={118} s={40} h={58} colores={LILA} />
      <Cubo id="c4" x={170} y={82} s={26} h={22} colores={AMBAR} />
      <Cubo id="c5" x={64} y={70} s={18} h={14} colores={CIELO} />
      <Cubo id="c6" x={286} y={58} s={22} h={18} colores={ROSA} />
      <Esfera id="e1" x={250} y={150} r={15} color="#F97316" />
      <Esfera id="e2" x={100} y={164} r={10} color="#FFFFFF" />
      <Esfera id="e3" x={226} y={44} r={8} color="#A78BFA" />
    </svg>
  )
}

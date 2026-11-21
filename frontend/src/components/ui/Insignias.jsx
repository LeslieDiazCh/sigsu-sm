import { AlarmClock, TriangleAlert } from 'lucide-react'
import { ESTADOS } from '../../utils/dominio'
import { restante } from '../../utils/fechas'

/** Estado con color + icono + texto: el significado nunca depende solo del color. */
export function InsigniaEstado({ estado }) {
  const meta = ESTADOS[estado]
  if (!meta) return null
  const Icono = meta.icono
  return (
    <span className={`insignia insignia--${estado.toLowerCase()}`}>
      <Icono aria-hidden />
      {meta.nombre}
    </span>
  )
}

export function InsigniaPrioridad({ prioridad, corta = false }) {
  if (!prioridad) return null
  return (
    <span className="insignia insignia--prioridad">
      <span className="insignia__punto" style={{ background: prioridad.color }} aria-hidden />
      {corta ? prioridad.nombre : `Prioridad ${prioridad.nombre.toLowerCase()}`}
    </span>
  )
}

/** "Vencida" y "Por vencer" siempre con la palabra, no solo con color. */
export function InsigniaPlazo({ vencida, porVencer, fechaLimite, mostrarTiempo = false }) {
  if (vencida) {
    return (
      <span className="insignia insignia--vencida" title={mostrarTiempo ? undefined : restante(fechaLimite)}>
        <TriangleAlert aria-hidden />
        {mostrarTiempo ? restante(fechaLimite) : 'Vencida'}
      </span>
    )
  }
  if (porVencer) {
    return (
      <span className="insignia insignia--por-vencer" title={mostrarTiempo ? undefined : restante(fechaLimite)}>
        <AlarmClock aria-hidden />
        {mostrarTiempo ? restante(fechaLimite) : 'Por vencer'}
      </span>
    )
  }
  return null
}

import { ArrowLeftRight, Flag, Undo2 } from 'lucide-react'
import { ACCIONES, ESTADOS, ORDEN_ESTADOS } from '../../utils/dominio'
import { fechaHora } from '../../utils/fechas'
import { Avatar } from './Avatar'
import './linea-tiempo.css'

const SIN_CAMBIO = { REASIGNAR: ArrowLeftRight, CAMBIAR_PRIORIDAD: Flag }
const RETROCESO = { DEVOLVER: Undo2, RECHAZAR: Undo2 }

/**
 * Línea de tiempo vertical (ref. "itinerary"): cada estado con su color, icono y texto.
 * Muestra lo ocurrido y, en gris punteado, los pasos que faltan: el solicitante sabe cuánto falta.
 */
export function LineaTiempo({ historial, estadoActual, cerradaSinSolucion = false }) {
  const eventos = historial.map((h, i) => ({ ...h, clave: `h-${i}`, esActual: false }))
  for (let i = eventos.length - 1; i >= 0; i--) {
    if (!SIN_CAMBIO[eventos[i].accion]) {
      eventos[i].esActual = estadoActual !== 'CERRADA'
      break
    }
  }

  const indiceActual = ORDEN_ESTADOS.indexOf(estadoActual)
  const futuros =
    estadoActual === 'CERRADA' || cerradaSinSolucion
      ? []
      : ORDEN_ESTADOS.slice(indiceActual + 1).map((estado) => ({ estado, clave: `f-${estado}` }))

  return (
    <ol className="linea-tiempo">
      {eventos.map((ev) => {
        const sinCambio = SIN_CAMBIO[ev.accion]
        const retroceso = RETROCESO[ev.accion]
        const meta = ESTADOS[ev.estadoNuevo]
        const Icono = sinCambio || retroceso || meta.icono
        const clase = sinCambio ? 'nota' : ev.estadoNuevo.toLowerCase()
        return (
          <li
            key={ev.clave}
            className={`lt__item lt__item--${clase} ${ev.esActual ? 'lt__item--actual' : ''} ${sinCambio ? 'lt__item--menor' : ''}`}
            aria-current={ev.esActual ? 'step' : undefined}
          >
            <span className="lt__nodo" aria-hidden>
              <Icono size={sinCambio ? 13 : 15} />
            </span>
            <div className="lt__cuerpo">
              <p className="lt__titulo">
                <span>{sinCambio ? ACCIONES[ev.accion] : meta.nombre}</span>
                {ev.esActual && <span className="solo-lector">(estado actual)</span>}
                <time className="lt__fecha">{fechaHora(ev.fecha)}</time>
              </p>
              <p className="lt__actor">
                {ev.usuario ? (
                  <>
                    <Avatar avatar={ev.usuario.avatar} nombre={ev.usuario.nombreCompleto} tamano={20} />
                    <span>
                      <strong>{ev.usuario.nombreCompleto}</strong> · {ACCIONES[ev.accion] || ev.accion}
                    </span>
                  </>
                ) : (
                  <span>Sistema · {ACCIONES[ev.accion] || ev.accion}</span>
                )}
              </p>
              {ev.motivo && <p className="lt__motivo">{ev.motivo}</p>}
            </div>
          </li>
        )
      })}
      {futuros.map((f) => {
        const meta = ESTADOS[f.estado]
        return (
          <li key={f.clave} className="lt__item lt__item--futuro">
            <span className="lt__nodo" aria-hidden>
              <meta.icono size={14} />
            </span>
            <div className="lt__cuerpo">
              <p className="lt__titulo">
                <span>{meta.nombre}</span>
                <span className="solo-lector">(pendiente)</span>
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

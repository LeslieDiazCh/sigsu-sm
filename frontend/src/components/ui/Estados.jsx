import { CircleAlert, CircleCheck, Info, RotateCw, TriangleAlert } from 'lucide-react'
import { Boton } from './Boton'

const ICONOS = { error: CircleAlert, exito: CircleCheck, info: Info, aviso: TriangleAlert }

/** Mensaje de estado. role="alert" para errores, role="status" para el resto (tecnologías de asistencia). */
export function Alerta({ tipo = 'info', titulo, children, accion }) {
  const Icono = ICONOS[tipo]
  return (
    <div className={`alerta alerta--${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      <Icono size={18} aria-hidden />
      <div style={{ flex: 1 }}>
        {titulo && <p className="alerta__titulo">{titulo}</p>}
        <div>{children}</div>
      </div>
      {accion}
    </div>
  )
}

/** Estado vacío: explica y sugiere la siguiente acción. */
export function Vacio({ icono: Icono = Info, titulo, texto, accion, ilustracion }) {
  return (
    <div className="vacio">
      {ilustracion || (
        <span className="vacio__icono">
          <Icono size={28} aria-hidden />
        </span>
      )}
      <p className="vacio__titulo">{titulo}</p>
      {texto && <p className="vacio__texto">{texto}</p>}
      {accion && <div style={{ marginTop: 8 }}>{accion}</div>}
    </div>
  )
}

/** Error con opción de reintentar (ayudar a recuperarse). */
export function ErrorCarga({ error, alReintentar }) {
  return (
    <Alerta
      tipo="error"
      titulo={error?.esDeRed ? 'Sin conexión con el servidor' : 'No pudimos cargar la información'}
      accion={
        alReintentar && (
          <Boton variante="secundario" tamano="s" icono={RotateCw} onClick={alReintentar}>
            Reintentar
          </Boton>
        )
      }
    >
      {error?.message}
    </Alerta>
  )
}

export function Esqueleto({ alto = 16, ancho = '100%', radio }) {
  return <span className="esqueleto" style={{ display: 'block', height: alto, width: ancho, borderRadius: radio }} aria-hidden />
}

export function EsqueletoLista({ filas = 4 }) {
  return (
    <div className="pila" aria-busy="true" aria-label="Cargando">
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="fila" style={{ flexWrap: 'nowrap' }}>
          <Esqueleto alto={40} ancho={40} radio={20} />
          <div className="pila" style={{ flex: 1, gap: 8 }}>
            <Esqueleto alto={14} ancho="40%" />
            <Esqueleto alto={12} ancho="70%" />
          </div>
        </div>
      ))}
    </div>
  )
}

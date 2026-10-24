import { Bell, CheckCheck } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { notificacionesApi } from '../../api/servicios'
import { hace } from '../../utils/fechas'

const INTERVALO_MS = 45000

/** C-05: campana con contador y panel; las no leídas primero. Cada una lleva al detalle de su solicitud. */
export function PanelNotificaciones() {
  const [abierto, setAbierto] = useState(false)
  const [bandeja, setBandeja] = useState({ noLeidas: 0, items: [] })
  const contenedor = useRef(null)
  const navegar = useNavigate()

  const cargar = useCallback(() => {
    notificacionesApi
      .listar()
      .then(setBandeja)
      .catch(() => {})
  }, [])

  useEffect(() => {
    cargar()
    const id = setInterval(cargar, INTERVALO_MS)
    return () => clearInterval(id)
  }, [cargar])

  // Cerrar al hacer clic fuera o con Escape.
  useEffect(() => {
    if (!abierto) return
    const alClic = (e) => !contenedor.current?.contains(e.target) && setAbierto(false)
    const alTecla = (e) => e.key === 'Escape' && setAbierto(false)
    document.addEventListener('mousedown', alClic)
    document.addEventListener('keydown', alTecla)
    return () => {
      document.removeEventListener('mousedown', alClic)
      document.removeEventListener('keydown', alTecla)
    }
  }, [abierto])

  const abrir = (n) => {
    setAbierto(false)
    if (!n.leida) {
      notificacionesApi.marcar(n.id).then(cargar).catch(() => {})
    }
    if (n.enlace) navegar(n.enlace)
  }

  const leerTodas = () => notificacionesApi.marcarTodas().then(cargar).catch(() => {})

  return (
    <div className="notificaciones" ref={contenedor}>
      <button
        type="button"
        className="boton-icono"
        onClick={() => {
          setAbierto((a) => !a)
          cargar()
        }}
        aria-expanded={abierto}
        aria-label={bandeja.noLeidas > 0 ? `Notificaciones, ${bandeja.noLeidas} sin leer` : 'Notificaciones'}
      >
        <Bell size={20} />
        {bandeja.noLeidas > 0 && <span className="boton-icono__punto">{bandeja.noLeidas > 9 ? '9+' : bandeja.noLeidas}</span>}
      </button>

      {abierto && (
        <div className="panel-notificaciones" role="dialog" aria-label="Notificaciones">
          <div className="panel-notificaciones__cabecera">
            <strong>Notificaciones</strong>
            {bandeja.noLeidas > 0 && (
              <button type="button" className="btn btn--fantasma btn--s" onClick={leerTodas}>
                <CheckCheck size={16} aria-hidden /> Marcar todas como leídas
              </button>
            )}
          </div>
          {bandeja.items.length === 0 ? (
            <p className="texto-suave" style={{ padding: 24, textAlign: 'center' }}>
              No tienes notificaciones nuevas.
            </p>
          ) : (
            <ul className="panel-notificaciones__lista">
              {bandeja.items.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    className={`notificacion ${n.leida ? 'notificacion--leida' : 'notificacion--nueva'}`}
                    onClick={() => abrir(n)}
                  >
                    <span className="notificacion__punto" aria-hidden />
                    <span>
                      <span className="notificacion__titulo">
                        {!n.leida && <span className="solo-lector">Nueva: </span>}
                        {n.titulo}
                      </span>
                      <span className="notificacion__texto" style={{ display: 'block' }}>
                        {n.mensaje}
                      </span>
                      <span className="notificacion__texto">{hace(n.fecha)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

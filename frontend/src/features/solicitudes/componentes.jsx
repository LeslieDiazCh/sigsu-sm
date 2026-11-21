import { MapPin, MessageSquare, Paperclip } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Persona } from '../../components/ui/Avatar'
import { IconoCategoria, tonoDeArea } from '../../components/ui/IconoCategoria'
import { InsigniaEstado, InsigniaPlazo, InsigniaPrioridad } from '../../components/ui/Insignias'
import { fecha, hace } from '../../utils/fechas'

export function ChipCategoria({ categoria, areaId, tamano = 18 }) {
  return (
    <span className={`chip-categoria chip-categoria--${tonoDeArea(areaId ?? categoria?.id)}`} aria-hidden>
      <IconoCategoria icono={categoria?.icono} tamano={tamano} />
    </span>
  )
}

function ContadoresMini({ s }) {
  return (
    <span className="contadores-mini">
      <span title={`${s.evidencias} evidencias`}>
        <Paperclip size={14} aria-hidden /> <span className="contadores-mini__pildora">{s.evidencias}</span>
        <span className="solo-lector">evidencias</span>
      </span>
      <span title={`${s.comentarios} comentarios`}>
        <MessageSquare size={14} aria-hidden /> <span className="contadores-mini__pildora">{s.comentarios}</span>
        <span className="solo-lector">comentarios</span>
      </span>
    </span>
  )
}

/** Tarjeta de solicitud (estilo columnas de Jiron). Se usa en el inicio y como fila en celular. */
export function TarjetaSolicitud({ s, destacada = false, mostrarSolicitante = false }) {
  return (
    <Link to={`/solicitudes/${s.codigo}`} className={`tarjeta-sol ${destacada ? 'tarjeta-sol--destacada' : ''}`}>
      <div className="tarjeta-sol__cabecera">
        <ChipCategoria categoria={s.categoria} />
        <div className="tarjeta-sol__titulo">
          <span className="tarjeta-sol__codigo">{s.codigo}</span>
          <span className="tarjeta-sol__categoria">{s.categoria.nombre}</span>
        </div>
        <InsigniaEstado estado={s.estado} />
      </div>
      <span className="tarjeta-sol__ubicacion">
        <MapPin size={14} aria-hidden /> {s.ubicacion}
      </span>
      <div className="fila" style={{ gap: 8 }}>
        <InsigniaPrioridad prioridad={s.prioridad} />
        <InsigniaPlazo vencida={s.vencida} porVencer={s.porVencer} fechaLimite={s.fechaLimite} />
      </div>
      {mostrarSolicitante && <Persona usuario={s.solicitante} tamano={26} />}
      <div className="tarjeta-sol__pie">
        <span>Actualizada {hace(s.actualizadoEn)}</span>
        <ContadoresMini s={s} />
      </div>
    </Link>
  )
}

/**
 * Lista de solicitudes: tabla en escritorio y tarjetas en celular (el contenido se reorganiza).
 * columnas: 'solicitante' | 'responsable' | 'prioridad' | 'limite' | 'registro' | 'actualizada'
 */
export function TablaSolicitudes({ solicitudes, columnas = ['responsable', 'registro', 'actualizada'], accion }) {
  const navegar = useNavigate()
  const tiene = (c) => columnas.includes(c)
  return (
    <>
      <div className="tabla-contenedor solo-escritorio">
        <table className="tabla">
          <thead>
            <tr>
              <th scope="col">Código</th>
              <th scope="col">Categoría</th>
              <th scope="col">Ubicación</th>
              <th scope="col">Estado</th>
              {tiene('prioridad') && <th scope="col">Prioridad</th>}
              {tiene('solicitante') && <th scope="col">Solicitante</th>}
              {tiene('responsable') && <th scope="col">Responsable</th>}
              {tiene('limite') && <th scope="col">Fecha límite</th>}
              {tiene('registro') && <th scope="col" className="col-secundaria">Registro</th>}
              {tiene('actualizada') && <th scope="col" className="col-secundaria">Actualizada</th>}
              {accion && <th scope="col" className="col-accion"><span className="solo-lector">Acciones</span></th>}
            </tr>
          </thead>
          <tbody>
            {solicitudes.map((s) => (
              <tr key={s.codigo} className="fila-enlace" onClick={() => navegar(`/solicitudes/${s.codigo}`)}>
                <td>
                  <Link to={`/solicitudes/${s.codigo}`} className="tabla__codigo" onClick={(e) => e.stopPropagation()}>
                    {s.codigo}
                  </Link>
                </td>
                <td>
                  <span className="fila" style={{ flexWrap: 'nowrap', gap: 10 }}>
                    <ChipCategoria categoria={s.categoria} tamano={16} />
                    <strong>{s.categoria.nombre}</strong>
                  </span>
                </td>
                <td style={{ minWidth: 150, maxWidth: 240 }}>
                  <span style={{ display: 'block', fontWeight: 600 }}>{s.ubicacion.split(' · ')[0]}</span>
                  <span className="texto-suave" style={{ fontSize: 'var(--texto-xs)' }}>
                    {s.ubicacion.split(' · ')[1]}
                  </span>
                </td>
                <td>
                  <div className="pila" style={{ gap: 6, alignItems: 'flex-start' }}>
                    <InsigniaEstado estado={s.estado} />
                    <InsigniaPlazo vencida={s.vencida} porVencer={s.porVencer} fechaLimite={s.fechaLimite} />
                  </div>
                </td>
                {tiene('prioridad') && (
                  <td>
                    <InsigniaPrioridad prioridad={s.prioridad} corta />
                  </td>
                )}
                {tiene('solicitante') && (
                  <td>
                    <Persona usuario={s.solicitante} tamano={30} />
                  </td>
                )}
                {tiene('responsable') && (
                  <td>
                    <Persona usuario={s.tecnico} tamano={30} />
                  </td>
                )}
                {tiene('limite') && <td className="mono">{fecha(s.fechaLimite)}</td>}
                {tiene('registro') && <td className="mono col-secundaria">{fecha(s.fechaRegistro)}</td>}
                {tiene('actualizada') && <td className="texto-suave col-secundaria">{hace(s.actualizadoEn)}</td>}
                {accion && <td className="col-accion" onClick={(e) => e.stopPropagation()}>{accion(s)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="lista-tarjetas">
        {solicitudes.map((s) => (
          <div key={s.codigo} className="pila" style={{ gap: 8 }}>
            <TarjetaSolicitud s={s} mostrarSolicitante={tiene('solicitante')} />
            {accion && accion(s)}
          </div>
        ))}
      </div>
    </>
  )
}

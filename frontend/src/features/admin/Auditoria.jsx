import { ScrollText } from 'lucide-react'
import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { adminApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { Persona } from '../../components/ui/Avatar'
import { ErrorCarga, EsqueletoLista, Vacio } from '../../components/ui/Estados'
import { Paginacion } from '../../components/ui/Navegacion'
import { useCarga } from '../../hooks/useCarga'
import { fechaHora } from '../../utils/fechas'

const ALERTAS = ['LOGIN_FALLIDO', 'CUENTA_BLOQUEADA', 'USUARIO_DESACTIVADO', 'CONTRASENA_TEMPORAL']

function accionLegible(a) {
  return a.charAt(0) + a.slice(1).toLowerCase().replaceAll('_', ' ')
}

/** A-09 Auditoría: quién hizo qué y cuándo; base para la seguridad (Fase III) y la observabilidad (Fase IV). */
export function Auditoria() {
  const [params, setParams] = useSearchParams()
  const filtros = {
    accion: params.get('accion') || '',
    desde: params.get('desde') || '',
    hasta: params.get('hasta') || '',
    pagina: Number(params.get('pagina') || 0),
  }
  const acciones = useCarga(() => adminApi.accionesAuditoria(), [])
  const lista = useCarga((signal) => adminApi.auditoria(filtros, signal), [params.toString()])

  useEffect(() => {
    document.title = 'Auditoría · SIGSU-SM'
  }, [])

  const actualizar = (cambios) => {
    const n = new URLSearchParams(params)
    Object.entries(cambios).forEach(([k, v]) => (v === '' ? n.delete(k) : n.set(k, v)))
    if (!('pagina' in cambios)) n.delete('pagina')
    setParams(n, { replace: true })
  }

  return (
    <div className="pila pila--l">
      <Encabezado titulo="Auditoría" />
      <div className="tarjeta pila">
        <div className="barra-filtros">
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="a-accion">
              Acción
            </label>
            <select id="a-accion" className="entrada" value={filtros.accion} onChange={(e) => actualizar({ accion: e.target.value })}>
              <option value="">Todas</option>
              {(acciones.datos || []).map((a) => (
                <option key={a} value={a}>
                  {accionLegible(a)}
                </option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="a-desde">
              Desde
            </label>
            <input id="a-desde" type="date" className="entrada" value={filtros.desde} onChange={(e) => actualizar({ desde: e.target.value })} />
          </div>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="a-hasta">
              Hasta
            </label>
            <input id="a-hasta" type="date" className="entrada" value={filtros.hasta} onChange={(e) => actualizar({ hasta: e.target.value })} />
          </div>
        </div>

        {lista.error ? (
          <ErrorCarga error={lista.error} alReintentar={lista.recargar} />
        ) : !lista.datos ? (
          <EsqueletoLista />
        ) : lista.datos.total === 0 ? (
          <Vacio icono={ScrollText} titulo="No hay registros con estos filtros" />
        ) : (
          <>
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead>
                  <tr>
                    <th scope="col">Fecha</th>
                    <th scope="col">Usuario</th>
                    <th scope="col">Acción</th>
                    <th scope="col">Detalle</th>
                    <th scope="col">IP</th>
                  </tr>
                </thead>
                <tbody>
                  {lista.datos.contenido.map((r) => (
                    <tr key={r.id}>
                      <td className="mono texto-s" style={{ whiteSpace: 'nowrap' }}>
                        {fechaHora(r.fecha)}
                      </td>
                      <td>{r.usuario ? <Persona usuario={r.usuario} tamano={28} /> : <span className="texto-suave">Desconocido</span>}</td>
                      <td>
                        <span className={`insignia ${ALERTAS.includes(r.accion) ? 'insignia--vencida' : 'insignia--neutra'}`}>{accionLegible(r.accion)}</span>
                      </td>
                      <td className="texto-s" style={{ maxWidth: 420 }}>
                        {r.detalle || '—'}
                        {r.entidad && (
                          <span className="texto-suave" style={{ display: 'block', fontSize: 'var(--texto-xs)' }}>
                            {r.entidad} {r.entidadId}
                          </span>
                        )}
                      </td>
                      <td className="mono texto-s texto-suave">{r.ip || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Paginacion pagina={lista.datos.pagina} totalPaginas={lista.datos.totalPaginas} total={lista.datos.total} alCambiar={(p) => actualizar({ pagina: String(p) })} />
          </>
        )}
      </div>
    </div>
  )
}

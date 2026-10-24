import { Users } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { solicitudesApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { useSesion } from '../../app/sesion'
import { Persona } from '../../components/ui/Avatar'
import { ErrorCarga, EsqueletoLista, Vacio } from '../../components/ui/Estados'
import { useCarga } from '../../hooks/useCarga'

/** U-06 Equipo: carga de cada técnico de mis áreas, para decidir antes de asignar o reasignar. */
export function Equipo() {
  const { usuario } = useSesion()
  const { datos, error, cargando, recargar } = useCarga(
    () => Promise.all(usuario.areas.map((a) => solicitudesApi.tecnicos(a.id).then((tecnicos) => ({ area: a, tecnicos })))),
    [usuario.id],
  )

  useEffect(() => {
    document.title = 'Equipo · SIGSU-SM'
  }, [])

  return (
    <div className="pila pila--l">
      <Encabezado titulo="Equipo" />
      {error ? (
        <ErrorCarga error={error} alReintentar={recargar} />
      ) : cargando && !datos ? (
        <EsqueletoLista />
      ) : (
        datos.map(({ area, tecnicos }) => (
          <section key={area.id} className="tarjeta">
            <h2 className="tarjeta__titulo" style={{ marginBottom: 12 }}>
              {area.nombre}
            </h2>
            {tecnicos.length === 0 ? (
              <Vacio icono={Users} titulo="Sin técnicos activos en esta área" />
            ) : (
              <div className="tabla-contenedor">
                <table className="tabla">
                  <thead>
                    <tr>
                      <th scope="col">Técnico</th>
                      <th scope="col">En curso</th>
                      <th scope="col">Vencidas</th>
                      <th scope="col">
                        <span className="solo-lector">Acciones</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {tecnicos.map((t) => (
                      <tr key={t.id}>
                        <td>
                          <Persona usuario={t} />
                        </td>
                        <td className="mono">{t.pendientes}</td>
                        <td>{t.vencidas > 0 ? <span className="insignia insignia--vencida">{t.vencidas} vencida(s)</span> : <span className="mono">0</span>}</td>
                        <td>
                          <Link to={`/seguimiento?tecnico=${t.id}`} className="btn btn--secundario btn--s">
                            Ver solicitudes
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))
      )}
    </div>
  )
}

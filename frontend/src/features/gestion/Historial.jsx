import { History, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { solicitudesApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { ErrorCarga, EsqueletoLista, Vacio } from '../../components/ui/Estados'
import { InsigniaEstado } from '../../components/ui/Insignias'
import { Paginacion } from '../../components/ui/Navegacion'
import { useCarga } from '../../hooks/useCarga'
import { aFecha, fecha } from '../../utils/fechas'

function horas(s) {
  if (!s.fechaResolucion) return '—'
  const h = (aFecha(s.fechaResolucion) - aFecha(s.fechaRegistro)) / 3600000
  return h < 24 ? `${h.toFixed(1)} h` : `${(h / 24).toFixed(1)} días`
}

/** T-03 Historial de atenciones: el técnico ve su propio desempeño. */
export function Historial() {
  const [pagina, setPagina] = useState(0)
  const { datos, error, cargando, recargar } = useCarga(
    (signal) => solicitudesApi.listar({ estado: ['RESUELTA', 'CERRADA'], orden: 'recientes', pagina, tamano: 15 }, signal),
    [pagina],
  )

  useEffect(() => {
    document.title = 'Historial de atenciones · SIGSU-SM'
  }, [])

  return (
    <div className="pila pila--l">
      <Encabezado titulo="Historial de atenciones" />
      <div className="tarjeta">
        {error ? (
          <ErrorCarga error={error} alReintentar={recargar} />
        ) : cargando && !datos ? (
          <EsqueletoLista />
        ) : datos.total === 0 ? (
          <Vacio icono={History} titulo="Aún no tienes atenciones resueltas" />
        ) : (
          <>
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead>
                  <tr>
                    <th scope="col">Código</th>
                    <th scope="col">Categoría</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Solución</th>
                    <th scope="col">Tiempo de atención</th>
                    <th scope="col">Calificación</th>
                  </tr>
                </thead>
                <tbody>
                  {datos.contenido.map((s) => (
                    <tr key={s.codigo}>
                      <td>
                        <Link to={`/solicitudes/${s.codigo}`} className="tabla__codigo">
                          {s.codigo}
                        </Link>
                      </td>
                      <td>{s.categoria.nombre}</td>
                      <td>
                        <InsigniaEstado estado={s.estado} />
                      </td>
                      <td className="mono">{fecha(s.fechaResolucion)}</td>
                      <td className="mono">{horas(s)}</td>
                      <td>
                        {s.calificacion ? (
                          <span className="fila" style={{ gap: 4 }} aria-label={`${s.calificacion} de 5`}>
                            <Star size={15} color="#F59E0B" fill="#F59E0B" aria-hidden /> {s.calificacion}/5
                          </span>
                        ) : (
                          <span className="texto-suave">Sin calificar</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Paginacion pagina={datos.pagina} totalPaginas={datos.totalPaginas} total={datos.total} alCambiar={setPagina} />
          </>
        )}
      </div>
    </div>
  )
}

import { ClipboardCheck, PartyPopper } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { solicitudesApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { ErrorCarga, EsqueletoLista, Vacio } from '../../components/ui/Estados'
import { useCarga } from '../../hooks/useCarga'
import { hace } from '../../utils/fechas'
import { TablaSolicitudes } from '../solicitudes/componentes'

/** U-02 Por evaluar: Registradas y En evaluación de mis áreas, de la más antigua a la más nueva. */
export function PorEvaluar() {
  const { datos, error, cargando, recargar } = useCarga(
    (signal) => solicitudesApi.listar({ estado: ['REGISTRADA', 'EN_EVALUACION'], orden: 'antiguas', tamano: 50 }, signal),
    [],
  )

  useEffect(() => {
    document.title = 'Por evaluar · SIGSU-SM'
  }, [])

  return (
    <div className="pila pila--l">
      <Encabezado titulo="Por evaluar" />
      <div className="tarjeta">
        {error ? (
          <ErrorCarga error={error} alReintentar={recargar} />
        ) : cargando && !datos ? (
          <EsqueletoLista />
        ) : datos.total === 0 ? (
          <Vacio icono={PartyPopper} titulo="¡Todo al día!" />
        ) : (
          <>
            <p className="texto-suave texto-s" style={{ marginBottom: 12 }}>
              {datos.total} solicitud(es). La más antigua se registró {hace(datos.contenido[0].fechaRegistro)}.
            </p>
            <TablaSolicitudes
              solicitudes={datos.contenido}
              columnas={['solicitante', 'prioridad', 'registro']}
              accion={(s) => (
                <Link to={`/solicitudes/${s.codigo}/evaluar`} className="btn btn--primario btn--s">
                  <ClipboardCheck size={16} aria-hidden /> Evaluar
                </Link>
              )}
            />
          </>
        )}
      </div>
    </div>
  )
}

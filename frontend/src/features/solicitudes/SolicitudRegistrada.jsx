import { Check, Copy, Eye, House } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { solicitudesApi } from '../../api/servicios'
import { Alerta, ErrorCarga, EsqueletoLista } from '../../components/ui/Estados'
import { Ilustracion3D } from '../../components/ui/Ilustracion3D'
import { InsigniaEstado } from '../../components/ui/Insignias'
import { useCarga } from '../../hooks/useCarga'

/** S-03 Solicitud registrada: código grande, estado y qué sigue. */
export function SolicitudRegistrada() {
  const { codigo } = useParams()
  const { state } = useLocation()
  const { datos: s, error, cargando, recargar } = useCarga(() => solicitudesApi.detalle(codigo), [codigo])
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    document.title = 'Solicitud registrada · SIGSU-SM'
  }, [])

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(codigo)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2500)
    } catch {
      setCopiado(false)
    }
  }

  if (error) return <ErrorCarga error={error} alReintentar={recargar} />
  if (cargando || !s) return <EsqueletoLista />

  return (
    <div className="tarjeta confirmacion pila" role="status">
      <Ilustracion3D variante="mini" style={{ width: 150, margin: '0 auto' }} />
      <h1>¡Registramos tu solicitud!</h1>
      <div>
        <span className="confirmacion__codigo mono">
          {s.codigo}
          <button type="button" className="btn btn--fantasma btn--icono" onClick={copiar} aria-label="Copiar código">
            {copiado ? <Check size={20} /> : <Copy size={20} />}
          </button>
        </span>
        <span className="solo-lector" aria-live="polite">
          {copiado ? 'Código copiado' : ''}
        </span>
      </div>
      <div className="fila" style={{ justifyContent: 'center' }}>
        <InsigniaEstado estado={s.estado} />
      </div>
      {state?.fallidas > 0 && (
        <Alerta tipo="aviso">
          {state.fallidas} evidencia(s) no se pudieron adjuntar. Puedes agregarlas desde el detalle de la solicitud.
        </Alerta>
      )}
      <div className="fila" style={{ justifyContent: 'center', marginTop: 8 }}>
        <Link to={`/solicitudes/${s.codigo}`} className="btn btn--primario">
          <Eye size={18} aria-hidden /> Ver solicitud
        </Link>
        <Link to="/inicio" className="btn btn--secundario">
          <House size={18} aria-hidden /> Volver al inicio
        </Link>
      </div>
    </div>
  )
}

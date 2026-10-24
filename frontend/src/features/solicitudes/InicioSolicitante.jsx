import { CircleCheckBig, ClipboardList, Hourglass, Plus } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { solicitudesApi } from '../../api/servicios'
import { useSesion } from '../../app/sesion'
import { ErrorCarga, Esqueleto, Vacio } from '../../components/ui/Estados'
import { Ilustracion3D } from '../../components/ui/Ilustracion3D'
import { useCarga } from '../../hooks/useCarga'
import { saludo } from '../../utils/fechas'
import { TarjetaSolicitud } from './componentes'

/** S-01 Inicio del solicitante: estado de sus solicitudes de un vistazo y acceso directo a registrar. */
export function InicioSolicitante() {
  const { usuario } = useSesion()
  const resumen = useCarga(() => solicitudesApi.resumen(), [])
  const porConfirmar = useCarga((signal) => solicitudesApi.listar({ estado: ['RESUELTA'], orden: 'recientes', tamano: 6 }, signal), [])
  const recientes = useCarga((signal) => solicitudesApi.listar({ orden: 'recientes', tamano: 6 }, signal), [])

  useEffect(() => {
    document.title = 'Inicio · SIGSU-SM'
  }, [])
  const r = resumen.datos
  const recientesSinConfirmar = (recientes.datos?.contenido || []).filter((s) => s.estado !== 'RESUELTA').slice(0, 5)

  return (
    <div className="pila pila--l">
      <section className="banner">
        <div>
          <h1>
            {saludo()}, {usuario.nombres.split(' ')[0]}
          </h1>
          <div className="banner__acciones">
            <Link to="/solicitudes/nueva" className="btn btn--blanco btn--l">
              <Plus size={18} aria-hidden /> Registrar solicitud
            </Link>
            <Link to="/solicitudes" className="btn btn--vidrio btn--l">
              Ver mis solicitudes
            </Link>
          </div>
        </div>
        <Ilustracion3D className="banner__ilustracion" />
      </section>


      <section aria-label="Resumen" className="contadores">
        <Link to="/solicitudes?grupo=abiertas" className="contador contador--color contador--violeta">
          <span className="contador__etiqueta">
            <span className="contador__icono"><ClipboardList size={18} aria-hidden /></span> Abiertas
          </span>
          <span className="contador__valor">{r ? r.abiertas : <Esqueleto alto={36} ancho={60} />}</span>
        </Link>
        <Link to="/solicitudes?grupo=por-confirmar" className="contador contador--color contador--ambar">
          <span className="contador__etiqueta">
            <span className="contador__icono"><Hourglass size={18} aria-hidden /></span> Esperan tu confirmación
          </span>
          <span className="contador__valor">{r ? r.porConfirmar : <Esqueleto alto={36} ancho={60} />}</span>
        </Link>
        <Link to="/solicitudes?grupo=cerradas" className="contador contador--color contador--menta">
          <span className="contador__etiqueta">
            <span className="contador__icono"><CircleCheckBig size={18} aria-hidden /></span> Cerradas este mes
          </span>
          <span className="contador__valor">{r ? r.cerradasMes : <Esqueleto alto={36} ancho={60} />}</span>
        </Link>
      </section>

      {porConfirmar.datos?.contenido.length > 0 && (
        <section className="pila">
          <div className="fila fila--entre">
            <h2>Esperan tu confirmación</h2>
            <span className="texto-suave texto-s">Si no respondes en 3 días hábiles se cerrarán solas.</span>
          </div>
          <div className="rejilla-tarjetas">
            {porConfirmar.datos.contenido.map((s) => (
              <TarjetaSolicitud key={s.codigo} s={s} destacada />
            ))}
          </div>
        </section>
      )}

      <section className="tarjeta">
        <div className="tarjeta__cabecera">
          <h2 className="tarjeta__titulo">Actividad reciente</h2>
          <Link to="/solicitudes">Ver todas</Link>
        </div>
        {recientes.error ? (
          <ErrorCarga error={recientes.error} alReintentar={recientes.recargar} />
        ) : recientes.cargando && !recientes.datos ? (
          <div className="rejilla-tarjetas">
            {[1, 2, 3].map((i) => (
              <Esqueleto key={i} alto={170} radio={20} />
            ))}
          </div>
        ) : recientes.datos.total === 0 ? (
          <Vacio
            ilustracion={<Ilustracion3D variante="mini" style={{ width: 140 }} />}
            titulo="Aún no registras solicitudes"
            accion={
              <Link to="/solicitudes/nueva" className="btn btn--primario">
                <Plus size={18} aria-hidden /> Registrar solicitud
              </Link>
            }
          />
        ) : recientesSinConfirmar.length === 0 ? (
          null
        ) : (
          <div className="rejilla-tarjetas">
            {recientesSinConfirmar.map((s) => (
              <TarjetaSolicitud key={s.codigo} s={s} />
            ))}
          </div>
        )}
      </section>
      {resumen.error && <ErrorCarga error={resumen.error} alReintentar={resumen.recargar} />}
    </div>
  )
}

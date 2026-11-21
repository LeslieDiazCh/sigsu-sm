import { AlarmClock, Inbox, Play, TriangleAlert, Wrench } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { solicitudesApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { Boton } from '../../components/ui/Boton'
import { ErrorCarga, EsqueletoLista, Vacio } from '../../components/ui/Estados'
import { InsigniaEstado, InsigniaPlazo, InsigniaPrioridad } from '../../components/ui/Insignias'
import { Segmentado } from '../../components/ui/Navegacion'
import { useToast } from '../../components/ui/Toast'
import { useCarga } from '../../hooks/useCarga'
import { useCatalogos } from '../../hooks/useCatalogos'
import { aFecha, restante } from '../../utils/fechas'
import { ChipCategoria } from '../solicitudes/componentes'

function venceHoy(s) {
  const f = aFecha(s.fechaLimite)
  const hoy = new Date()
  return !s.vencida && f.toDateString() === hoy.toDateString()
}

function FilaBandeja({ s, alIniciar, iniciando }) {
  return (
    <div className={`fila-bandeja ${s.vencida ? 'fila-bandeja--vencida' : s.porVencer ? 'fila-bandeja--por-vencer' : ''}`}>
      <ChipCategoria categoria={s.categoria} />
      <div className="fila-bandeja__info">
        <span className="fila" style={{ gap: 8 }}>
          <Link to={`/solicitudes/${s.codigo}`} className="tabla__codigo">
            {s.codigo}
          </Link>
          <strong>{s.categoria.nombre}</strong>
        </span>
        <span className="texto-s texto-suave">{s.ubicacion}</span>
        <span className="fila" style={{ gap: 6 }}>
          <InsigniaEstado estado={s.estado} />
          <InsigniaPrioridad prioridad={s.prioridad} />
          <InsigniaPlazo vencida={s.vencida} porVencer={s.porVencer} fechaLimite={s.fechaLimite} />
          {!s.vencida && !s.porVencer && <span className="texto-s texto-suave">{restante(s.fechaLimite)}</span>}
          {s.reaperturas > 0 && <span className="insignia insignia--por-vencer">Reabierta</span>}
        </span>
      </div>
      <div className="fila-bandeja__acciones">
        {s.estado === 'ASIGNADA' && (
          <Boton tamano="s" icono={Play} cargando={iniciando} onClick={() => alIniciar(s)}>
            Iniciar atención
          </Boton>
        )}
        <Link to={`/solicitudes/${s.codigo}`} className="btn btn--secundario btn--s">
          Abrir
        </Link>
      </div>
    </div>
  )
}

/** T-01 Mi bandeja: qué atender primero (D3: lista ordenada por fecha límite, agrupada). */
export function Bandeja() {
  const toast = useToast()
  const catalogos = useCatalogos()
  const [prioridad, setPrioridad] = useState('todas')
  const [iniciando, setIniciando] = useState(null)
  const { datos, error, cargando, recargar } = useCarga(
    (signal) => solicitudesApi.listar({ estado: ['ASIGNADA', 'EN_ATENCION'], orden: 'limite', tamano: 100 }, signal),
    [],
  )

  useEffect(() => {
    document.title = 'Mi bandeja · SIGSU-SM'
  }, [])

  const lista = useMemo(
    () => (datos?.contenido || []).filter((s) => prioridad === 'todas' || s.prioridad.codigo === prioridad),
    [datos, prioridad],
  )
  const urgentes = lista.filter((s) => s.vencida || s.porVencer)
  const porIniciar = lista.filter((s) => !s.vencida && !s.porVencer && s.estado === 'ASIGNADA')
  const enAtencion = lista.filter((s) => !s.vencida && !s.porVencer && s.estado === 'EN_ATENCION')
  const todos = datos?.contenido || []

  const iniciar = async (s) => {
    setIniciando(s.codigo)
    try {
      await solicitudesApi.transicion(s.codigo, { accion: 'INICIAR' })
      toast.exito(`Iniciaste la atención de ${s.codigo}.`)
      recargar()
    } catch (e) {
      toast.error(e.message)
    } finally {
      setIniciando(null)
    }
  }

  const grupo = (titulo, Icono, items) =>
    items.length > 0 && (
      <section>
        <h2 className="grupo-bandeja__titulo">
          <Icono size={16} aria-hidden /> {titulo} ({items.length})
        </h2>
        <div className="pila" style={{ gap: 10 }}>
          {items.map((s) => (
            <FilaBandeja key={s.codigo} s={s} alIniciar={iniciar} iniciando={iniciando === s.codigo} />
          ))}
        </div>
      </section>
    )

  return (
    <div className="pila pila--l">
      <Encabezado titulo="Mi bandeja" />

      <section className="contadores" aria-label="Resumen">
        <div className="contador contador--color contador--azul">
          <span className="contador__etiqueta"><span className="contador__icono"><Inbox size={18} aria-hidden /></span> Por iniciar</span>
          <span className="contador__valor">{todos.filter((s) => s.estado === 'ASIGNADA').length}</span>
        </div>
        <div className="contador contador--color contador--violeta">
          <span className="contador__etiqueta"><span className="contador__icono"><Wrench size={18} aria-hidden /></span> En atención</span>
          <span className="contador__valor">{todos.filter((s) => s.estado === 'EN_ATENCION').length}</span>
        </div>
        <div className="contador contador--color contador--ambar">
          <span className="contador__etiqueta"><span className="contador__icono"><AlarmClock size={18} aria-hidden /></span> Vencen hoy</span>
          <span className="contador__valor">{todos.filter(venceHoy).length}</span>
        </div>
        <div className="contador contador--color contador--rosa">
          <span className="contador__etiqueta"><span className="contador__icono"><TriangleAlert size={18} aria-hidden /></span> Vencidas</span>
          <span className="contador__valor">{todos.filter((s) => s.vencida).length}</span>
        </div>
      </section>

      <Segmentado
        etiqueta="Filtrar por prioridad"
        valor={prioridad}
        alCambiar={setPrioridad}
        opciones={[
          { valor: 'todas', texto: 'Todas' },
          ...(catalogos?.prioridades || []).map((p) => ({ valor: p.codigo, texto: p.nombre })),
        ]}
      />

      {error ? (
        <ErrorCarga error={error} alReintentar={recargar} />
      ) : cargando && !datos ? (
        <EsqueletoLista />
      ) : lista.length === 0 ? (
        <div className="tarjeta">
          <Vacio icono={Inbox} titulo="No tienes solicitudes asignadas" />
        </div>
      ) : (
        <div className="pila pila--l">
          {grupo('Vencidas y por vencer', TriangleAlert, urgentes)}
          {grupo('Por iniciar', Inbox, porIniciar)}
          {grupo('En atención', Wrench, enAtencion)}
        </div>
      )}
    </div>
  )
}

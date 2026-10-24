import { CircleCheckBig, ClipboardList, Hourglass, Percent, Star, Timer, TriangleAlert, Wrench } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../../api/cliente'
import { Encabezado } from '../../app/layouts/AppLayout'
import { useSesion } from '../../app/sesion'
import { Persona } from '../../components/ui/Avatar'
import { ErrorCarga, Esqueleto, Vacio } from '../../components/ui/Estados'
import { Segmentado } from '../../components/ui/Navegacion'
import { useCarga } from '../../hooks/useCarga'
import { useCatalogos } from '../../hooks/useCatalogos'
import { TIPOS_SOLICITANTE } from '../../utils/dominio'
import { fecha } from '../../utils/fechas'

const PERIODOS = { hoy: 0, '7d': 6, '30d': 29, '90d': 89 }
const EJE = { fontSize: 12, fill: '#6E6A8C' }

function hoyMenos(dias) {
  const f = new Date()
  f.setDate(f.getDate() - dias)
  return f.toLocaleDateString('en-CA', { timeZone: 'America/Lima' })
}

/** Tarjeta de indicador: cada una lleva a la lista filtrada que la explica. */
function Kpi({ a, icono: Icono, etiqueta, valor, nota, color }) {
  const contenido = (
    <>
      <span className="contador__etiqueta">
        <span className="contador__icono">
          <Icono size={18} aria-hidden />
        </span>
        {etiqueta}
      </span>
      <span className="contador__valor">{valor}</span>
      {nota && <span className="contador__nota">{nota}</span>}
    </>
  )
  const clase = `contador ${color ? `contador--color contador--${color}` : ''}`
  return a ? (
    <Link to={a} className={clase}>
      {contenido}
    </Link>
  ) : (
    <div className={clase}>{contenido}</div>
  )
}

function Consejo({ active, payload, label, unidad = 'solicitudes' }) {
  if (!active || !payload?.length) return null
  return (
    <div className="tarjeta tarjeta--compacta" style={{ padding: '8px 12px', boxShadow: 'var(--sombra-2)' }}>
      <strong style={{ fontSize: 13 }}>{label}</strong>
      <div className="texto-s">
        {payload[0].value} {unidad}
      </div>
    </div>
  )
}

/** U-01 Dashboard: los 9 indicadores del enunciado (más calificación y reaperturas). */
export function Dashboard() {
  const { usuario } = useSesion()
  const catalogos = useCatalogos()
  const [periodo, setPeriodo] = useState('30d')
  const [areaId, setAreaId] = useState('')
  const [tipo, setTipo] = useState('')
  const desde = hoyMenos(PERIODOS[periodo])
  const hasta = hoyMenos(0)

  useEffect(() => {
    document.title = 'Dashboard · SIGSU-SM'
  }, [])

  const { datos: d, error, cargando, recargar } = useCarga(
    (signal) => api.get('/indicadores', { params: { desde, hasta, areaId, tipoSolicitante: tipo }, signal }),
    [desde, hasta, areaId, tipo],
  )

  const areas = usuario.rol === 'ADMINISTRADOR' ? catalogos?.areas || [] : usuario.areas
  const filtroArea = areaId ? `&area=${areaId}` : ''
  const variacion = d && d.registradasPeriodoAnterior > 0 ? Math.round(((d.registradas - d.registradasPeriodoAnterior) / d.registradasPeriodoAnterior) * 100) : null

  return (
    <div className="pila pila--l">
      <Encabezado
        titulo={usuario.rol === 'ADMINISTRADOR' ? 'Dashboard general' : 'Dashboard'}
        subtitulo={d ? `Del ${fecha(d.desde)} al ${fecha(d.hasta)}` : undefined}
      />

      {/* Filtros en una sola fila sobre los gráficos */}
      <div className="tarjeta tarjeta--compacta barra-filtros" style={{ alignItems: 'center' }}>
        <Segmentado
          etiqueta="Periodo"
          valor={periodo}
          alCambiar={setPeriodo}
          opciones={[
            { valor: 'hoy', texto: 'Hoy' },
            { valor: '7d', texto: '7 días' },
            { valor: '30d', texto: '30 días' },
            { valor: '90d', texto: '90 días' },
          ]}
        />
        <select className="entrada" aria-label="Área" value={areaId} onChange={(e) => setAreaId(e.target.value)}>
          <option value="">Todas mis áreas</option>
          {areas.map((a) => (
            <option key={a.id} value={a.id}>
              {a.nombre}
            </option>
          ))}
        </select>
        <select className="entrada" aria-label="Tipo de solicitante" value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="">Todos los solicitantes</option>
          {Object.entries(TIPOS_SOLICITANTE).map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <ErrorCarga error={error} alReintentar={recargar} />
      ) : !d ? (
        <div className="contadores">
          {Array.from({ length: 8 }, (_, i) => (
            <Esqueleto key={i} alto={120} radio={20} />
          ))}
        </div>
      ) : (
        <div className="pila pila--l" style={{ opacity: cargando ? 0.6 : 1, transition: 'opacity 150ms' }} aria-busy={cargando}>
          <section className="contadores" aria-label="Indicadores principales">
            <Kpi
              a={`/seguimiento?desde=${d.desde}&hasta=${d.hasta}${filtroArea}`}
              icono={ClipboardList}
              etiqueta="Registradas"
              valor={d.registradas}
              color="violeta"
              nota={variacion === null ? undefined : `${variacion >= 0 ? '+' : ''}${variacion}% vs. periodo anterior`}
            />
            <Kpi a={`/seguimiento?estado=pendientes${filtroArea}`} icono={Hourglass} etiqueta="Pendientes" valor={d.pendientes} color="azul" />
            <Kpi a={`/seguimiento?estado=RESUELTA,CERRADA${filtroArea}`} icono={CircleCheckBig} etiqueta="Atendidas" valor={d.atendidas} color="menta" />
            <Kpi a={`/seguimiento?vencidas=1${filtroArea}`} icono={TriangleAlert} etiqueta="Vencidas" valor={d.vencidas} color="rosa" />
            <Kpi icono={Timer} etiqueta="Tiempo promedio de atención" valor={d.tiempoPromedioHoras === null ? '—' : `${d.tiempoPromedioHoras} h`} />
            <Kpi icono={Percent} etiqueta="Resueltas" valor={d.porcentajeResueltas === null ? '—' : `${d.porcentajeResueltas}%`} />
            <Kpi icono={Star} etiqueta="Calificación promedio" valor={d.calificacionPromedio === null ? '—' : `${d.calificacionPromedio}/5`} />
            <Kpi icono={Wrench} etiqueta="Reaperturas" valor={d.reaperturas} />
          </section>

          <div className="detalle" style={{ gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)' }}>
            <section className="tarjeta" aria-labelledby="g-cat">
              <h2 id="g-cat" className="tarjeta__titulo" style={{ marginBottom: 12 }}>
                Solicitudes por categoría
              </h2>
              {d.porCategoria.length === 0 ? (
                <Vacio titulo="Sin solicitudes registradas en el periodo" />
              ) : (
                <ResponsiveContainer width="100%" height={Math.max(180, d.porCategoria.length * 38)}>
                  <BarChart data={d.porCategoria} layout="vertical" margin={{ left: 8, right: 36 }} barCategoryGap={8}>
                    <CartesianGrid horizontal={false} stroke="#ECE9F7" />
                    <XAxis type="number" allowDecimals={false} tick={EJE} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="nombre" width={170} tick={{ ...EJE, fill: '#4B4867' }} axisLine={false} tickLine={false} />
                    <Tooltip content={<Consejo />} cursor={{ fill: 'rgba(109,93,252,0.06)' }} />
                    <Bar dataKey="cantidad" fill="#6D5DFC" radius={[0, 4, 4, 0]} maxBarSize={22}>
                      <LabelList dataKey="cantidad" position="right" style={{ fontSize: 12, fill: '#1C1A33', fontWeight: 700 }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </section>

            <section className="tarjeta" aria-labelledby="g-prio">
              <h2 id="g-prio" className="tarjeta__titulo" style={{ marginBottom: 12 }}>
                Pendientes por prioridad
              </h2>
              {d.porPrioridad.length === 0 ? (
                <Vacio titulo="No hay solicitudes pendientes" />
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={d.porPrioridad} margin={{ top: 20 }} barCategoryGap="30%">
                    <CartesianGrid vertical={false} stroke="#ECE9F7" />
                    <XAxis dataKey="nombre" tick={{ ...EJE, fill: '#4B4867' }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={EJE} axisLine={false} tickLine={false} width={30} />
                    <Tooltip content={<Consejo />} cursor={{ fill: 'rgba(109,93,252,0.06)' }} />
                    <Bar dataKey="cantidad" radius={[4, 4, 0, 0]} maxBarSize={48}>
                      {d.porPrioridad.map((p) => (
                        <Cell key={p.nombre} fill={p.color} />
                      ))}
                      <LabelList dataKey="cantidad" position="top" style={{ fontSize: 12, fill: '#1C1A33', fontWeight: 700 }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </section>
          </div>

          <section className="tarjeta" aria-labelledby="g-tiempo">
            <h2 id="g-tiempo" className="tarjeta__titulo" style={{ marginBottom: 12 }}>
              Tiempo promedio de atención por semana (horas)
            </h2>
            {d.serieSemanal.length === 0 ? (
              <Vacio titulo="Aún no hay solicitudes atendidas en el periodo" />
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={d.serieSemanal.map((p) => ({ ...p, etiqueta: `Semana del ${fecha(p.semana)}` }))} margin={{ top: 10, right: 20 }}>
                  <CartesianGrid vertical={false} stroke="#ECE9F7" />
                  <XAxis dataKey="etiqueta" tick={EJE} axisLine={false} tickLine={false} tickFormatter={(v) => v.replace('Semana del ', '').slice(0, 5)} />
                  <YAxis tick={EJE} axisLine={false} tickLine={false} width={40} />
                  <Tooltip content={<Consejo unidad="horas en promedio" />} />
                  <Line type="monotone" dataKey="horasPromedio" stroke="#6D5DFC" strokeWidth={2} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </section>

          <section className="tarjeta" aria-labelledby="g-resp">
            <h2 id="g-resp" className="tarjeta__titulo" style={{ marginBottom: 12 }}>
              Solicitudes por responsable
            </h2>
            {d.porResponsable.length === 0 ? (
              <Vacio titulo="Aún no hay solicitudes asignadas" />
            ) : (
              <div className="tabla-contenedor">
                <table className="tabla">
                  <thead>
                    <tr>
                      <th scope="col">Técnico</th>
                      <th scope="col">Pendientes</th>
                      <th scope="col">Atendidas</th>
                      <th scope="col">Vencidas</th>
                      <th scope="col">Tiempo promedio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.porResponsable.map((r) => (
                      <tr key={r.tecnico.id}>
                        <td>
                          <Link to={`/seguimiento?tecnico=${r.tecnico.id}`} style={{ color: 'inherit' }}>
                            <Persona usuario={r.tecnico} tamano={30} />
                          </Link>
                        </td>
                        <td className="mono">{r.pendientes}</td>
                        <td className="mono">{r.atendidas}</td>
                        <td>{r.vencidas > 0 ? <span className="insignia insignia--vencida">{r.vencidas} vencida(s)</span> : <span className="mono">0</span>}</td>
                        <td className="mono">{r.horasPromedio === null ? '—' : `${r.horasPromedio} h`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

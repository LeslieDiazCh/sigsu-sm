import { Ban, Copy, UserCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { solicitudesApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { useSesion } from '../../app/sesion'
import { Persona } from '../../components/ui/Avatar'
import { Boton } from '../../components/ui/Boton'
import { CampoArea, CampoSelect, CampoTexto } from '../../components/ui/Campo'
import { Alerta, ErrorCarga, EsqueletoLista } from '../../components/ui/Estados'
import { InsigniaEstado, InsigniaPrioridad } from '../../components/ui/Insignias'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../components/ui/Toast'
import { useCatalogos } from '../../hooks/useCatalogos'
import { fecha, fechaHora, hace } from '../../utils/fechas'
import { ChipCategoria } from '../solicitudes/componentes'

/** U-03 Evaluar y asignar: prioridad, técnico del área (con su carga y uno sugerido) o cierre con motivo. */
export function Evaluar() {
  const { codigo } = useParams()
  const { usuario } = useSesion()
  const catalogos = useCatalogos()
  const navegar = useNavigate()
  const toast = useToast()
  const [s, setS] = useState(null)
  const [error, setError] = useState(null)
  const [form, setForm] = useState({ categoriaId: '', prioridadId: '', tecnicoId: '', indicaciones: '' })
  const [tecnicos, setTecnicos] = useState(null)
  const [duplicados, setDuplicados] = useState([])
  const [errores, setErrores] = useState({})
  const [enviando, setEnviando] = useState(false)
  const [cierre, setCierre] = useState(null)
  const [cierreDatos, setCierreDatos] = useState({ codigoOriginal: '', motivo: '' })
  const [cierreError, setCierreError] = useState(null)
  const iniciado = useRef(false)

  useEffect(() => {
    document.title = `Evaluar ${codigo} · SIGSU-SM`
  }, [codigo])

  // Al abrir, una solicitud "Registrada" pasa a "En evaluación".
  useEffect(() => {
    if (iniciado.current) return
    iniciado.current = true
    ;(async () => {
      try {
        let d = await solicitudesApi.detalle(codigo)
        if (d.permisos.acciones.includes('EVALUAR')) {
          d = await solicitudesApi.transicion(codigo, { accion: 'EVALUAR' })
        }
        setS(d)
        setForm((f) => ({ ...f, categoriaId: String(d.categoria.id), prioridadId: String(d.prioridad.id) }))
        solicitudesApi.duplicados(d.ubicacionId, d.categoria.id).then((l) => setDuplicados(l.filter((x) => x.codigo !== d.codigo))).catch(() => {})
      } catch (e) {
        setError(e)
      }
    })()
  }, [codigo])

  const categoria = catalogos?.categorias.find((c) => String(c.id) === form.categoriaId)
  const areaId = categoria?.area.id

  useEffect(() => {
    if (!areaId) return
    setTecnicos(null)
    solicitudesApi
      .tecnicos(areaId)
      .then((lista) => {
        setTecnicos(lista)
        const sugerido = lista.find((t) => t.sugerido)
        setForm((f) => ({ ...f, tecnicoId: sugerido ? String(sugerido.id) : '' }))
      })
      .catch(() => setTecnicos([]))
  }, [areaId])

  if (error) return <ErrorCarga error={error} />
  if (!s || !catalogos) return <EsqueletoLista filas={6} />

  if (!s.permisos.acciones.includes('ASIGNAR')) {
    return (
      <div className="pila pila--l">
        <Encabezado titulo="Evaluar y asignar" migas={[{ texto: 'Por evaluar', a: '/por-evaluar' }, { texto: s.codigo }]} />
        <Alerta tipo="info" titulo={`La solicitud está ${s.estado === 'CERRADA' ? 'cerrada' : 'en otro estado'}`} accion={<Link to={`/solicitudes/${s.codigo}`}>Ver detalle</Link>}>
          Esta solicitud ya no está en evaluación.
        </Alerta>
      </div>
    )
  }

  const misAreas = new Set(usuario.areas.map((a) => a.id))
  const categoriasPropias = catalogos.categorias.filter((c) => misAreas.has(c.area.id))

  const asignar = async (e) => {
    e.preventDefault()
    const er = {}
    if (!form.prioridadId) er.prioridadId = 'Elige la prioridad.'
    if (!form.tecnicoId) er.tecnicoId = 'Elige el técnico que atenderá la solicitud.'
    setErrores(er)
    if (Object.keys(er).length) return
    setEnviando(true)
    try {
      await solicitudesApi.transicion(s.codigo, {
        accion: 'ASIGNAR',
        categoriaId: Number(form.categoriaId),
        prioridadId: Number(form.prioridadId),
        tecnicoId: Number(form.tecnicoId),
        indicaciones: form.indicaciones,
      })
      toast.exito(`${s.codigo} asignada. El técnico y el solicitante fueron notificados.`)
      navegar('/por-evaluar')
    } catch (ex) {
      setErrores(ex.errores)
      if (!Object.keys(ex.errores).length) toast.error(ex.message)
    } finally {
      setEnviando(false)
    }
  }

  const cerrar = async () => {
    setCierreError(null)
    setEnviando(true)
    try {
      await solicitudesApi.transicion(s.codigo, {
        accion: 'CERRAR',
        motivoCierre: cierre,
        codigoOriginal: cierreDatos.codigoOriginal,
        motivo: cierreDatos.motivo,
      })
      toast.exito(`${s.codigo} se cerró. El solicitante fue notificado.`)
      navegar('/por-evaluar')
    } catch (ex) {
      setCierreError(Object.values(ex.errores)[0] || ex.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="pila pila--l">
      <Encabezado
        titulo="Evaluar y asignar"
        migas={[{ texto: 'Por evaluar', a: '/por-evaluar' }, { texto: s.codigo }]}
        subtitulo={`Registrada ${hace(s.fechaRegistro)} · ${fechaHora(s.fechaRegistro)}`}
      />

      {duplicados.length > 0 && (
        <Alerta tipo="aviso" titulo="Posible duplicado">
          Hay otras solicitudes abiertas de la misma categoría en el mismo ambiente:{' '}
          {duplicados.map((d, i) => (
            <span key={d.codigo}>
              {i > 0 && ', '}
              <Link to={`/solicitudes/${d.codigo}`}>{d.codigo}</Link> ({fecha(d.fechaRegistro)})
            </span>
          ))}
          .
        </Alerta>
      )}

      <div className="detalle">
        <form className="tarjeta formulario" onSubmit={asignar} noValidate>
          <h2 className="tarjeta__titulo">Decisión del supervisor</h2>
          <div className="formulario__fila">
            <CampoSelect
              etiqueta="Categoría"
              obligatorio
              value={form.categoriaId}
              onChange={(e) => setForm((f) => ({ ...f, categoriaId: e.target.value }))}
              error={errores.categoriaId}
              opciones={categoriasPropias.map((c) => ({ valor: String(c.id), texto: `${c.nombre} · ${c.area.nombre}` }))}
            />
            <CampoSelect
              etiqueta="Prioridad"
              obligatorio
              ayuda={s.impideUso ? 'Sugerida Alta: el solicitante indicó que impide usar el ambiente.' : undefined}
              value={form.prioridadId}
              onChange={(e) => setForm((f) => ({ ...f, prioridadId: e.target.value }))}
              error={errores.prioridadId}
              opciones={catalogos.prioridades.map((p) => ({ valor: String(p.id), texto: `${p.nombre} · plazo ${p.plazoHoras} h` }))}
            />
          </div>

          <fieldset style={{ border: 0, margin: 0, padding: 0 }} className="campo">
            <legend className="campo__etiqueta" style={{ marginBottom: 8 }}>
              Técnico responsable<span className="campo__obligatorio" aria-hidden>*</span>
            </legend>
            {tecnicos === null ? (
              <EsqueletoLista filas={2} />
            ) : tecnicos.length === 0 ? (
              <Alerta tipo="aviso">No hay técnicos activos en esta área. Pide al administrador que registre uno.</Alerta>
            ) : (
              <div className="tecnicos">
                {tecnicos.map((t) => (
                  <label key={t.id} className="tecnico-opcion">
                    <input type="radio" name="tecnico" value={t.id} checked={form.tecnicoId === String(t.id)} onChange={(e) => setForm((f) => ({ ...f, tecnicoId: e.target.value }))} />
                    <Persona usuario={t} detalle={`${t.pendientes} pendientes${t.vencidas ? `, ${t.vencidas} vencida(s)` : ''}`} />
                    {t.sugerido && <span className="insignia insignia--neutra">Sugerido</span>}
                  </label>
                ))}
              </div>
            )}
            {errores.tecnicoId && <span className="campo__error">{errores.tecnicoId}</span>}
          </fieldset>

          <CampoArea
            etiqueta="Indicaciones para el técnico (opcional)"
            maximo={500}
            rows={3}
            value={form.indicaciones}
            onChange={(e) => setForm((f) => ({ ...f, indicaciones: e.target.value }))}
          />

          <div className="acciones-formulario">
            <div className="fila">
              <Boton variante="secundario" icono={Copy} onClick={() => setCierre('DUPLICADA')}>
                Cerrar como duplicada
              </Boton>
              <Boton variante="secundario" icono={Ban} onClick={() => setCierre('IMPROCEDENTE')}>
                Cerrar como improcedente
              </Boton>
            </div>
            <Boton type="submit" icono={UserCheck} cargando={enviando} textoCargando="Asignando…">
              Asignar
            </Boton>
          </div>
        </form>

        <aside className="tarjeta pila">
          <div className="tarjeta-sol__cabecera">
            <ChipCategoria categoria={s.categoria} areaId={s.area.id} />
            <div className="tarjeta-sol__titulo">
              <span className="tarjeta-sol__codigo">{s.codigo}</span>
              <span className="tarjeta-sol__categoria">{s.categoria.nombre}</span>
            </div>
          </div>
          <div className="fila">
            <InsigniaEstado estado={s.estado} />
            <InsigniaPrioridad prioridad={s.prioridad} />
          </div>
          <dl className="ficha" style={{ gridTemplateColumns: '1fr' }}>
            <div>
              <dt>Solicitante</dt>
              <dd>
                <Persona usuario={s.solicitante} detalle={s.contacto?.dependencia} />
              </dd>
            </div>
            <div>
              <dt>Ubicación</dt>
              <dd>
                {s.ubicacion}
                {s.referencia && ` · ${s.referencia}`}
              </dd>
            </div>
          </dl>
          <div>
            <h3 style={{ marginBottom: 6 }}>Descripción</h3>
            <p className="descripcion">{s.descripcion}</p>
          </div>
          {s.evidencias.length > 0 && (
            <div className="evidencias">
              {s.evidencias.map((e) => (
                <a key={e.id} href={e.url} target="_blank" rel="noreferrer" className="evidencia">
                  <div className="evidencia__vista">{e.tipo.startsWith('image/') ? <img src={e.url} alt={`Evidencia: ${e.nombre}`} /> : 'PDF'}</div>
                  <div className="evidencia__nombre">{e.nombre}</div>
                </a>
              ))}
            </div>
          )}
        </aside>
      </div>

      <Modal
        abierto={!!cierre}
        alCerrar={() => setCierre(null)}
        titulo={cierre === 'DUPLICADA' ? 'Cerrar como duplicada' : 'Cerrar como improcedente'}
        descripcion={
          cierre === 'DUPLICADA'
            ? 'Se vinculará a la solicitud original y el solicitante pasará a seguirla.'
            : 'El solicitante verá el motivo. Esta acción no se puede deshacer.'
        }
        acciones={
          <>
            <Boton variante="secundario" onClick={() => setCierre(null)} disabled={enviando}>
              Cancelar
            </Boton>
            <Boton variante="peligro" onClick={cerrar} cargando={enviando}>
              {cierre === 'DUPLICADA' ? 'Cerrar como duplicada' : 'Cerrar como improcedente'}
            </Boton>
          </>
        }
      >
        {cierre === 'DUPLICADA' ? (
          <CampoTexto
            etiqueta="Código de la solicitud original"
            obligatorio
            placeholder="SOL-2026-000001"
            value={cierreDatos.codigoOriginal}
            onChange={(e) => setCierreDatos((d) => ({ ...d, codigoOriginal: e.target.value }))}
            error={cierreError}
          />
        ) : (
          <CampoArea
            etiqueta="Motivo (lo verá el solicitante)"
            obligatorio
            maximo={1000}
            rows={4}
            value={cierreDatos.motivo}
            onChange={(e) => setCierreDatos((d) => ({ ...d, motivo: e.target.value }))}
            error={cierreError}
          />
        )}
      </Modal>
    </div>
  )
}

import {
  ArrowLeftRight,
  CircleCheckBig,
  ClipboardCheck,
  FileText,
  Flag,
  Mail,
  MapPin,
  MessageSquarePlus,
  Paperclip,
  Phone,
  Play,
  Star,
  ThumbsDown,
  TriangleAlert,
  Undo2,
  UserMinus,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { solicitudesApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { useSesion } from '../../app/sesion'
import { Avatar, Persona } from '../../components/ui/Avatar'
import { Boton } from '../../components/ui/Boton'
import { CampoArea, CampoSelect } from '../../components/ui/Campo'
import { Alerta, ErrorCarga, EsqueletoLista } from '../../components/ui/Estados'
import { InsigniaEstado, InsigniaPlazo, InsigniaPrioridad } from '../../components/ui/Insignias'
import { LineaTiempo } from '../../components/ui/LineaTiempo'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../components/ui/Toast'
import { useCarga } from '../../hooks/useCarga'
import { useCatalogos } from '../../hooks/useCatalogos'
import { MOTIVOS_CIERRE, ROLES, TIPOS_SOLICITANTE } from '../../utils/dominio'
import { fechaHora, hace, restante } from '../../utils/fechas'
import { archivoEvidencia } from '../../utils/validaciones'
import { ChipCategoria } from './componentes'

/** Modal genérico con un campo de texto obligatorio (motivos, notas de solución). */
function ModalTexto({ abierto, alCerrar, titulo, descripcion, etiqueta, minimo, textoBoton, variante = 'primario', alConfirmar }) {
  const [texto, setTexto] = useState('')
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    if (abierto) {
      setTexto('')
      setError(null)
    }
  }, [abierto])

  const confirmar = async () => {
    if (texto.trim().length < minimo) {
      setError(`Escribe al menos ${minimo} caracteres.`)
      return
    }
    setEnviando(true)
    try {
      await alConfirmar(texto.trim())
    } catch (e) {
      setError(e.errores ? Object.values(e.errores)[0] || e.message : e.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal
      abierto={abierto}
      alCerrar={alCerrar}
      titulo={titulo}
      descripcion={descripcion}
      acciones={
        <>
          <Boton variante="secundario" onClick={alCerrar} disabled={enviando}>
            Cancelar
          </Boton>
          <Boton variante={variante} onClick={confirmar} cargando={enviando}>
            {textoBoton}
          </Boton>
        </>
      }
    >
      <CampoArea etiqueta={etiqueta} obligatorio ayuda={`Mínimo ${minimo} caracteres.`} maximo={1000} rows={4} value={texto} onChange={(e) => setTexto(e.target.value)} error={error} />
    </Modal>
  )
}

/** Confirmación de la solución con calificación opcional de 1 a 5 (comentario obligatorio si es 2 o menos). */
function ModalConfirmar({ abierto, alCerrar, alConfirmar }) {
  const [nota, setNota] = useState(0)
  const [comentario, setComentario] = useState('')
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const confirmar = async () => {
    if (nota > 0 && nota <= 2 && !comentario.trim()) {
      setError('Cuéntanos qué podemos mejorar (es obligatorio con 2 estrellas o menos).')
      return
    }
    setEnviando(true)
    try {
      await alConfirmar(nota || null, comentario.trim())
    } catch (e) {
      setError(e.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal
      abierto={abierto}
      alCerrar={alCerrar}
      titulo="Confirmar que está solucionado"
      descripcion="La solicitud se cerrará."
      acciones={
        <>
          <Boton variante="secundario" onClick={alCerrar} disabled={enviando}>
            Cancelar
          </Boton>
          <Boton variante="exito" icono={CircleCheckBig} onClick={confirmar} cargando={enviando}>
            Sí, está solucionado
          </Boton>
        </>
      }
    >
      <div className="campo">
        <span className="campo__etiqueta" id="calif">
          ¿Cómo calificas la atención? (opcional)
        </span>
        <div className="estrellas" role="radiogroup" aria-labelledby="calif">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={nota === n}
              aria-label={`${n} de 5`}
              className={`estrella ${n <= nota ? 'estrella--activa' : ''}`}
              onClick={() => setNota(n === nota ? 0 : n)}
            >
              <Star size={22} fill={n <= nota ? 'currentColor' : 'none'} />
            </button>
          ))}
        </div>
      </div>
      <CampoArea
        etiqueta="Comentario"
        obligatorio={nota > 0 && nota <= 2}
        maximo={500}
        rows={3}
        value={comentario}
        onChange={(e) => {
          setComentario(e.target.value)
          setError(null)
        }}
        error={error}
      />
    </Modal>
  )
}

/** Reasignar técnico o cambiar prioridad (supervisor, sin cambio de estado; siempre con motivo). */
function ModalGestion({ tipo, s, alCerrar, alHecho }) {
  const catalogos = useCatalogos()
  const [valor, setValor] = useState('')
  const [motivo, setMotivo] = useState('')
  const [errores, setErrores] = useState({})
  const [enviando, setEnviando] = useState(false)
  const [tecnicos, setTecnicos] = useState([])

  useEffect(() => {
    setValor('')
    setMotivo('')
    setErrores({})
    if (tipo === 'tecnico') solicitudesApi.tecnicos(s.area.id).then(setTecnicos).catch(() => {})
  }, [tipo, s.area.id])

  const guardar = async () => {
    const e = {}
    if (!valor) e.valor = tipo === 'tecnico' ? 'Elige el técnico.' : 'Elige la prioridad.'
    if (motivo.trim().length < 5) e.motivo = 'Indica el motivo (mínimo 5 caracteres).'
    setErrores(e)
    if (Object.keys(e).length) return
    setEnviando(true)
    try {
      const r =
        tipo === 'tecnico'
          ? await solicitudesApi.reasignar(s.codigo, Number(valor), motivo.trim())
          : await solicitudesApi.cambiarPrioridad(s.codigo, Number(valor), motivo.trim())
      alHecho(r, tipo === 'tecnico' ? 'Técnico reasignado.' : 'Prioridad actualizada; la fecha límite se recalculó.')
    } catch (er) {
      setErrores({ valor: er.errores?.tecnicoId || er.errores?.prioridadId || er.message })
    } finally {
      setEnviando(false)
    }
  }

  const opciones =
    tipo === 'tecnico'
      ? tecnicos
          .filter((t) => t.id !== s.tecnico?.id)
          .map((t) => ({ valor: t.id, texto: `${t.nombreCompleto} · ${t.pendientes} pendientes${t.sugerido ? ' (sugerido)' : ''}` }))
      : (catalogos?.prioridades || [])
          .filter((p) => p.id !== s.prioridad.id)
          .map((p) => ({ valor: p.id, texto: `${p.nombre} · ${p.plazoHoras} h` }))

  return (
    <Modal
      abierto={!!tipo}
      alCerrar={alCerrar}
      titulo={tipo === 'tecnico' ? 'Reasignar técnico' : 'Cambiar prioridad'}
      descripcion={tipo === 'tecnico' ? 'El técnico anterior y el solicitante recibirán un aviso.' : 'La fecha límite se recalcula desde la fecha de registro.'}
      acciones={
        <>
          <Boton variante="secundario" onClick={alCerrar} disabled={enviando}>
            Cancelar
          </Boton>
          <Boton onClick={guardar} cargando={enviando}>
            {tipo === 'tecnico' ? 'Reasignar' : 'Cambiar prioridad'}
          </Boton>
        </>
      }
    >
      <CampoSelect etiqueta={tipo === 'tecnico' ? 'Nuevo técnico' : 'Nueva prioridad'} obligatorio value={valor} onChange={(e) => setValor(e.target.value)} opciones={opciones} error={errores.valor} />
      <CampoArea etiqueta="Motivo" obligatorio maximo={500} rows={3} value={motivo} onChange={(e) => setMotivo(e.target.value)} error={errores.motivo} />
    </Modal>
  )
}

function Evidencias({ evidencias }) {
  if (!evidencias.length) return <p className="texto-suave texto-s">Sin evidencias adjuntas.</p>
  return (
    <div className="evidencias">
      {evidencias.map((e) => (
        <a key={e.id} href={e.url} target="_blank" rel="noreferrer" className="evidencia" title={`${e.nombre} · ${e.autor}`}>
          <div className="evidencia__vista">
            {e.tipo.startsWith('image/') ? <img src={e.url} alt={`Evidencia: ${e.nombre}`} loading="lazy" /> : <FileText size={30} aria-hidden />}
          </div>
          <div className="evidencia__nombre">{e.nombre}</div>
        </a>
      ))}
    </div>
  )
}

function Conversacion({ s, alActualizar }) {
  const toast = useToast()
  const [texto, setTexto] = useState('')
  const [interno, setInterno] = useState(false)
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [subiendo, setSubiendo] = useState(false)
  const archivo = useRef(null)

  const enviar = async (e) => {
    e.preventDefault()
    if (!texto.trim()) {
      setError('Escribe un comentario.')
      return
    }
    setEnviando(true)
    try {
      await solicitudesApi.comentar(s.codigo, texto.trim(), interno)
      setTexto('')
      setInterno(false)
      alActualizar()
    } catch (er) {
      setError(er.message)
    } finally {
      setEnviando(false)
    }
  }

  const adjuntar = async (lista) => {
    const f = lista[0]
    if (!f) return
    const problema = archivoEvidencia(f)
    if (problema) {
      toast.error(problema)
      return
    }
    setSubiendo(true)
    try {
      await solicitudesApi.adjuntar(s.codigo, f)
      toast.exito('Archivo adjuntado.')
      alActualizar()
    } catch (er) {
      toast.error(er.message)
    } finally {
      setSubiendo(false)
    }
  }

  return (
    <section className="tarjeta pila" aria-labelledby="t-conv">
      <h2 id="t-conv" className="tarjeta__titulo">
        Conversación
      </h2>
      {s.comentarios.length === 0 ? (
        <p className="texto-suave texto-s">Aún no hay comentarios.</p>
      ) : (
        <ul className="conversacion">
          {s.comentarios.map((c) => (
            <li key={c.id} className={`mensaje ${c.interno ? 'mensaje--interno' : ''}`}>
              <Avatar avatar={c.autor.avatar} nombre={c.autor.nombreCompleto} tamano={34} />
              <div className="mensaje__burbuja">
                <div className="mensaje__cabecera">
                  <span className="mensaje__autor">{c.autor.nombreCompleto}</span>
                  <span>{ROLES[c.rolAutor]}</span>
                  {c.interno && <span className="insignia insignia--por-vencer">Interno</span>}
                  <time title={fechaHora(c.fecha)}>{hace(c.fecha)}</time>
                </div>
                <p className="mensaje__texto">{c.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {s.permisos.puedeComentar && (
        <form className="pila" onSubmit={enviar} noValidate>
          <CampoArea
            etiqueta="Escribe un comentario"
            maximo={1000}
            rows={3}
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value)
              setError(null)
            }}
            error={error}
          />
          <div className="fila fila--entre">
            <div className="fila">
              {s.permisos.puedeComentarInterno && (
                <label className="fila texto-s" style={{ gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={interno} onChange={(e) => setInterno(e.target.checked)} style={{ accentColor: 'var(--primario)' }} />
                  Interno (solo técnico y supervisor)
                </label>
              )}
              {s.permisos.puedeAdjuntar && (
                <>
                  <Boton variante="fantasma" tamano="s" icono={Paperclip} cargando={subiendo} textoCargando="Subiendo…" onClick={() => archivo.current?.click()}>
                    Adjuntar archivo
                  </Boton>
                  <input ref={archivo} type="file" hidden accept="image/jpeg,image/png,application/pdf" onChange={(e) => adjuntar([...e.target.files])} />
                </>
              )}
            </div>
            <Boton type="submit" icono={MessageSquarePlus} cargando={enviando} textoCargando="Enviando…">
              Comentar
            </Boton>
          </div>
        </form>
      )}
    </section>
  )
}

/** S-05 / T-02 / U-05: detalle de una solicitud; las acciones dependen del rol y del estado. */
export function DetalleSolicitud() {
  const { codigo } = useParams()
  const { usuario } = useSesion()
  const navegar = useNavigate()
  const toast = useToast()
  const { datos: s, error, cargando, recargar, actualizar } = useCarga(() => solicitudesApi.detalle(codigo), [codigo])
  const [modal, setModal] = useState(null)
  const [procesando, setProcesando] = useState(false)

  if (error) {
    return (
      <div className="pila pila--l">
        <Encabezado titulo="Detalle de solicitud" />
        {error.status === 404 ? (
          <Alerta tipo="error" titulo="No encontramos esa solicitud" accion={<Link to="/">Ir a mi inicio</Link>}>
            {error.message}
          </Alerta>
        ) : (
          <ErrorCarga error={error} alReintentar={recargar} />
        )}
      </div>
    )
  }
  if (cargando && !s) return <EsqueletoLista filas={6} />

  const puede = (accion) => s.permisos.acciones.includes(accion)
  const esSolicitante = usuario.rol === 'SOLICITANTE'
  const volver = esSolicitante
    ? { texto: 'Mis solicitudes', a: '/solicitudes' }
    : usuario.rol === 'TECNICO'
      ? { texto: 'Mi bandeja', a: '/bandeja' }
      : { texto: 'Seguimiento', a: '/seguimiento' }

  const transicion = async (cuerpo, mensaje) => {
    const r = await solicitudesApi.transicion(s.codigo, cuerpo)
    actualizar(r)
    setModal(null)
    toast.exito(mensaje)
  }

  const transicionDirecta = async (cuerpo, mensaje) => {
    setProcesando(true)
    try {
      await transicion(cuerpo, mensaje)
    } catch (e) {
      toast.error(e.message)
      if (e.status === 409) recargar()
    } finally {
      setProcesando(false)
    }
  }

  const ultimoRechazo = [...s.historial].reverse().find((h) => h.accion === 'RECHAZAR')

  return (
    <div className="pila detalle-pagina">
      <Encabezado
        titulo={s.codigo}
        migas={[volver, { texto: s.codigo }]}
        subtitulo={`${s.categoria.nombre} · ${s.area.nombre}`}
        extra={
          <>
            <InsigniaEstado estado={s.estado} />
            <InsigniaPrioridad prioridad={s.prioridad} />
            <InsigniaPlazo vencida={s.vencida} porVencer={s.porVencer} fechaLimite={s.fechaLimite} mostrarTiempo />
            {s.categoria.tipo === 'CONSULTA' && <span className="insignia insignia--neutra">Consulta</span>}
          </>
        }
        acciones={
          <>
            {s.permisos.siguiendo && (
              <Boton
                variante="secundario"
                icono={UserMinus}
                onClick={async () => {
                  await solicitudesApi.dejarDeSeguir(s.codigo)
                  toast.info('Dejaste de seguir esta solicitud.')
                  navegar('/solicitudes?grupo=siguiendo')
                }}
              >
                Dejar de seguir
              </Boton>
            )}
            {(puede('EVALUAR') || puede('ASIGNAR')) && (
              <Link to={`/solicitudes/${s.codigo}/evaluar`} className="btn btn--primario">
                <ClipboardCheck size={18} aria-hidden /> Evaluar y asignar
              </Link>
            )}
            {s.permisos.puedeGestionar && ['ASIGNADA', 'EN_ATENCION'].includes(s.estado) && (
              <Boton variante="secundario" icono={ArrowLeftRight} onClick={() => setModal('tecnico')}>
                Reasignar técnico
              </Boton>
            )}
            {s.permisos.puedeGestionar && ['EN_EVALUACION', 'ASIGNADA', 'EN_ATENCION'].includes(s.estado) && (
              <Boton variante="secundario" icono={Flag} onClick={() => setModal('prioridad')}>
                Cambiar prioridad
              </Boton>
            )}
          </>
        }
      />

      {!esSolicitante && ultimoRechazo && s.estado === 'EN_ATENCION' && (
        <Alerta tipo="aviso" titulo="Reabierta por el solicitante">
          “{ultimoRechazo.motivo}”
        </Alerta>
      )}
      {s.estado === 'CERRADA' && s.motivoCierre && (
        <Alerta tipo={['DUPLICADA', 'IMPROCEDENTE'].includes(s.motivoCierre) ? 'aviso' : 'exito'} titulo={MOTIVOS_CIERRE[s.motivoCierre]}>
          {s.detalleCierre}
          {s.duplicadaDe && (
            <>
              {' '}
              <Link to={`/solicitudes/${s.duplicadaDe}`}>Ver {s.duplicadaDe}</Link>
            </>
          )}
        </Alerta>
      )}

      <div className="detalle">
        <div className="pila detalle__principal">
          {/* Bloque de confirmación: solo el solicitante cierra su solicitud (D5) */}
          {s.estado === 'RESUELTA' && (
            <section className="tarjeta bloque-solucion pila" aria-labelledby="t-sol">
              <h2 id="t-sol" className="fila">
                <CircleCheckBig color="var(--exito)" aria-hidden /> {esSolicitante && s.permisos.esSolicitante ? '¿Se solucionó tu problema?' : 'Solución registrada'}
              </h2>
              <div className="bloque-solucion__nota">
                <strong>Nota del técnico:</strong> {s.notaSolucion}
              </div>
              {puede('CONFIRMAR') && (
                <>
                  <div className="fila">
                    <Boton variante="exito" icono={CircleCheckBig} onClick={() => setModal('confirmar')}>
                      Sí, está solucionado
                    </Boton>
                    <Boton variante="secundario" icono={ThumbsDown} onClick={() => setModal('rechazar')}>
                      No, sigue el problema
                    </Boton>
                  </div>
                  <p className="texto-suave texto-s">Si no respondes en 3 días hábiles, se cerrará automáticamente.</p>
                </>
              )}
            </section>
          )}

          {/* Acciones del técnico (T-02) */}
          {(puede('INICIAR') || puede('RESOLVER')) && (
            <section className="tarjeta pila" aria-label="Acciones del técnico">
              <h2 className="tarjeta__titulo">{puede('INICIAR') ? 'Esta solicitud te fue asignada' : 'Estás atendiendo esta solicitud'}</h2>
              {s.indicaciones && (
                <Alerta tipo="info" titulo="Indicaciones del supervisor">
                  {s.indicaciones}
                </Alerta>
              )}
              <div className="fila">
                {puede('INICIAR') && (
                  <>
                    <Boton icono={Play} cargando={procesando} onClick={() => transicionDirecta({ accion: 'INICIAR' }, 'Atención iniciada. El solicitante fue notificado.')}>
                      Iniciar atención
                    </Boton>
                    <Boton variante="secundario" icono={Undo2} onClick={() => setModal('devolver')}>
                      Devolver al supervisor
                    </Boton>
                  </>
                )}
                {puede('RESOLVER') && (
                  <Boton variante="exito" icono={CircleCheckBig} onClick={() => setModal('resolver')}>
                    Registrar solución
                  </Boton>
                )}
              </div>
            </section>
          )}

          {/* Datos clave en una franja: quién y cuándo */}
          <section className="tarjeta tarjeta--compacta detalle__datos" aria-label="Datos de la solicitud">
            <dl className="datos">
              <div>
                <dt>Solicitante</dt>
                <dd title={s.contacto?.dependencia || undefined}>
                  <Persona usuario={s.solicitante} detalle={s.contacto ? TIPOS_SOLICITANTE[s.contacto.tipoSolicitante] : undefined} tamano={28} />
                  {s.contacto && (
                    <span className="datos__contacto">
                      <a href={`mailto:${s.contacto.correo}`}>
                        <Mail size={13} aria-hidden /> {s.contacto.correo}
                      </a>
                      {s.contacto.telefono && (
                        <span>
                          <Phone size={13} aria-hidden /> {s.contacto.telefono}
                        </span>
                      )}
                    </span>
                  )}
                </dd>
              </div>
              <div>
                <dt>Responsable</dt>
                <dd>
                  <Persona usuario={s.tecnico} detalle={s.tecnico ? s.area.nombre : undefined} tamano={28} />
                </dd>
              </div>
              <div>
                <dt>Registrada</dt>
                <dd>{fechaHora(s.fechaRegistro)}</dd>
              </div>
              <div>
                <dt>Fecha límite</dt>
                <dd className={s.vencida ? 'datos__vencida' : s.porVencer ? 'datos__por-vencer' : undefined}>
                  {fechaHora(s.fechaLimite)}
                  {(s.vencida || s.porVencer) && <span className="datos__plazo">{restante(s.fechaLimite)}</span>}
                </dd>
              </div>
              {s.calificacion && (
                <div>
                  <dt>Calificación</dt>
                  <dd className="fila" style={{ gap: 2 }} aria-label={`${s.calificacion} de 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} size={16} color="#F59E0B" fill={n <= s.calificacion ? '#F59E0B' : 'none'} aria-hidden />
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {/* El problema: dónde, qué pasa y las evidencias */}
          <section className="tarjeta pila detalle__problema" aria-labelledby="t-problema">
            <div className="problema__cabecera">
              <ChipCategoria categoria={s.categoria} areaId={s.area.id} />
              <div className="pila" style={{ gap: 2, minWidth: 0 }}>
                <h2 id="t-problema" className="tarjeta__titulo">
                  Descripción
                </h2>
                <span className="problema__ubicacion">
                  <MapPin size={14} aria-hidden /> {s.ubicacion}
                  {s.referencia && <span className="texto-suave"> · {s.referencia}</span>}
                </span>
              </div>
            </div>
            <p className="descripcion">{s.descripcion}</p>
            {s.impideUso && (
              <p className="problema__impide">
                <TriangleAlert size={15} aria-hidden /> Impide usar el ambiente o trabajar
              </p>
            )}
            {s.evidencias.length > 0 && (
              <div className="pila" style={{ gap: 10 }}>
                <h3 className="problema__subtitulo">Evidencias</h3>
                <Evidencias evidencias={s.evidencias} />
              </div>
            )}
          </section>

          <div className="detalle__conversacion">
            <Conversacion s={s} alActualizar={recargar} />
          </div>
        </div>

        {/* Seguimiento: lo más consultado, arriba a la derecha y visible al bajar */}
        <aside className="tarjeta detalle__seguimiento" aria-labelledby="t-lt">
          <div className="tarjeta__cabecera">
            <h2 id="t-lt" className="tarjeta__titulo">
              Seguimiento
            </h2>
            <span className="texto-suave texto-s">{hace(s.historial.at(-1)?.fecha)}</span>
          </div>
          <LineaTiempo historial={s.historial} estadoActual={s.estado} />
        </aside>
      </div>

      <ModalConfirmar
        abierto={modal === 'confirmar'}
        alCerrar={() => setModal(null)}
        alConfirmar={(calificacion, comentarioCalificacion) =>
          transicion({ accion: 'CONFIRMAR', calificacion, comentarioCalificacion }, '¡Gracias! Cerramos tu solicitud.')
        }
      />
      <ModalTexto
        abierto={modal === 'rechazar'}
        alCerrar={() => setModal(null)}
        titulo="El problema continúa"
        descripcion="La solicitud vuelve a atención y el técnico recibirá tu comentario."
        etiqueta="¿Qué sigue fallando?"
        minimo={10}
        textoBoton="Reabrir solicitud"
        alConfirmar={(motivo) => transicion({ accion: 'RECHAZAR', motivo }, 'Reabrimos tu solicitud; el técnico fue notificado.')}
      />
      <ModalTexto
        abierto={modal === 'resolver'}
        alCerrar={() => setModal(null)}
        titulo="Registrar solución"
        descripcion="El solicitante deberá confirmar que el problema quedó resuelto."
        etiqueta="Describe la solución aplicada"
        minimo={20}
        textoBoton="Marcar como resuelta"
        variante="exito"
        alConfirmar={(notaSolucion) => transicion({ accion: 'RESOLVER', notaSolucion }, 'Solución registrada. Esperamos la confirmación del solicitante.')}
      />
      <ModalTexto
        abierto={modal === 'devolver'}
        alCerrar={() => setModal(null)}
        titulo="Devolver al supervisor"
        descripcion="La solicitud vuelve a evaluación y deja de estar a tu cargo."
        etiqueta="Motivo de la devolución"
        minimo={10}
        textoBoton="Devolver solicitud"
        variante="peligro"
        alConfirmar={(motivo) => transicion({ accion: 'DEVOLVER', motivo }, 'Solicitud devuelta al supervisor.')}
      />
      <ModalGestion
        tipo={modal === 'tecnico' || modal === 'prioridad' ? modal : null}
        s={s}
        alCerrar={() => setModal(null)}
        alHecho={(r, mensaje) => {
          actualizar(r)
          setModal(null)
          toast.exito(mensaje)
        }}
      />
    </div>
  )
}

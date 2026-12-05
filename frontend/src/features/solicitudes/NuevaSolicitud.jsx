import { ArrowLeft, ArrowRight, CopyCheck, FileText, ImagePlus, Pencil, Send, Sparkles, X, Zap } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { asistenteApi, catalogosApi, solicitudesApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { Boton } from '../../components/ui/Boton'
import { CampoArea, CampoSelect, CampoTexto } from '../../components/ui/Campo'
import { Alerta, EsqueletoLista } from '../../components/ui/Estados'
import { IconoCategoria, tonoDeArea } from '../../components/ui/IconoCategoria'
import { InsigniaEstado, InsigniaPrioridad } from '../../components/ui/Insignias'
import { Pasos } from '../../components/ui/Navegacion'
import { useToast } from '../../components/ui/Toast'
import { useCatalogos } from '../../hooks/useCatalogos'
import { fecha } from '../../utils/fechas'
import { archivoEvidencia, longitud, MAX_EVIDENCIAS, requerido, validar } from '../../utils/validaciones'

const BORRADOR = 'sigsu:borrador-solicitud'
const PASOS = ['¿Qué necesitas?', 'Detalles', 'Revisar y enviar']
const NIVELES = ['sede', 'edificio', 'piso', 'ambiente']
const ETIQUETAS = { sede: 'Sede', edificio: 'Edificio o pabellón', piso: 'Piso', ambiente: 'Ambiente' }
const VACIO = { paso: 0, categoriaId: null, sede: '', edificio: '', piso: '', ambiente: '', referencia: '', descripcion: '', impideUso: false }

function leerBorrador() {
  try {
    return { ...VACIO, ...JSON.parse(sessionStorage.getItem(BORRADOR) || '{}') }
  } catch {
    return VACIO
  }
}

/** S-02 Registrar solicitud en 3 pasos. El borrador se guarda en sessionStorage para no perderlo al recargar. */
export function NuevaSolicitud() {
  const catalogos = useCatalogos()
  const navegar = useNavigate()
  const toast = useToast()
  const [datos, setDatos] = useState(leerBorrador)
  const [opciones, setOpciones] = useState({ sede: [], edificio: [], piso: [], ambiente: [] })
  const [archivos, setArchivos] = useState([])
  const [errores, setErrores] = useState({})
  const [duplicados, setDuplicados] = useState([])
  const [duplicadoDescartado, setDuplicadoDescartado] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [errorEnvio, setErrorEnvio] = useState(null)
  // HU-42: "Cuéntanos qué pasa" → propuesta para llenar el formulario (el usuario la revisa antes de enviar).
  const [textoLibre, setTextoLibre] = useState('')
  const [errorTexto, setErrorTexto] = useState(null)
  const [completando, setCompletando] = useState(false)
  const [propuesta, setPropuesta] = useState(null)
  const inputArchivos = useRef(null)
  const titulo = useRef(null)

  const { paso } = datos
  const categoria = catalogos?.categorias.find((c) => c.id === datos.categoriaId)

  useEffect(() => {
    sessionStorage.setItem(BORRADOR, JSON.stringify(datos))
  }, [datos])

  // Al cambiar de paso (no al entrar), el foco va al título (lectores de pantalla y teclado).
  const pasoInicial = useRef(paso)
  useEffect(() => {
    if (paso !== pasoInicial.current) titulo.current?.focus({ preventScroll: false })
    pasoInicial.current = -1
  }, [paso])

  // Ubicación en cascada: cada nivel carga los hijos del anterior.
  useEffect(() => {
    catalogosApi.ubicaciones().then((sedes) => setOpciones((o) => ({ ...o, sede: sedes }))).catch(() => {})
  }, [])

  useEffect(() => {
    NIVELES.slice(1).forEach((nivel, i) => {
      const padre = datos[NIVELES[i]]
      if (!padre) {
        setOpciones((o) => ({ ...o, [nivel]: [] }))
        return
      }
      catalogosApi
        .ubicaciones(padre)
        .then((hijos) => setOpciones((o) => ({ ...o, [nivel]: hijos })))
        .catch(() => {})
    })
  }, [datos.sede, datos.edificio, datos.piso]) // eslint-disable-line react-hooks/exhaustive-deps

  // Aviso de posible duplicado: mismo ambiente y categoría, aún sin cerrar.
  useEffect(() => {
    setDuplicadoDescartado(false)
    if (!datos.ambiente || !datos.categoriaId) {
      setDuplicados([])
      return
    }
    solicitudesApi
      .duplicados(datos.ambiente, datos.categoriaId)
      .then(setDuplicados)
      .catch(() => setDuplicados([]))
  }, [datos.ambiente, datos.categoriaId])

  // Liberar las vistas previas de imágenes al salir.
  useEffect(() => () => archivos.forEach((a) => a.url && URL.revokeObjectURL(a.url)), []) // eslint-disable-line react-hooks/exhaustive-deps

  const prioridadSugerida = useMemo(() => {
    if (!categoria) return null
    // Igual que el servidor (D6): si impide usar el ambiente, sube un nivel, como mínimo a Alta (Alta pasa a Urgente)
    if (!datos.impideUso) return categoria.prioridadSugerida
    const yaEsAlta = ['ALTA', 'URGENTE'].includes(categoria.prioridadSugerida?.codigo)
    return catalogos.prioridades.find((p) => p.codigo === (yaEsAlta ? 'URGENTE' : 'ALTA')) || categoria.prioridadSugerida
  }, [categoria, datos.impideUso, catalogos])
  const esUrgente = prioridadSugerida?.codigo === 'URGENTE'
  // Lo que pasaría al marcar "impide usar": ayuda a entender la regla antes de marcarla.
  const siImpide = categoria && ['ALTA', 'URGENTE'].includes(categoria.prioridadSugerida?.codigo)
    ? catalogos.prioridades.find((p) => p.codigo === 'URGENTE')
    : null

  const completarPorMi = async () => {
    const texto = textoLibre.trim()
    if (texto.length < 20 || texto.length > 500) {
      setErrorTexto('Escribe entre 20 y 500 caracteres: qué falla y dónde.')
      return
    }
    setErrorTexto(null)
    setCompletando(true)
    try {
      const p = await asistenteApi.clasificar(texto)
      if (!p.categoriaId || !catalogos.categorias.some((c) => c.id === p.categoriaId)) {
        setPropuesta({ sinCategoria: true })
        return
      }
      const u = p.ubicacion
      setDatos((d) => ({
        ...d,
        categoriaId: p.categoriaId,
        descripcion: p.descripcion || texto,
        impideUso: p.impideUso,
        sede: u ? String(u.sedeId) : d.sede,
        edificio: u ? String(u.edificioId) : d.edificio,
        piso: u ? String(u.pisoId) : d.piso,
        ambiente: u ? String(u.ambienteId) : d.ambiente,
        paso: 1,
      }))
      setErrores({})
      setPropuesta({ motor: p.motor, conAmbiente: Boolean(u) })
    } catch (e) {
      setErrorTexto(e.message)
    } finally {
      setCompletando(false)
    }
  }

  const porArea = useMemo(() => {
    if (!catalogos) return []
    const grupos = new Map()
    catalogos.categorias.forEach((c) => {
      if (!grupos.has(c.area.id)) grupos.set(c.area.id, { area: c.area, categorias: [] })
      grupos.get(c.area.id).categorias.push(c)
    })
    return [...grupos.values()]
  }, [catalogos])

  const cambiar = (campo, valor) => {
    setDatos((d) => {
      const nuevo = { ...d, [campo]: valor }
      const nivel = NIVELES.indexOf(campo)
      if (nivel >= 0) NIVELES.slice(nivel + 1).forEach((n) => (nuevo[n] = ''))
      return nuevo
    })
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: undefined }))
  }

  const irA = (n) => setDatos((d) => ({ ...d, paso: n }))

  const elegirCategoria = (id) => {
    setPropuesta(null)
    setDatos((d) => ({ ...d, categoriaId: id, paso: 1 }))
  }

  const reglasDetalles = {
    ambiente: requerido('Selecciona el ambiente donde está el problema.'),
    descripcion: longitud(20, 1000, 'La descripción'),
  }

  const continuarDetalles = () => {
    const encontrados = validar(datos, reglasDetalles)
    setErrores(encontrados)
    if (Object.keys(encontrados).length) return
    irA(2)
  }

  const agregarArchivos = (lista) => {
    const nuevos = []
    const problemas = []
    for (const archivo of lista) {
      if (archivos.length + nuevos.length >= MAX_EVIDENCIAS) {
        problemas.push(`Puedes adjuntar hasta ${MAX_EVIDENCIAS} archivos.`)
        break
      }
      const error = archivoEvidencia(archivo)
      if (error) problemas.push(error)
      else nuevos.push({ archivo, url: archivo.type.startsWith('image/') ? URL.createObjectURL(archivo) : null })
    }
    setArchivos((a) => [...a, ...nuevos])
    setErrores((e) => ({ ...e, archivos: problemas.join(' ') || undefined }))
  }

  const quitarArchivo = (i) => {
    setArchivos((a) => {
      if (a[i].url) URL.revokeObjectURL(a[i].url)
      return a.filter((_, j) => j !== i)
    })
  }

  const seguirExistente = async (codigo) => {
    try {
      await solicitudesApi.seguir(codigo)
      toast.exito(`Ahora sigues ${codigo}. Te avisaremos cada cambio.`)
      sessionStorage.removeItem(BORRADOR)
      navegar('/solicitudes?grupo=siguiendo')
    } catch (e) {
      toast.error(e.message)
    }
  }

  const enviar = async () => {
    setEnviando(true)
    setErrorEnvio(null)
    try {
      const creada = await solicitudesApi.registrar({
        categoriaId: datos.categoriaId,
        ubicacionId: Number(datos.ambiente),
        referencia: datos.referencia.trim(),
        descripcion: datos.descripcion.trim(),
        impideUso: datos.impideUso,
      })
      let fallidas = 0
      for (const { archivo } of archivos) {
        try {
          await solicitudesApi.adjuntar(creada.codigo, archivo)
        } catch {
          fallidas++
        }
      }
      sessionStorage.removeItem(BORRADOR)
      navegar(`/solicitudes/${creada.codigo}/registrada`, { replace: true, state: { fallidas } })
    } catch (e) {
      // Los datos se conservan: el usuario puede corregir y reintentar.
      setErrorEnvio(e)
      if (Object.keys(e.errores).length) {
        setErrores(e.errores)
        irA(e.errores.categoriaId ? 0 : 1)
      }
    } finally {
      setEnviando(false)
    }
  }

  const nombreUbicacion = () =>
    NIVELES.map((n) => opciones[n].find((o) => String(o.id) === String(datos[n]))?.nombre)
      .filter(Boolean)
      .join(' › ')

  const duplicadoVisible = duplicados.length > 0 && !duplicadoDescartado

  return (
    <div className="pila pila--l" style={{ maxWidth: 980 }}>
      <Encabezado
        titulo="Registrar solicitud"
        migas={[{ texto: 'Inicio', a: '/inicio' }, { texto: 'Registrar solicitud' }]}
      />

      <div className="tarjeta">
        <Pasos pasos={PASOS} actual={paso} />
      </div>

      <section className="tarjeta pila pila--l" aria-labelledby="titulo-paso">
        <h2 id="titulo-paso" ref={titulo} tabIndex={-1}>
          Paso {paso + 1} de 3 · {PASOS[paso]}
        </h2>

        {paso === 0 &&
          (!catalogos ? (
            <EsqueletoLista filas={3} />
          ) : (
            <div className="pila pila--l">
              {errores.categoriaId && <Alerta tipo="error">{errores.categoriaId}</Alerta>}
              <div className="completar-ia pila">
                <CampoArea
                  etiqueta="¿Apurado? Cuéntanos qué pasa"
                  ayuda="Con tus palabras: qué falla y dónde. Llenamos el formulario por ti y tú lo revisas antes de enviarlo."
                  placeholder="Ej.: El proyector del aula 205 del pabellón nuevo no prende y estoy en clase"
                  maximo={500}
                  rows={2}
                  value={textoLibre}
                  onChange={(e) => {
                    setTextoLibre(e.target.value)
                    if (errorTexto) setErrorTexto(null)
                  }}
                  error={errorTexto}
                />
                <div className="fila" style={{ gap: 12 }}>
                  <Boton variante="secundario" icono={Sparkles} cargando={completando} textoCargando="Completando…" onClick={completarPorMi}>
                    Completar por mí
                  </Boton>
                </div>
                {propuesta?.sinCategoria && (
                  <Alerta tipo="aviso">No pudimos identificar el tipo de ayuda. Elige la categoría en las tarjetas de abajo.</Alerta>
                )}
              </div>
              <h3 className="grupo-area__titulo">O elige el tipo de ayuda</h3>
              {porArea.map(({ area, categorias }) => (
                <div key={area.id}>
                  <h3 className="grupo-area__titulo">{area.nombre}</h3>
                  <div className="categorias">
                    {categorias.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        className="categoria-opcion"
                        aria-pressed={datos.categoriaId === c.id}
                        onClick={() => elegirCategoria(c.id)}
                      >
                        <span className={`chip-categoria chip-categoria--${tonoDeArea(area.id)}`} aria-hidden>
                          <IconoCategoria icono={c.icono} />
                        </span>
                        <span>
                          <span className="categoria-opcion__nombre">
                            {c.nombre}
                            {c.tipo === 'CONSULTA' && (
                              <span className="insignia insignia--neutra" style={{ marginLeft: 6 }}>
                                Consulta
                              </span>
                            )}
                          </span>
                          <span className="categoria-opcion__ejemplos" style={{ display: 'block' }}>
                            {c.ejemplos}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}

        {paso === 1 && categoria && (
          <div className="formulario">
            {propuesta?.motor && (
              <Alerta tipo="info" titulo="Completamos el formulario con lo que contaste">
                Revisa la categoría, {propuesta.conAmbiente ? 'el ambiente' : 'elige el ambiente'} y la descripción antes de continuar.
                {propuesta.motor === 'REGLAS' && ' (Propuesta hecha con palabras clave, sin inteligencia artificial.)'}
              </Alerta>
            )}
            <div className="fila" style={{ gap: 10 }}>
              <span className={`chip-categoria chip-categoria--${tonoDeArea(categoria.area.id)}`} aria-hidden>
                <IconoCategoria icono={categoria.icono} />
              </span>
              <span>
                <strong>{categoria.nombre}</strong>
                <span className="texto-suave texto-s" style={{ display: 'block' }}>
                  Atiende: {categoria.area.nombre}
                </span>
              </span>
              <button type="button" className="btn btn--fantasma btn--s" onClick={() => irA(0)}>
                <Pencil size={14} aria-hidden /> Cambiar
              </button>
            </div>

            <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className="campo__etiqueta" style={{ marginBottom: 10 }}>
                ¿Dónde está el problema?<span className="campo__obligatorio" aria-hidden>*</span>
              </legend>
              <div className="cascada">
                {NIVELES.map((nivel, i) => (
                  <CampoSelect
                    key={nivel}
                    etiqueta={ETIQUETAS[nivel]}
                    obligatorio={nivel === 'ambiente'}
                    value={datos[nivel]}
                    onChange={(e) => cambiar(nivel, e.target.value)}
                    disabled={i > 0 && !datos[NIVELES[i - 1]]}
                    placeholder={i > 0 && !datos[NIVELES[i - 1]] ? `Elige ${ETIQUETAS[NIVELES[i - 1]].toLowerCase()}` : 'Selecciona'}
                    opciones={opciones[nivel].map((o) => ({ valor: o.id, texto: o.nombre }))}
                    error={nivel === 'ambiente' ? errores.ambiente : undefined}
                  />
                ))}
              </div>
            </fieldset>

            {duplicadoVisible && (
              <Alerta tipo="aviso" titulo="Ya hay una solicitud abierta parecida">
                <div className="pila" style={{ gap: 10, marginTop: 6 }}>
                  {duplicados.map((d) => (
                    <div key={d.codigo} className="fila fila--entre" style={{ gap: 10 }}>
                      <span className="fila" style={{ gap: 8 }}>
                        <strong>{d.codigo}</strong> · {d.categoria} · registrada el {fecha(d.fechaRegistro)}
                        <InsigniaEstado estado={d.estado} />
                      </span>
                      {d.propia ? (
                        <Link to={`/solicitudes/${d.codigo}`} className="btn btn--secundario btn--s">
                          Ver mi solicitud
                        </Link>
                      ) : d.siguiendo ? (
                        <span className="insignia insignia--neutra">Ya la sigues</span>
                      ) : (
                        <Boton variante="secundario" tamano="s" icono={CopyCheck} onClick={() => seguirExistente(d.codigo)}>
                          Seguir esa solicitud
                        </Boton>
                      )}
                    </div>
                  ))}
                  <div>
                    <Boton variante="fantasma" tamano="s" onClick={() => setDuplicadoDescartado(true)}>
                      Es otro problema, continuar
                    </Boton>
                  </div>
                </div>
              </Alerta>
            )}

            <CampoTexto
              etiqueta="Referencia (opcional)"
              value={datos.referencia}
              maxLength={160}
              onChange={(e) => cambiar('referencia', e.target.value)}
            />

            <CampoArea
              etiqueta="Describe el problema"
              obligatorio
              maximo={1000}
              rows={5}
              ayuda="Mínimo 20 caracteres."
              value={datos.descripcion}
              onChange={(e) => cambiar('descripcion', e.target.value)}
              onBlur={() => datos.descripcion && setErrores((er) => ({ ...er, descripcion: reglasDetalles.descripcion(datos.descripcion) }))}
              error={errores.descripcion}
            />

            <label className="casilla">
              <input type="checkbox" checked={datos.impideUso} onChange={(e) => cambiar('impideUso', e.target.checked)} />
              <span>
                <strong>Impide usar el ambiente o trabajar</strong>
                <span className="texto-suave texto-s" style={{ display: 'block' }}>
                  {siImpide
                    ? `Pasa a Urgente (${siImpide.plazoHoras} h) y se asigna de inmediato a un técnico.`
                    : 'La prioridad sugerida sube a Alta.'}
                </span>
              </span>
            </label>

            <div className="campo">
              <span className="campo__etiqueta">Evidencias (opcional)</span>
              <label className="zona-archivos">
                <ImagePlus size={26} aria-hidden />
                <strong>Adjunta fotos o un PDF</strong>
                <input
                  ref={inputArchivos}
                  type="file"
                  className="solo-lector"
                  accept="image/jpeg,image/png,application/pdf"
                  multiple
                  onChange={(e) => {
                    agregarArchivos([...e.target.files])
                    e.target.value = ''
                  }}
                />
              </label>
              <span className="campo__ayuda">JPG, PNG o PDF · hasta {MAX_EVIDENCIAS} archivos de 5 MB</span>
              {errores.archivos && <span className="campo__error">{errores.archivos}</span>}
              {archivos.length > 0 && (
                <div className="miniaturas">
                  {archivos.map((a, i) => (
                    <div key={a.archivo.name + i} className="miniatura">
                      <div className="miniatura__vista">{a.url ? <img src={a.url} alt={`Vista previa de ${a.archivo.name}`} /> : <FileText size={26} aria-hidden />}</div>
                      <div className="miniatura__nombre">{a.archivo.name}</div>
                      <button type="button" className="miniatura__quitar" onClick={() => quitarArchivo(i)} aria-label={`Quitar ${a.archivo.name}`}>
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="acciones-formulario">
              <Boton variante="secundario" icono={ArrowLeft} onClick={() => irA(0)}>
                Atrás
              </Boton>
              <Boton onClick={continuarDetalles}>
                Continuar <ArrowRight size={18} aria-hidden />
              </Boton>
            </div>
          </div>
        )}

        {paso === 2 && categoria && (
          <div className="pila">
            {errorEnvio && !Object.keys(errorEnvio.errores).length && (
              <Alerta tipo="error" titulo="No pudimos registrar tu solicitud">
                {errorEnvio.message} Tus datos siguen aquí; puedes intentarlo de nuevo.
              </Alerta>
            )}
            <dl style={{ margin: 0 }}>
              <div className="resumen-bloque">
                <div>
                  <dt>Qué necesitas</dt>
                  <dd>
                    {categoria.nombre} · atiende {categoria.area.nombre}
                  </dd>
                </div>
                <button type="button" className="btn btn--fantasma btn--s" onClick={() => irA(0)}>
                  <Pencil size={14} aria-hidden /> Editar
                </button>
              </div>
              <div className="resumen-bloque">
                <div>
                  <dt>Ubicación</dt>
                  <dd>
                    {nombreUbicacion()}
                    {datos.referencia && ` · ${datos.referencia}`}
                  </dd>
                </div>
                <button type="button" className="btn btn--fantasma btn--s" onClick={() => irA(1)}>
                  <Pencil size={14} aria-hidden /> Editar
                </button>
              </div>
              <div className="resumen-bloque">
                <div>
                  <dt>Descripción</dt>
                  <dd>{datos.descripcion}</dd>
                </div>
                <button type="button" className="btn btn--fantasma btn--s" onClick={() => irA(1)}>
                  <Pencil size={14} aria-hidden /> Editar
                </button>
              </div>
              <div className="resumen-bloque">
                <div>
                  <dt>Evidencias</dt>
                  <dd>{archivos.length ? archivos.map((a) => a.archivo.name).join(', ') : 'Sin evidencias'}</dd>
                </div>
              </div>
              <div className="resumen-bloque">
                <div>
                  <dt>Prioridad sugerida</dt>
                  <dd className="fila" style={{ gap: 8 }}>
                    <InsigniaPrioridad prioridad={prioridadSugerida} />
                    <span className="texto-suave texto-s">
                      Plazo de atención: {prioridadSugerida?.plazoHoras} h
                    </span>
                  </dd>
                  {esUrgente && (
                    <dd className="fila texto-s" style={{ gap: 6, marginTop: 6 }}>
                      <Zap size={16} aria-hidden /> Al registrarla se asigna de inmediato al técnico disponible con menos carga.
                    </dd>
                  )}
                </div>
              </div>
            </dl>
            <div className="acciones-formulario">
              <Boton variante="secundario" icono={ArrowLeft} onClick={() => irA(1)} disabled={enviando}>
                Atrás
              </Boton>
              <Boton tamano="l" icono={Send} cargando={enviando} textoCargando="Registrando…" onClick={enviar}>
                Registrar solicitud
              </Boton>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

import { Bot, SendHorizontal, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { asistenteApi } from '../../api/servicios'
import { useSesion } from '../../app/sesion'
import '../../styles/asistente.css'

const MAXIMO = 500

const SUGERENCIAS = {
  SOLICITANTE: ['¿Cómo van mis solicitudes?', '¿Cómo registro una solicitud?', '¿Cuáles son los plazos?'],
  TECNICO: ['¿Qué tengo pendiente?', '¿Tengo solicitudes vencidas?', '¿Cuáles son los plazos?'],
  SUPERVISOR: ['¿Cuántas hay por evaluar?', '¿Hay solicitudes vencidas?', '¿Cómo funciona el cierre automático?'],
  ADMINISTRADOR: ['¿Hay solicitudes vencidas?', '¿Qué significan los estados?', '¿Cuáles son los plazos?'],
}

/** C-07 Asistente (HU-40): botón flotante y panel de conversación. La conversación vive solo en esta pestaña. */
export function Asistente() {
  const { usuario } = useSesion()
  const [abierto, setAbierto] = useState(false)
  const [mensajes, setMensajes] = useState([])
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const entrada = useRef(null)
  const final = useRef(null)
  const boton = useRef(null)

  useEffect(() => {
    if (abierto) entrada.current?.focus()
  }, [abierto])

  useEffect(() => {
    final.current?.scrollIntoView({ block: 'end' })
  }, [mensajes, enviando])

  const cerrar = () => {
    setAbierto(false)
    boton.current?.focus()
  }

  const enviar = async (pregunta) => {
    const mensaje = pregunta.trim()
    if (!mensaje || enviando) return
    // Al servidor solo viajan los últimos turnos; el resto del contexto lo arma él con los permisos del usuario
    const historial = mensajes.filter((m) => !m.error).slice(-8).map(({ rol, texto: t }) => ({ rol, texto: t }))
    setMensajes((ms) => [...ms, { rol: 'usuario', texto: mensaje }])
    setTexto('')
    setEnviando(true)
    try {
      const r = await asistenteApi.preguntar(mensaje, historial)
      setMensajes((ms) => [...ms, { rol: 'asistente', texto: r.respuesta, enlaces: r.enlaces }])
    } catch (error) {
      setMensajes((ms) => [...ms, { rol: 'asistente', texto: error.errores?.mensaje || error.message, error: true }])
    } finally {
      setEnviando(false)
      entrada.current?.focus()
    }
  }

  const alEnviar = (e) => {
    e.preventDefault()
    enviar(texto)
  }

  return (
    <>
      <button
        ref={boton}
        type="button"
        className="asistente-boton"
        onClick={() => setAbierto((a) => !a)}
        aria-expanded={abierto}
        aria-controls="asistente-panel"
        aria-label={abierto ? 'Cerrar el asistente' : 'Abrir el asistente'}
      >
        {abierto ? <X size={24} aria-hidden /> : <Sparkles size={24} aria-hidden />}
      </button>

      {abierto && (
        <section
          id="asistente-panel"
          className="asistente"
          role="dialog"
          aria-label="Asistente de SIGSU-SM"
          onKeyDown={(e) => e.key === 'Escape' && cerrar()}
        >
          <header className="asistente__cabecera">
            <span className="asistente__avatar" aria-hidden>
              <Bot size={20} />
            </span>
            <h2>Asistente</h2>
            <button type="button" className="asistente__cerrar" onClick={cerrar} aria-label="Cerrar el asistente">
              <X size={18} aria-hidden />
            </button>
          </header>

          <div className="asistente__mensajes" role="log" aria-live="polite">
            {mensajes.length === 0 && (
              <div className="asistente__inicio">
                <p>Hola, {usuario.nombres}. ¿En qué te ayudo?</p>
                <div className="asistente__sugerencias">
                  {(SUGERENCIAS[usuario.rol] || []).map((s) => (
                    <button key={s} type="button" className="asistente__sugerencia" onClick={() => enviar(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {mensajes.map((m, i) => (
              <div key={i} className={`burbuja burbuja--${m.rol} ${m.error ? 'burbuja--error' : ''}`}>
                <p>{m.texto}</p>
                {m.enlaces?.length > 0 && (
                  <div className="burbuja__enlaces">
                    {m.enlaces.map((e) => (
                      <Link key={e.ruta} to={e.ruta} className="burbuja__enlace" onClick={() => setAbierto(false)}>
                        {e.texto}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {enviando && (
              <div className="burbuja burbuja--asistente burbuja--escribiendo">
                <span className="solo-lector">El asistente está escribiendo</span>
                <span aria-hidden />
                <span aria-hidden />
                <span aria-hidden />
              </div>
            )}
            <div ref={final} />
          </div>

          <form className="asistente__formulario" onSubmit={alEnviar}>
            <label className="solo-lector" htmlFor="asistente-entrada">
              Escribe tu pregunta
            </label>
            <input
              id="asistente-entrada"
              ref={entrada}
              className="entrada"
              value={texto}
              maxLength={MAXIMO}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escribe tu pregunta"
              autoComplete="off"
            />
            <button type="submit" className="asistente__enviar" disabled={!texto.trim() || enviando} aria-label="Enviar">
              <SendHorizontal size={18} aria-hidden />
            </button>
          </form>
        </section>
      )}
    </>
  )
}

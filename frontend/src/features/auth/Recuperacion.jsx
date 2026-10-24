import { KeyRound, LoaderCircle, Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { authApi } from '../../api/servicios'
import { Boton } from '../../components/ui/Boton'
import { CampoContrasena, CampoTexto } from '../../components/ui/Campo'
import { Alerta } from '../../components/ui/Estados'
import { contrasena, correo, requerido, validar } from '../../utils/validaciones'

/** C-03 paso 1: pedir el enlace. La respuesta es neutra (no revela si el correo existe). */
export function Recuperar() {
  const [valor, setValor] = useState('')
  const [error, setError] = useState(null)
  const [mensaje, setMensaje] = useState(null)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    document.title = 'Recuperar contraseña · SIGSU-SM'
  }, [])

  const enviar = async (e) => {
    e.preventDefault()
    const err = correo(valor)
    setError(err)
    if (err) return
    setEnviando(true)
    try {
      const r = await authApi.recuperar(valor.trim())
      setMensaje(r.mensaje)
    } catch (ex) {
      setError(ex.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="acceso__tarjeta">
      <div className="acceso__encabezado">
        <h2>Recupera tu contraseña</h2>
      </div>
      {mensaje ? (
        <div className="pila">
          <Alerta tipo="exito">{mensaje}</Alerta>
          <Link to="/login" className="btn btn--acceso btn--l btn--bloque" style={{ textDecoration: 'none' }}>
            Volver a iniciar sesión
          </Link>
        </div>
      ) : (
        <form className="formulario" onSubmit={enviar} noValidate>
          <CampoTexto
            etiqueta="Correo institucional"
            obligatorio
            ayuda="Te enviaremos un enlace válido por 30 minutos."
            type="email"
            autoComplete="email"
            value={valor}
            onChange={(e) => {
              setValor(e.target.value)
              setError(null)
            }}
            error={error}
          />
          <Boton type="submit" variante="acceso" tamano="l" bloque icono={Send} cargando={enviando} textoCargando="Enviando…">
            Enviar enlace
          </Boton>
        </form>
      )}
      <div className="acceso__enlaces">
        <Link to="/login">Volver a iniciar sesión</Link>
      </div>
    </div>
  )
}

/** C-03 paso 2: crear la nueva contraseña desde el enlace. */
export function Restablecer() {
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const [valores, setValores] = useState({ contrasena: '', confirmacion: '' })
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState(null)
  const [listo, setListo] = useState(null)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    document.title = 'Nueva contraseña · SIGSU-SM'
  }, [])

  const enviar = async (e) => {
    e.preventDefault()
    const encontrados = validar(valores, {
      contrasena,
      confirmacion: [requerido('Repite la contraseña.'), (v, t) => (v !== t.contrasena ? 'Las contraseñas no coinciden.' : null)],
    })
    setErrores(encontrados)
    if (Object.keys(encontrados).length) return
    setEnviando(true)
    try {
      const r = await authApi.restablecer(token, valores.contrasena)
      setListo(r.mensaje)
    } catch (ex) {
      setErrorServidor(ex)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="acceso__tarjeta">
      <div className="acceso__encabezado">
        <h2>Crea una nueva contraseña</h2>
      </div>
      {listo ? (
        <div className="pila">
          <Alerta tipo="exito">{listo}</Alerta>
          <Link to="/login" className="btn btn--acceso btn--l btn--bloque" style={{ textDecoration: 'none' }}>
            Iniciar sesión
          </Link>
        </div>
      ) : (
        <form className="formulario" onSubmit={enviar} noValidate>
          {(!token || errorServidor) && (
            <Alerta tipo="error" accion={<Link to="/recuperar">Pedir otro enlace</Link>}>
              {errorServidor?.message || 'El enlace no es válido. Solicita uno nuevo.'}
            </Alerta>
          )}
          <CampoContrasena
            etiqueta="Nueva contraseña"
            obligatorio
            ayuda="Mínimo 8 caracteres."
            autoComplete="new-password"
            value={valores.contrasena}
            onChange={(e) => setValores((v) => ({ ...v, contrasena: e.target.value }))}
            error={errores.contrasena}
          />
          <CampoContrasena
            etiqueta="Repite la contraseña"
            obligatorio
            autoComplete="new-password"
            value={valores.confirmacion}
            onChange={(e) => setValores((v) => ({ ...v, confirmacion: e.target.value }))}
            error={errores.confirmacion}
          />
          <Boton type="submit" variante="acceso" tamano="l" bloque icono={KeyRound} cargando={enviando} textoCargando="Guardando…" disabled={!token}>
            Guardar contraseña
          </Boton>
        </form>
      )}
    </div>
  )
}

/** Verificación del correo al abrir el enlace del correo de bienvenida. */
export function VerificarCorreo() {
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const [estado, setEstado] = useState({ cargando: true, mensaje: null, error: null })
  const enviado = useRef(false)

  useEffect(() => {
    document.title = 'Confirmar correo · SIGSU-SM'
    if (enviado.current) return
    enviado.current = true
    authApi
      .verificarCorreo(token)
      .then((r) => setEstado({ cargando: false, mensaje: r.mensaje, error: null }))
      .catch((e) => setEstado({ cargando: false, mensaje: null, error: e.message }))
  }, [token])

  return (
    <div className="acceso__tarjeta">
      <div className="acceso__encabezado">
        <h2>Confirmación de correo</h2>
      </div>
      {estado.cargando ? (
        <p className="fila" role="status">
          <LoaderCircle className="girar" size={20} aria-hidden /> Confirmando tu correo…
        </p>
      ) : (
        <div className="pila">
          <Alerta tipo={estado.error ? 'error' : 'exito'}>{estado.error || estado.mensaje}</Alerta>
          <Link to="/login" className="btn btn--acceso btn--l btn--bloque" style={{ textDecoration: 'none' }}>
            Ir a iniciar sesión
          </Link>
        </div>
      )}
    </div>
  )
}

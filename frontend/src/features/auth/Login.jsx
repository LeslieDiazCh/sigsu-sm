import { LogIn, MailCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { authApi } from '../../api/servicios'
import { useSesion } from '../../app/sesion'
import { Boton } from '../../components/ui/Boton'
import { CampoContrasena, CampoTexto } from '../../components/ui/Campo'
import { Alerta } from '../../components/ui/Estados'
import { inicioDeRol } from '../../utils/dominio'
import { correo, requerido, validar } from '../../utils/validaciones'

const REGLAS = { correo: correo, contrasena: requerido('Ingresa tu contraseña.') }

/** C-01 Iniciar sesión. */
export function Login() {
  const { iniciarSesion, expirada } = useSesion()
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const [valores, setValores] = useState({ correo: '', contrasena: '' })
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [reenviado, setReenviado] = useState(false)

  useEffect(() => {
    document.title = 'Iniciar sesión · SIGSU-SM'
  }, [])

  const cambiar = (e) => {
    const { name, value } = e.target
    setValores((v) => ({ ...v, [name]: value }))
    if (errores[name]) setErrores((er) => ({ ...er, [name]: undefined }))
  }

  const alSalir = (e) => {
    const { name } = e.target
    if (!valores[name]) return
    const error = validar(valores, { [name]: REGLAS[name] })[name]
    setErrores((er) => ({ ...er, [name]: error }))
  }

  const enviar = async (e) => {
    e.preventDefault()
    const encontrados = validar(valores, REGLAS)
    setErrores(encontrados)
    setErrorServidor(null)
    if (Object.keys(encontrados).length) return

    setEnviando(true)
    try {
      const usuario = await iniciarSesion(valores.correo.trim(), valores.contrasena)
      const destino = ubicacion.state?.desde?.pathname
      navegar(destino && destino !== '/login' ? destino : inicioDeRol(usuario.rol), { replace: true })
    } catch (error) {
      setErrorServidor(error)
      setValores((v) => ({ ...v, contrasena: '' }))
    } finally {
      setEnviando(false)
    }
  }

  const reenviar = async () => {
    await authApi.reenviarVerificacion(valores.correo.trim()).catch(() => {})
    setReenviado(true)
  }

  return (
    <div className="acceso__tarjeta">
      <div className="acceso__encabezado">
        <h2>Bienvenido(a)</h2>
      </div>

      <form className="formulario" onSubmit={enviar} noValidate>
        {expirada && !errorServidor && <Alerta tipo="info">Tu sesión terminó. Ingresa de nuevo para continuar.</Alerta>}
        {errorServidor && (
          <Alerta
            tipo="error"
            accion={
              errorServidor.codigo === 'CORREO_NO_VERIFICADO' &&
              !reenviado && (
                <Boton variante="secundario" tamano="s" icono={MailCheck} onClick={reenviar}>
                  Reenviar enlace
                </Boton>
              )
            }
          >
            {reenviado ? 'Te enviamos un nuevo enlace de confirmación. Revisa tu correo.' : errorServidor.message}
            {/* Regla de bloqueo (HU-01): se recuerda sin decir cuántos intentos quedan, para no revelar si el correo existe */}
            {errorServidor.codigo === 'CREDENCIALES' && (
              <span className="alerta__nota">Por seguridad, tras 3 intentos fallidos la cuenta se bloquea 15 minutos.</span>
            )}
          </Alerta>
        )}

        <CampoTexto
          etiqueta="Correo institucional"
          obligatorio
          name="correo"
          type="email"
          autoComplete="username"
          placeholder="nombre.apellido@unmsm.edu.pe"
          value={valores.correo}
          onChange={cambiar}
          onBlur={alSalir}
          error={errores.correo}
        />
        <CampoContrasena
          obligatorio
          name="contrasena"
          autoComplete="current-password"
          value={valores.contrasena}
          onChange={cambiar}
          error={errores.contrasena}
        />

        <Boton type="submit" variante="acceso" tamano="l" bloque icono={LogIn} cargando={enviando} textoCargando="Ingresando…">
          Ingresar
        </Boton>
      </form>

      <div className="acceso__enlaces">
        <Link to="/recuperar">¿Olvidaste tu contraseña?</Link>
        <Link to="/registro">Crear cuenta</Link>
      </div>
    </div>
  )
}

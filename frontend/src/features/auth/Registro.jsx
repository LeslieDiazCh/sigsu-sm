import { ArrowLeft, ArrowRight, MailCheck, UserPlus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { authApi } from '../../api/servicios'
import { Boton } from '../../components/ui/Boton'
import { CampoContrasena, CampoSelect, CampoTexto } from '../../components/ui/Campo'
import { Alerta } from '../../components/ui/Estados'
import { Pasos, Segmentado } from '../../components/ui/Navegacion'
import { DEPENDENCIAS, TIPOS_SOLICITANTE } from '../../utils/dominio'
import { contrasena, correoInstitucional, requerido, validar } from '../../utils/validaciones'

const REGLAS = {
  nombres: requerido('Ingresa tus nombres.'),
  apellidos: requerido('Ingresa tus apellidos.'),
  tipoSolicitante: requerido('Indica si eres estudiante, docente o personal administrativo.'),
  dependencia: requerido('Selecciona tu facultad o dependencia.'),
  correo: correoInstitucional,
  contrasena: contrasena,
  confirmacion: [requerido('Repite la contraseña.'), (v, todos) => (v !== todos.contrasena ? 'Las contraseñas no coinciden.' : null)],
}

const PASOS = ['Tus datos', 'Tu acceso']
const CAMPOS_PASO = [
  ['tipoSolicitante', 'nombres', 'apellidos', 'dependencia'],
  ['correo', 'contrasena', 'confirmacion'],
]

const reglasDe = (paso) => Object.fromEntries(CAMPOS_PASO[paso].map((c) => [c, REGLAS[c]]))

const INICIAL = { nombres: '', apellidos: '', tipoSolicitante: 'ESTUDIANTE', dependencia: '', correo: '', contrasena: '', confirmacion: '' }

/** C-02 Crear cuenta: solo solicitantes. El avatar se asigna al azar y se cambia luego desde el perfil. */
export function Registro() {
  const [paso, setPaso] = useState(0)
  const [valores, setValores] = useState(INICIAL)
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [listo, setListo] = useState(null)

  useEffect(() => {
    document.title = 'Crear cuenta · SIGSU-SM'
  }, [])

  const cambiar = (e) => {
    const { name, value } = e.target
    setValores((v) => ({ ...v, [name]: value }))
    if (errores[name]) setErrores((er) => ({ ...er, [name]: undefined }))
  }

  const alSalir = (e) => {
    const { name } = e.target
    if (!valores[name]) return
    setErrores((er) => ({ ...er, [name]: validar(valores, { [name]: REGLAS[name] })[name] }))
  }

  const enviar = async (e) => {
    e.preventDefault()
    const encontrados = validar(valores, reglasDe(paso))
    setErrores(encontrados)
    setErrorServidor(null)
    if (Object.keys(encontrados).length) return
    if (paso === 0) {
      setPaso(1)
      return
    }
    setEnviando(true)
    try {
      const { confirmacion: _omitida, ...datos } = valores
      const r = await authApi.registro({ ...datos, correo: datos.correo.trim() })
      setListo(r.mensaje)
    } catch (error) {
      setErrorServidor(error)
      setErrores((er) => ({ ...er, ...error.errores }))
      if (CAMPOS_PASO[0].some((c) => error.errores?.[c])) setPaso(0)
    } finally {
      setEnviando(false)
    }
  }

  if (listo) {
    return (
      <div className="acceso__tarjeta">
        <div className="acceso__encabezado">
          <h2>Revisa tu correo</h2>
          <p>Te enviamos un enlace a {valores.correo.trim()}.</p>
        </div>
        <div className="pila">
          <Alerta tipo="exito" titulo="¡Cuenta creada!">
            {listo}
          </Alerta>
          <Link to="/login" className="btn btn--acceso btn--l btn--bloque" style={{ textDecoration: 'none' }}>
            <MailCheck size={18} aria-hidden /> Ir a iniciar sesión
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="acceso__tarjeta acceso__tarjeta--ancha">
      <div className="acceso__encabezado">
        <h2>Crea tu cuenta</h2>
      </div>

      <Pasos pasos={PASOS} actual={paso} />

      <form className="formulario" onSubmit={enviar} noValidate>
        {errorServidor && !Object.keys(errorServidor.errores).length && <Alerta tipo="error">{errorServidor.message}</Alerta>}

        {paso === 0 ? (
          <>
            <div className="campo">
              <span className="campo__etiqueta" id="tipo-etiqueta">
                Soy<span className="campo__obligatorio" aria-hidden>*</span>
              </span>
              <Segmentado
                etiqueta="Tipo de solicitante"
                valor={valores.tipoSolicitante}
                alCambiar={(v) => setValores((x) => ({ ...x, tipoSolicitante: v }))}
                opciones={Object.entries(TIPOS_SOLICITANTE).map(([valor, texto]) => ({ valor, texto }))}
              />
            </div>

            <div className="formulario__fila">
              <CampoTexto etiqueta="Nombres" obligatorio name="nombres" autoComplete="given-name" value={valores.nombres} onChange={cambiar} onBlur={alSalir} error={errores.nombres} />
              <CampoTexto etiqueta="Apellidos" obligatorio name="apellidos" autoComplete="family-name" value={valores.apellidos} onChange={cambiar} onBlur={alSalir} error={errores.apellidos} />
            </div>

            <CampoSelect
              etiqueta="Facultad o dependencia"
              obligatorio
              name="dependencia"
              value={valores.dependencia}
              onChange={cambiar}
              onBlur={alSalir}
              error={errores.dependencia}
              opciones={DEPENDENCIAS.map((d) => ({ valor: d, texto: d }))}
            />

            <Boton type="submit" variante="acceso" tamano="l" bloque icono={ArrowRight}>
              Continuar
            </Boton>
          </>
        ) : (
          <>
            <CampoTexto
              etiqueta="Correo institucional"
              obligatorio
              name="correo"
              type="email"
              autoComplete="email"
              placeholder="nombre.apellido@unmsm.edu.pe"
            ayuda="Te enviaremos un enlace para confirmarlo."
              value={valores.correo}
              onChange={cambiar}
              onBlur={alSalir}
              error={errores.correo}
            />

            <div className="formulario__fila">
              <CampoContrasena obligatorio name="contrasena" ayuda="Mínimo 8 caracteres." autoComplete="new-password" value={valores.contrasena} onChange={cambiar} onBlur={alSalir} error={errores.contrasena} />
              <CampoContrasena etiqueta="Repite la contraseña" obligatorio name="confirmacion" autoComplete="new-password" value={valores.confirmacion} onChange={cambiar} onBlur={alSalir} error={errores.confirmacion} />
            </div>

            <div className="acceso__acciones">
              <Boton variante="secundario" tamano="l" icono={ArrowLeft} onClick={() => setPaso(0)}>
                Atrás
              </Boton>
              <Boton type="submit" variante="acceso" tamano="l" bloque icono={UserPlus} cargando={enviando} textoCargando="Creando cuenta…">
                Crear cuenta
              </Boton>
            </div>
          </>
        )}
      </form>

      <p className="acceso__legal">
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </div>
  )
}

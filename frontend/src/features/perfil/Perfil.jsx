import { KeyRound, RefreshCw, Save } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { perfilApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { useSesion } from '../../app/sesion'
import { Avatar, ESTILOS_AVATAR } from '../../components/ui/Avatar'
import { Boton } from '../../components/ui/Boton'
import { CampoContrasena, CampoTexto } from '../../components/ui/Campo'
import { Alerta } from '../../components/ui/Estados'
import { useToast } from '../../components/ui/Toast'
import { ROLES, TIPOS_SOLICITANTE } from '../../utils/dominio'
import { contrasena, requerido, validar } from '../../utils/validaciones'

function semillas(n) {
  return Array.from({ length: n }, () => Math.random().toString(36).slice(2, 10))
}

/** C-04 Mi perfil: datos, avatar de dibujo (se elige de una galería) y cambio de contraseña. */
export function Perfil() {
  const { usuario, actualizarUsuario } = useSesion()
  const toast = useToast()
  const [telefono, setTelefono] = useState(usuario.telefono || '')
  const [guardandoTel, setGuardandoTel] = useState(false)
  const [estilo, setEstilo] = useState(usuario.avatar.estilo)
  const [lote, setLote] = useState(() => semillas(11))
  const [elegido, setElegido] = useState(usuario.avatar.semilla)
  const [guardandoAvatar, setGuardandoAvatar] = useState(false)
  const [claves, setClaves] = useState({ actual: '', nueva: '', confirmacion: '' })
  const [erroresClave, setErroresClave] = useState({})
  const [guardandoClave, setGuardandoClave] = useState(false)

  useEffect(() => {
    document.title = 'Mi perfil · SIGSU-SM'
    if (window.location.hash === '#avatar') document.getElementById('avatar')?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const opciones = useMemo(() => [usuario.avatar.semilla, ...lote], [usuario.avatar.semilla, lote])

  const guardarTelefono = async (e) => {
    e.preventDefault()
    setGuardandoTel(true)
    try {
      actualizarUsuario(await perfilApi.actualizar({ telefono }))
      toast.exito('Datos actualizados.')
    } catch (er) {
      toast.error(er.errores?.telefono || er.message)
    } finally {
      setGuardandoTel(false)
    }
  }

  const guardarAvatar = async () => {
    setGuardandoAvatar(true)
    try {
      actualizarUsuario(await perfilApi.cambiarAvatar(estilo, elegido))
      toast.exito('¡Avatar actualizado!')
    } catch (er) {
      toast.error(er.message)
    } finally {
      setGuardandoAvatar(false)
    }
  }

  const cambiarClave = async (e) => {
    e.preventDefault()
    const encontrados = validar(claves, {
      actual: requerido('Ingresa tu contraseña actual.'),
      nueva: contrasena,
      confirmacion: [requerido('Repite la nueva contraseña.'), (v, t) => (v !== t.nueva ? 'Las contraseñas no coinciden.' : null)],
    })
    setErroresClave(encontrados)
    if (Object.keys(encontrados).length) return
    setGuardandoClave(true)
    try {
      await perfilApi.cambiarContrasena(claves.actual, claves.nueva)
      setClaves({ actual: '', nueva: '', confirmacion: '' })
      actualizarUsuario({ ...usuario, contrasenaTemporal: false })
      toast.exito('Tu contraseña fue actualizada.')
    } catch (er) {
      setErroresClave(er.errores && Object.keys(er.errores).length ? er.errores : { actual: er.message })
    } finally {
      setGuardandoClave(false)
    }
  }

  const cambioPendiente = estilo !== usuario.avatar.estilo || elegido !== usuario.avatar.semilla

  return (
    <div className="pila pila--l" style={{ maxWidth: 920 }}>
      <Encabezado titulo="Mi perfil" />

      {usuario.contrasenaTemporal && (
        <Alerta tipo="aviso" titulo="Tu contraseña es temporal">
          Cámbiala ahora para proteger tu cuenta.
        </Alerta>
      )}

      <section className="tarjeta pila">
        <div className="perfil-cabecera">
          <Avatar avatar={usuario.avatar} nombre={usuario.nombreCompleto} tamano={84} />
          <div>
            <h2>{usuario.nombreCompleto}</h2>
            <p className="texto-suave">
              {ROLES[usuario.rol]}
              {usuario.tipoSolicitante && ` · ${TIPOS_SOLICITANTE[usuario.tipoSolicitante]}`}
              {usuario.dependencia && ` · ${usuario.dependencia}`}
            </p>
            {usuario.areas.length > 0 && <p className="texto-s texto-suave">Áreas: {usuario.areas.map((a) => a.nombre).join(', ')}</p>}
          </div>
        </div>
        <form className="formulario__fila" onSubmit={guardarTelefono} noValidate style={{ alignItems: 'end' }}>
          <CampoTexto etiqueta="Correo institucional" value={usuario.correo} readOnly ayuda="Para cambiarlo, comunícate con el administrador." />
          <div className="fila" style={{ alignItems: 'flex-end', flexWrap: 'nowrap' }}>
            <div style={{ flex: 1 }}>
              <CampoTexto etiqueta="Teléfono o anexo" value={telefono} maxLength={30} onChange={(e) => setTelefono(e.target.value)} placeholder="Ej.: 619-7000 anexo 1234" />
            </div>
            <Boton type="submit" variante="secundario" icono={Save} cargando={guardandoTel}>
              Guardar
            </Boton>
          </div>
        </form>
      </section>

      <section className="tarjeta pila" id="avatar" aria-labelledby="t-avatar">
        <div className="tarjeta__cabecera" style={{ marginBottom: 0 }}>
          <h2 id="t-avatar" className="tarjeta__titulo">
            Tu avatar
          </h2>
          <Boton variante="fantasma" tamano="s" icono={RefreshCw} onClick={() => setLote(semillas(11))}>
            Ver otros
          </Boton>
        </div>
        <div className="segmentado" role="group" aria-label="Estilo de avatar">
          {Object.entries(ESTILOS_AVATAR).map(([clave, def]) => (
            <button key={clave} type="button" className="segmentado__opcion" aria-pressed={estilo === clave} onClick={() => setEstilo(clave)}>
              {def.nombre}
            </button>
          ))}
        </div>
        <div className="galeria-avatares" role="group" aria-label="Elige un avatar">
          {opciones.map((semilla, i) => (
            <button key={semilla} type="button" className="avatar-opcion" aria-pressed={elegido === semilla} aria-label={`Avatar ${i + 1}`} onClick={() => setElegido(semilla)}>
              <Avatar avatar={{ estilo, semilla }} tamano={60} />
            </button>
          ))}
        </div>
        <div>
          <Boton icono={Save} disabled={!cambioPendiente} cargando={guardandoAvatar} onClick={guardarAvatar}>
            Guardar avatar
          </Boton>
        </div>
      </section>

      <section className="tarjeta" aria-labelledby="t-clave">
        <h2 id="t-clave" className="tarjeta__titulo" style={{ marginBottom: 16 }}>
          Cambiar contraseña
        </h2>
        <form className="formulario" onSubmit={cambiarClave} noValidate>
          <CampoContrasena etiqueta="Contraseña actual" obligatorio autoComplete="current-password" value={claves.actual} onChange={(e) => setClaves((c) => ({ ...c, actual: e.target.value }))} error={erroresClave.actual} />
          <div className="formulario__fila">
            <CampoContrasena etiqueta="Nueva contraseña" obligatorio ayuda="Mínimo 8 caracteres." autoComplete="new-password" value={claves.nueva} onChange={(e) => setClaves((c) => ({ ...c, nueva: e.target.value }))} error={erroresClave.nueva} />
            <CampoContrasena etiqueta="Repite la nueva contraseña" obligatorio autoComplete="new-password" value={claves.confirmacion} onChange={(e) => setClaves((c) => ({ ...c, confirmacion: e.target.value }))} error={erroresClave.confirmacion} />
          </div>
          <div>
            <Boton type="submit" icono={KeyRound} cargando={guardandoClave} textoCargando="Guardando…">
              Cambiar contraseña
            </Boton>
          </div>
        </form>
      </section>
    </div>
  )
}

import { Check, Copy, KeyRound, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { adminApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { useSesion } from '../../app/sesion'
import { Avatar } from '../../components/ui/Avatar'
import { Boton } from '../../components/ui/Boton'
import { CampoSelect, CampoTexto } from '../../components/ui/Campo'
import { Alerta, ErrorCarga, EsqueletoLista } from '../../components/ui/Estados'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../components/ui/Toast'
import { useCatalogos } from '../../hooks/useCatalogos'
import { DEPENDENCIAS, ROLES, TIPOS_SOLICITANTE } from '../../utils/dominio'
import { fechaHora } from '../../utils/fechas'
import { correoInstitucional, requerido, validar } from '../../utils/validaciones'
import { BotonActivar } from './comun'
import { InsigniaCuenta } from './Usuarios'

const VACIO = { nombres: '', apellidos: '', correo: '', rol: 'TECNICO', tipoSolicitante: '', dependencia: '', telefono: '', areaIds: [] }

/** Muestra la contraseña temporal una sola vez, con botón copiar. */
function ModalTemporal({ datos, alCerrar }) {
  const [copiada, setCopiada] = useState(false)
  return (
    <Modal
      abierto={!!datos}
      alCerrar={alCerrar}
      titulo="Contraseña temporal"
      descripcion="Entrégala de forma segura. Solo se muestra esta vez; al ingresar, el sistema le pedirá cambiarla."
      acciones={<Boton onClick={alCerrar}>Entendido</Boton>}
    >
      {datos && (
        <div className="pila">
          <p>
            Cuenta: <strong>{datos.usuario.correo}</strong>
          </p>
          <div className="confirmacion__codigo mono" style={{ justifyContent: 'space-between', margin: 0 }}>
            <span>{datos.contrasenaTemporal}</span>
            <button
              type="button"
              className="btn btn--fantasma btn--icono"
              aria-label="Copiar contraseña"
              onClick={() => navigator.clipboard.writeText(datos.contrasenaTemporal).then(() => setCopiada(true))}
            >
              {copiada ? <Check size={20} /> : <Copy size={20} />}
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}

/** A-02 Crear o editar usuario. */
export function UsuarioFormulario() {
  const { id } = useParams()
  const esNuevo = !id
  const navegar = useNavigate()
  const toast = useToast()
  const { usuario: yo } = useSesion()
  const catalogos = useCatalogos()
  const [original, setOriginal] = useState(null)
  const [valores, setValores] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [errorCarga, setErrorCarga] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [temporal, setTemporal] = useState(null)
  const [confirmarReset, setConfirmarReset] = useState(false)

  useEffect(() => {
    document.title = `${esNuevo ? 'Nuevo usuario' : 'Editar usuario'} · SIGSU-SM`
    if (esNuevo) return
    adminApi
      .usuario(id)
      .then((u) => {
        setOriginal(u)
        setValores({
          nombres: u.nombres,
          apellidos: u.apellidos,
          correo: u.correo,
          rol: u.rol,
          tipoSolicitante: u.tipoSolicitante || '',
          dependencia: u.dependencia || '',
          telefono: u.telefono || '',
          areaIds: u.areas.map((a) => a.id),
        })
      })
      .catch(setErrorCarga)
  }, [id, esNuevo])

  const cambiar = (campo) => (e) => {
    setValores((v) => ({ ...v, [campo]: e.target.value }))
    setErrores((x) => ({ ...x, [campo]: undefined }))
  }

  const alternarArea = (areaId) => {
    setErrores((x) => ({ ...x, areaIds: undefined }))
    setValores((v) =>
      v.rol === 'TECNICO'
        ? { ...v, areaIds: [areaId] }
        : { ...v, areaIds: v.areaIds.includes(areaId) ? v.areaIds.filter((x) => x !== areaId) : [...v.areaIds, areaId] },
    )
  }

  const guardar = async (e) => {
    e.preventDefault()
    const reglas = {
      nombres: requerido('Ingresa los nombres.'),
      apellidos: requerido('Ingresa los apellidos.'),
      correo: correoInstitucional,
      areaIds: (v, t) =>
        t.rol === 'TECNICO' && v.length !== 1
          ? 'Un técnico pertenece a exactamente un área.'
          : t.rol === 'SUPERVISOR' && v.length === 0
            ? 'Elige al menos un área para el supervisor.'
            : null,
      tipoSolicitante: (v, t) => (t.rol === 'SOLICITANTE' && !v ? 'Indica si es estudiante, docente o personal administrativo.' : null),
    }
    const encontrados = validar(valores, reglas)
    setErrores(encontrados)
    if (Object.keys(encontrados).length) return
    const datos = {
      ...valores,
      correo: valores.correo.trim(),
      tipoSolicitante: valores.rol === 'SOLICITANTE' ? valores.tipoSolicitante : null,
      areaIds: ['TECNICO', 'SUPERVISOR'].includes(valores.rol) ? valores.areaIds : [],
    }
    setEnviando(true)
    try {
      if (esNuevo) {
        setTemporal(await adminApi.crearUsuario(datos))
      } else {
        setOriginal(await adminApi.editarUsuario(id, datos))
        toast.exito('Usuario actualizado.')
      }
    } catch (ex) {
      if (Object.keys(ex.errores).length) setErrores(ex.errores)
      else toast.error(ex.message)
    } finally {
      setEnviando(false)
    }
  }

  const restablecer = async () => {
    try {
      setTemporal(await adminApi.restablecerContrasena(id))
      setConfirmarReset(false)
    } catch (ex) {
      toast.error(ex.message)
    }
  }

  if (errorCarga) return <ErrorCarga error={errorCarga} />
  if (!esNuevo && !original) return <EsqueletoLista filas={6} />

  const esYo = original?.id === yo.id
  const conAreas = ['TECNICO', 'SUPERVISOR'].includes(valores.rol)

  return (
    <div className="pila pila--l" style={{ maxWidth: 960 }}>
      <Encabezado
        titulo={esNuevo ? 'Nuevo usuario' : original.nombreCompleto}
        migas={[{ texto: 'Usuarios', a: '/admin/usuarios' }, { texto: esNuevo ? 'Nuevo' : original.nombreCompleto }]}
        acciones={
          !esNuevo && (
            <>
              <Boton variante="secundario" icono={KeyRound} onClick={() => setConfirmarReset(true)}>
                Restablecer contraseña
              </Boton>
              {!esYo && original.estado !== 'PENDIENTE_VERIFICACION' && (
                <BotonActivar
                  activo={original.estado === 'ACTIVO'}
                  nombre={original.nombreCompleto}
                  efecto="No podrá ingresar al sistema. Su historial se conserva."
                  alCambiar={async (activo) => setOriginal(await adminApi.estadoUsuario(id, activo))}
                />
              )}
            </>
          )
        }
      />

      {!esNuevo && (
        <div className="tarjeta perfil-cabecera">
          <Avatar avatar={original.avatar} nombre={original.nombreCompleto} tamano={64} />
          <div className="pila" style={{ gap: 6 }}>
            <span className="fila">
              <InsigniaCuenta estado={original.estado} />
              {original.contrasenaTemporal && <span className="insignia insignia--por-vencer">Contraseña temporal</span>}
            </span>
            <span className="texto-s texto-suave">
              Creado el {fechaHora(original.creadoEn)} · Último acceso: {original.ultimoAcceso ? fechaHora(original.ultimoAcceso) : 'nunca'}
            </span>
          </div>
        </div>
      )}

      {esYo && <Alerta tipo="info">Es tu propia cuenta: no puedes cambiar tu rol ni desactivarla.</Alerta>}

      <form className="tarjeta formulario" onSubmit={guardar} noValidate>
        <div className="formulario__fila">
          <CampoTexto etiqueta="Nombres" obligatorio value={valores.nombres} onChange={cambiar('nombres')} error={errores.nombres} />
          <CampoTexto etiqueta="Apellidos" obligatorio value={valores.apellidos} onChange={cambiar('apellidos')} error={errores.apellidos} />
        </div>
        <div className="formulario__fila">
          <CampoTexto etiqueta="Correo institucional" obligatorio type="email" value={valores.correo} onChange={cambiar('correo')} error={errores.correo} />
          <CampoSelect
            etiqueta="Rol"
            obligatorio
            value={valores.rol}
            onChange={(e) => {
              cambiar('rol')(e)
              setValores((v) => ({ ...v, areaIds: e.target.value === 'TECNICO' ? v.areaIds.slice(0, 1) : v.areaIds }))
            }}
            disabled={esYo}
            error={errores.rol}
            placeholder="Elige el rol"
            opciones={Object.entries(ROLES).map(([valor, texto]) => ({ valor, texto }))}
          />
        </div>

        {valores.rol === 'SOLICITANTE' && (
          <CampoSelect
            etiqueta="Tipo de solicitante"
            obligatorio
            value={valores.tipoSolicitante}
            onChange={cambiar('tipoSolicitante')}
            error={errores.tipoSolicitante}
            opciones={Object.entries(TIPOS_SOLICITANTE).map(([valor, texto]) => ({ valor, texto }))}
          />
        )}

        {conAreas && (
          <fieldset className="campo" style={{ border: 0, margin: 0, padding: 0 }}>
            <legend className="campo__etiqueta" style={{ marginBottom: 8 }}>
              {valores.rol === 'TECNICO' ? 'Área (una)' : 'Áreas que supervisa'}
              <span className="campo__obligatorio" aria-hidden>
                *
              </span>
            </legend>
            <div className="categorias">
              {catalogos?.areas.map((a) => (
                <label key={a.id} className="casilla">
                  <input
                    type={valores.rol === 'TECNICO' ? 'radio' : 'checkbox'}
                    name="areas"
                    checked={valores.areaIds.includes(a.id)}
                    onChange={() => alternarArea(a.id)}
                  />
                  <span>{a.nombre}</span>
                </label>
              ))}
            </div>
            {errores.areaIds && <span className="campo__error">{errores.areaIds}</span>}
          </fieldset>
        )}

        <div className="formulario__fila">
          <CampoSelect
            etiqueta="Facultad o dependencia"
            value={valores.dependencia}
            onChange={cambiar('dependencia')}
            placeholder="Sin especificar"
            opciones={[...new Set([...DEPENDENCIAS, valores.dependencia].filter(Boolean))].map((d) => ({ valor: d, texto: d }))}
          />
          <CampoTexto etiqueta="Teléfono o anexo" value={valores.telefono} onChange={cambiar('telefono')} error={errores.telefono} />
        </div>

        <div className="acciones-formulario">
          <Boton variante="secundario" onClick={() => navegar('/admin/usuarios')}>
            Volver
          </Boton>
          <Boton type="submit" icono={Save} cargando={enviando} textoCargando="Guardando…">
            {esNuevo ? 'Crear usuario' : 'Guardar cambios'}
          </Boton>
        </div>
      </form>

      <Modal
        abierto={confirmarReset}
        alCerrar={() => setConfirmarReset(false)}
        titulo="Restablecer contraseña"
        descripcion="Se generará una contraseña temporal y la actual dejará de funcionar. También se desbloquea la cuenta si estaba bloqueada."
        acciones={
          <>
            <Boton variante="secundario" onClick={() => setConfirmarReset(false)}>
              Cancelar
            </Boton>
            <Boton variante="peligro" onClick={restablecer}>
              Generar contraseña temporal
            </Boton>
          </>
        }
      />
      <ModalTemporal
        datos={temporal}
        alCerrar={() => {
          const creado = esNuevo && temporal
          setTemporal(null)
          if (creado) navegar(`/admin/usuarios/${creado.usuario.id}`, { replace: true })
          else if (temporal) setOriginal(temporal.usuario)
        }}
      />
    </div>
  )
}

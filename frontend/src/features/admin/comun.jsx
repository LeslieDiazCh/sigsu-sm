import { CircleCheck, CircleOff, Power, PowerOff } from 'lucide-react'
import { useState } from 'react'
import { Boton } from '../../components/ui/Boton'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../components/ui/Toast'

/** Activo/Inactivo con icono y texto (nunca solo color). */
export function InsigniaActivo({ activo }) {
  return activo ? (
    <span className="insignia insignia--resuelta">
      <CircleCheck aria-hidden /> Activo
    </span>
  ) : (
    <span className="insignia insignia--cerrada">
      <CircleOff aria-hidden /> Inactivo
    </span>
  )
}

export function MuestraColor({ color }) {
  return (
    <span className="fila" style={{ gap: 8 }}>
      <span aria-hidden style={{ width: 18, height: 18, borderRadius: 6, background: color, border: '1px solid rgba(0,0,0,.08)' }} />
      <span className="mono texto-s">{color}</span>
    </span>
  )
}

/**
 * Activar / desactivar con confirmación (acción que afecta a otros usuarios).
 * Explica qué pasa al desactivar: lo usado no se borra, solo deja de ofrecerse.
 */
export function BotonActivar({ activo, nombre, alCambiar, efecto }) {
  const [abierto, setAbierto] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const toast = useToast()

  const confirmar = async () => {
    setEnviando(true)
    try {
      await alCambiar(!activo)
      toast.exito(`${nombre} quedó ${activo ? 'inactivo' : 'activo'}.`)
      setAbierto(false)
    } catch (e) {
      toast.error(e.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <Boton variante={activo ? 'fantasma' : 'secundario'} tamano="s" icono={activo ? PowerOff : Power} onClick={() => setAbierto(true)}>
        {activo ? 'Desactivar' : 'Activar'}
      </Boton>
      <Modal
        abierto={abierto}
        alCerrar={() => setAbierto(false)}
        titulo={`${activo ? 'Desactivar' : 'Activar'} “${nombre}”`}
        descripcion={
          activo
            ? efecto || 'Dejará de ofrecerse en los formularios. Lo que ya se registró con este valor se conserva.'
            : 'Volverá a estar disponible.'
        }
        acciones={
          <>
            <Boton variante="secundario" onClick={() => setAbierto(false)} disabled={enviando}>
              Cancelar
            </Boton>
            <Boton variante={activo ? 'peligro' : 'primario'} onClick={confirmar} cargando={enviando}>
              {activo ? 'Sí, desactivar' : 'Sí, activar'}
            </Boton>
          </>
        }
      />
    </>
  )
}

/** Formulario dentro de un modal: maneja envío, errores por campo y error general. */
export function useFormularioModal(inicial) {
  const [valores, setValores] = useState(inicial)
  const [errores, setErrores] = useState({})
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const cambiar = (campo) => (e) => {
    const v = e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e
    setValores((x) => ({ ...x, [campo]: v }))
    setErrores((x) => ({ ...x, [campo]: undefined }))
  }

  const enviar = async (accion) => {
    setEnviando(true)
    setError(null)
    try {
      return await accion(valores)
    } catch (e) {
      if (e.errores && Object.keys(e.errores).length) setErrores(e.errores)
      else setError(e.message)
      return null
    } finally {
      setEnviando(false)
    }
  }

  const reiniciar = (v) => {
    setValores(v)
    setErrores({})
    setError(null)
  }

  return { valores, errores, error, enviando, cambiar, enviar, reiniciar, setErrores }
}

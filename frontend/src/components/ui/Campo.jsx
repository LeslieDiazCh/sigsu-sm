import { CircleAlert, Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'

/**
 * Campo de formulario accesible: etiqueta visible asociada, marca de obligatorio,
 * ayuda y mensaje de error junto al campo (aria-describedby).
 */
export function Campo({ etiqueta, obligatorio, ayuda, error, contador, children, id: idExterno }) {
  const idGenerado = useId()
  const id = idExterno || idGenerado
  const idAyuda = ayuda ? `${id}-ayuda` : undefined
  const idError = error ? `${id}-error` : undefined
  const describedBy = [idAyuda, idError].filter(Boolean).join(' ') || undefined

  return (
    <div className="campo">
      <div className="campo__fila">
        <label className="campo__etiqueta" htmlFor={id}>
          {etiqueta}
          {obligatorio && (
            <span className="campo__obligatorio" aria-hidden>
              *
            </span>
          )}
        </label>
        {contador}
      </div>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy, 'aria-required': obligatorio || undefined })}
      {ayuda && !error && (
        <span id={idAyuda} className="campo__ayuda">
          {ayuda}
        </span>
      )}
      {error && (
        <span id={idError} className="campo__error">
          <CircleAlert size={16} aria-hidden /> {error}
        </span>
      )}
    </div>
  )
}

export function CampoTexto({ etiqueta, obligatorio, ayuda, error, ...props }) {
  return (
    <Campo etiqueta={etiqueta} obligatorio={obligatorio} ayuda={ayuda} error={error}>
      {(a11y) => <input className="entrada" {...a11y} {...props} />}
    </Campo>
  )
}

/** Contraseña con botón mostrar/ocultar (ejemplo del material del curso). */
export function CampoContrasena({ etiqueta = 'Contraseña', obligatorio, ayuda, error, ...props }) {
  const [visible, setVisible] = useState(false)
  return (
    <Campo etiqueta={etiqueta} obligatorio={obligatorio} ayuda={ayuda} error={error}>
      {(a11y) => (
        <div className="entrada-con-boton">
          <input className="entrada" type={visible ? 'text' : 'password'} {...a11y} {...props} />
          <button
            type="button"
            className="entrada-con-boton__boton"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={visible}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      )}
    </Campo>
  )
}

export function CampoSelect({ etiqueta, obligatorio, ayuda, error, opciones, placeholder = 'Selecciona una opción', ...props }) {
  return (
    <Campo etiqueta={etiqueta} obligatorio={obligatorio} ayuda={ayuda} error={error}>
      {(a11y) => (
        <select className="entrada" {...a11y} {...props}>
          <option value="">{placeholder}</option>
          {opciones.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.texto}
            </option>
          ))}
        </select>
      )}
    </Campo>
  )
}

export function CampoArea({ etiqueta, obligatorio, ayuda, error, maximo, value = '', ...props }) {
  const contador = maximo ? (
    <span className="campo__ayuda" aria-live="polite">
      {value.length}/{maximo}
    </span>
  ) : null
  return (
    <Campo etiqueta={etiqueta} obligatorio={obligatorio} ayuda={ayuda} error={error} contador={contador}>
      {(a11y) => <textarea className="entrada" maxLength={maximo} value={value} {...a11y} {...props} />}
    </Campo>
  )
}

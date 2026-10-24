import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'

/**
 * Diálogo nativo (<dialog>): atrapa el foco, se cierra con Escape y devuelve el foco al cerrar.
 * Se usa para confirmar acciones irreversibles con un verbo concreto.
 */
export function Modal({ abierto, alCerrar, titulo, descripcion, children, acciones }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return
    if (abierto && !dialogo.open) dialogo.showModal()
    if (!abierto && dialogo.open) dialogo.close()
  }, [abierto])

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="modal-titulo"
      onCancel={(e) => {
        e.preventDefault()
        alCerrar()
      }}
      onClick={(e) => {
        if (e.target === ref.current) alCerrar()
      }}
    >
      {abierto && (
        <div className="modal__contenido">
          <div className="modal__cabecera">
            <div className="pila" style={{ gap: 6 }}>
              <h2 id="modal-titulo">{titulo}</h2>
              {descripcion && <p className="texto-suave">{descripcion}</p>}
            </div>
            <button type="button" className="btn btn--fantasma btn--icono" onClick={alCerrar} aria-label="Cerrar">
              <X size={20} />
            </button>
          </div>
          {children}
          {acciones && <div className="modal__acciones">{acciones}</div>}
        </div>
      )}
    </dialog>
  )
}

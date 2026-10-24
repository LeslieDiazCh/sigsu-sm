import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const ToastContext = createContext(null)
const ICONOS = { exito: CircleCheck, error: CircleAlert, info: Info }

/** Retroalimentación inmediata tras cada acción ("¿el sistema recibió mi solicitud?"). */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const cerrar = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  const mostrar = useCallback(
    (mensaje, tipo = 'exito') => {
      const id = Math.random().toString(36).slice(2)
      setToasts((t) => [...t.slice(-2), { id, mensaje, tipo }])
      setTimeout(() => cerrar(id), 5000)
    },
    [cerrar],
  )

  const valor = useMemo(
    () => ({ exito: (m) => mostrar(m, 'exito'), error: (m) => mostrar(m, 'error'), info: (m) => mostrar(m, 'info') }),
    [mostrar],
  )

  return (
    <ToastContext.Provider value={valor}>
      {children}
      <div className="toasts" aria-live="polite" role="status">
        {toasts.map((t) => {
          const Icono = ICONOS[t.tipo]
          return (
            <div key={t.id} className={`toast toast--${t.tipo}`}>
              <Icono size={18} aria-hidden />
              <span>{t.mensaje}</span>
              <button className="toast__cerrar" onClick={() => cerrar(t.id)} aria-label="Cerrar aviso">
                <X size={16} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}

import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Carga datos de forma asíncrona y expone los estados de la interfaz:
 * cargando, error y datos. Cancela la petición anterior si cambian las dependencias.
 */
export function useCarga(cargador, dependencias = []) {
  const [estado, setEstado] = useState({ datos: null, error: null, cargando: true })
  const controlador = useRef(null)

  const ejecutar = useCallback(async () => {
    controlador.current?.abort()
    const ctrl = new AbortController()
    controlador.current = ctrl
    setEstado((e) => ({ ...e, cargando: true, error: null }))
    try {
      const datos = await cargador(ctrl.signal)
      if (!ctrl.signal.aborted) setEstado({ datos, error: null, cargando: false })
    } catch (error) {
      if (error.name === 'AbortError') return
      setEstado((e) => ({ ...e, error, cargando: false }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencias)

  useEffect(() => {
    ejecutar()
    return () => controlador.current?.abort()
  }, [ejecutar])

  const actualizar = useCallback((datos) => setEstado((e) => ({ ...e, datos })), [])

  return { ...estado, recargar: ejecutar, actualizar }
}

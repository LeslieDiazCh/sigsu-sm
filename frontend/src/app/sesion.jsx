import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { EVENTO_SESION_EXPIRADA } from '../api/cliente'
import { authApi, perfilApi } from '../api/servicios'

const SesionContext = createContext(null)

/**
 * Estado global de la sesión. Al abrir la app pregunta al backend quién es el usuario
 * (la cookie es HttpOnly, así que el navegador no puede leerla).
 */
export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [expirada, setExpirada] = useState(false)

  useEffect(() => {
    let activo = true
    perfilApi
      .obtener()
      .then((u) => activo && setUsuario(u))
      .catch(() => activo && setUsuario(null))
      .finally(() => activo && setCargando(false))
    return () => {
      activo = false
    }
  }, [])

  useEffect(() => {
    const alExpirar = () => {
      setUsuario((actual) => {
        if (actual) setExpirada(true)
        return null
      })
    }
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar)
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar)
  }, [])

  const iniciarSesion = useCallback(async (correo, contrasena) => {
    const u = await authApi.login(correo, contrasena)
    setExpirada(false)
    setUsuario(u)
    return u
  }, [])

  const cerrarSesion = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      setUsuario(null)
    }
  }, [])

  const valor = useMemo(
    () => ({ usuario, cargando, expirada, iniciarSesion, cerrarSesion, actualizarUsuario: setUsuario }),
    [usuario, cargando, expirada, iniciarSesion, cerrarSesion],
  )

  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>
}

export function useSesion() {
  const ctx = useContext(SesionContext)
  if (!ctx) throw new Error('useSesion debe usarse dentro de SesionProvider')
  return ctx
}

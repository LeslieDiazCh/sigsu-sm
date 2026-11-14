// Cliente HTTP: protección CSRF, manejo de errores y aviso de sesión vencida.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api, ApiError, EVENTO_SESION_EXPIRADA } from './cliente'

const respuesta = (status, cuerpo) =>
  new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), {
    status,
    headers: { 'content-type': 'application/json' },
  })

describe('cliente de la API', () => {
  beforeEach(() => {
    document.cookie = 'XSRF-TOKEN=token-de-prueba'
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(respuesta(200, { ok: true }))))
  })
  afterEach(() => vi.unstubAllGlobals())

  it('envía el token CSRF de la cookie en las peticiones que cambian datos', async () => {
    await api.post('/solicitudes', { descripcion: 'x' })
    const [, opciones] = fetch.mock.calls[0]
    expect(opciones.headers['X-XSRF-TOKEN']).toBe('token-de-prueba')
    expect(opciones.credentials).toBe('include')
  })

  it('no envía el token en las consultas', async () => {
    await api.get('/perfil')
    const [, opciones] = fetch.mock.calls[0]
    expect(opciones.headers['X-XSRF-TOKEN']).toBeUndefined()
  })

  it('convierte una respuesta de error en ApiError con los errores por campo', async () => {
    fetch.mockResolvedValueOnce(respuesta(400, { mensaje: 'Revisa los datos.', errores: { descripcion: 'Muy corta.' } }))
    const error = await api.post('/solicitudes', {}).catch((e) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(400)
    expect(error.errores.descripcion).toBe('Muy corta.')
  })

  it('avisa a la aplicación cuando la sesión venció', async () => {
    const escucha = vi.fn()
    window.addEventListener(EVENTO_SESION_EXPIRADA, escucha)
    fetch.mockResolvedValueOnce(respuesta(401, { codigo: 'NO_AUTENTICADO', mensaje: 'Tu sesión terminó.' }))
    await api.get('/solicitudes').catch(() => {})
    expect(escucha).toHaveBeenCalledOnce()
    window.removeEventListener(EVENTO_SESION_EXPIRADA, escucha)
  })

  it('distingue un error de red', async () => {
    fetch.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    const error = await api.get('/perfil').catch((e) => e)
    expect(error.esDeRed).toBe(true)
  })
})

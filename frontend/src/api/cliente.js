/**
 * Cliente HTTP único de la aplicación (fetch + async/await).
 * - Siempre revisa response.ok: fetch no lanza error ante 4xx/5xx.
 * - Distingue error de red, error HTTP y respuesta inesperada.
 * - La sesión viaja en una cookie HttpOnly (credentials: 'include'); JavaScript nunca toca el token.
 * - Protección CSRF: en cada petición que cambia datos se devuelve el token de la cookie XSRF-TOKEN
 *   en la cabecera X-XSRF-TOKEN; una página de otro sitio no puede leer esa cookie.
 */

export const EVENTO_SESION_EXPIRADA = 'sigsu:sesion-expirada'

export class ApiError extends Error {
  constructor(status, datos) {
    super(datos?.mensaje || 'Ocurrió un problema inesperado. Inténtalo de nuevo.')
    this.name = 'ApiError'
    this.status = status
    this.codigo = datos?.codigo
    this.errores = datos?.errores || {}
    this.traceId = datos?.traceId
  }

  get esDeRed() {
    return this.status === 0
  }
}

const METODOS_SEGUROS = ['GET', 'HEAD', 'OPTIONS']

function tokenCsrf() {
  const par = document.cookie.split('; ').find((c) => c.startsWith('XSRF-TOKEN='))
  return par ? decodeURIComponent(par.slice('XSRF-TOKEN='.length)) : null
}

function construirUrl(ruta, params) {
  const url = new URL(`/api/v1${ruta}`, window.location.origin)
  if (params) {
    Object.entries(params).forEach(([clave, valor]) => {
      if (valor === undefined || valor === null || valor === '') return
      if (Array.isArray(valor)) {
        valor.forEach((v) => url.searchParams.append(clave, v))
      } else {
        url.searchParams.set(clave, valor)
      }
    })
  }
  return url
}

async function solicitar(metodo, ruta, { cuerpo, params, formulario, signal } = {}) {
  const opciones = { method: metodo, credentials: 'include', headers: {}, signal }
  const token = METODOS_SEGUROS.includes(metodo) ? null : tokenCsrf()
  if (token) opciones.headers['X-XSRF-TOKEN'] = token
  if (formulario) {
    opciones.body = formulario
  } else if (cuerpo !== undefined) {
    opciones.headers['Content-Type'] = 'application/json'
    opciones.body = JSON.stringify(cuerpo)
  }

  let respuesta
  try {
    respuesta = await fetch(construirUrl(ruta, params), opciones)
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(0, {
      mensaje: 'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.',
    })
  }

  if (respuesta.status === 204) return null

  const esJson = (respuesta.headers.get('content-type') || '').includes('json')
  const datos = esJson ? await respuesta.json().catch(() => null) : null

  if (!respuesta.ok) {
    const error = new ApiError(respuesta.status, datos)
    if (respuesta.status === 401 && error.codigo === 'NO_AUTENTICADO') {
      window.dispatchEvent(new CustomEvent(EVENTO_SESION_EXPIRADA))
    }
    throw error
  }
  return datos
}

export const api = {
  get: (ruta, opciones) => solicitar('GET', ruta, opciones),
  post: (ruta, cuerpo, opciones) => solicitar('POST', ruta, { ...opciones, cuerpo }),
  put: (ruta, cuerpo, opciones) => solicitar('PUT', ruta, { ...opciones, cuerpo }),
  patch: (ruta, cuerpo, opciones) => solicitar('PATCH', ruta, { ...opciones, cuerpo }),
  eliminar: (ruta, opciones) => solicitar('DELETE', ruta, opciones),
  subir: (ruta, formulario) => solicitar('POST', ruta, { formulario }),
}

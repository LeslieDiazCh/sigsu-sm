/**
 * Validaciones del cliente: orientan al usuario mientras escribe y al enviar.
 * No son seguridad: el backend vuelve a validar todo.
 * Cada función devuelve el mensaje de error o null si el valor es válido.
 */

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const requerido = (mensaje) => (valor) =>
  valor === undefined || valor === null || String(valor).trim() === '' ? mensaje : null

export function correo(valor) {
  const v = (valor || '').trim()
  if (!v) return 'Ingresa tu correo institucional.'
  if (!CORREO.test(v)) return 'Ingresa un correo válido, por ejemplo nombre.apellido@unmsm.edu.pe.'
  return null
}

export function correoInstitucional(valor) {
  const error = correo(valor)
  if (error) return error
  return valor.trim().toLowerCase().endsWith('@unmsm.edu.pe') ? null : 'Usa tu correo institucional (@unmsm.edu.pe).'
}

export function contrasena(valor) {
  if (!valor) return 'Crea una contraseña.'
  if (valor.length < 8) return 'La contraseña debe tener al menos 8 caracteres.'
  if (valor.length > 72) return 'La contraseña admite hasta 72 caracteres.'
  return null
}

export const longitud = (min, max, nombre) => (valor) => {
  const v = (valor || '').trim()
  if (v.length < min) return `${nombre} debe tener al menos ${min} caracteres.`
  if (v.length > max) return `${nombre} admite hasta ${max} caracteres.`
  return null
}

/** Ejecuta un mapa { campo: [validadores] } y devuelve { campo: mensaje } solo con los errores. */
export function validar(valores, reglas) {
  const errores = {}
  Object.entries(reglas).forEach(([campo, validadores]) => {
    for (const v of [].concat(validadores)) {
      const mensaje = v(valores[campo], valores)
      if (mensaje) {
        errores[campo] = mensaje
        break
      }
    }
  })
  return errores
}

export const TIPOS_EVIDENCIA = ['image/jpeg', 'image/png', 'application/pdf']
export const MAX_EVIDENCIA_MB = 5
export const MAX_EVIDENCIAS = 3

export function archivoEvidencia(archivo) {
  if (!TIPOS_EVIDENCIA.includes(archivo.type)) return `"${archivo.name}" no es JPG, PNG ni PDF.`
  if (archivo.size > MAX_EVIDENCIA_MB * 1024 * 1024) return `"${archivo.name}" supera los ${MAX_EVIDENCIA_MB} MB.`
  return null
}

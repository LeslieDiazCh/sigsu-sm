/** Fechas en hora de Lima: dd/mm/aaaa hh:mm y tiempos relativos en palabras. */

const ZONA = 'America/Lima'

const formatoFecha = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: ZONA,
})

const formatoFechaHora = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: ZONA,
})

/** El backend envía fechas locales de Lima sin zona ("2026-10-23T09:14:00"): se interpretan como -05:00. */
export function aFecha(valor) {
  if (!valor) return null
  if (valor instanceof Date) return valor
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return new Date(`${valor}T00:00:00-05:00`)
  const tieneZona = /[zZ]|[+-]\d{2}:\d{2}$/.test(valor)
  return new Date(tieneZona ? valor : `${valor}-05:00`)
}

export function fecha(valor) {
  const f = aFecha(valor)
  return f ? formatoFecha.format(f) : '—'
}

export function fechaHora(valor) {
  const f = aFecha(valor)
  return f ? formatoFechaHora.format(f).replace(',', '') : '—'
}

function enPalabras(minutos) {
  const m = Math.abs(Math.round(minutos))
  if (m < 1) return 'unos segundos'
  if (m < 60) return `${m} min`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h`
  const d = Math.round(h / 24)
  return d === 1 ? '1 día' : `${d} días`
}

/** "hace 2 h", "hace 3 días" */
export function hace(valor) {
  const f = aFecha(valor)
  if (!f) return '—'
  const minutos = (Date.now() - f.getTime()) / 60000
  return minutos < 1 ? 'hace un momento' : `hace ${enPalabras(minutos)}`
}

/** "vence en 5 h" o "vencida hace 2 h" */
export function restante(valor) {
  const f = aFecha(valor)
  if (!f) return '—'
  const minutos = (f.getTime() - Date.now()) / 60000
  return minutos >= 0 ? `vence en ${enPalabras(minutos)}` : `vencida hace ${enPalabras(minutos)}`
}

export function saludo() {
  const hora = Number(new Intl.DateTimeFormat('es-PE', { hour: 'numeric', hour12: false, timeZone: ZONA }).format(new Date()))
  if (hora < 12) return 'Buenos días'
  if (hora < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

// Capturas adicionales para los documentos finales: asistente, correo de alerta y tablas como fichas en celular.
// Requiere backend, frontend y Mailpit levantados. Uso: npm run capturas (se ejecuta después de capturas.mjs)
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const SALIDA = join(dirname(fileURLToPath(import.meta.url)), 'capturas')
const BASE = process.env.APP_URL || 'http://localhost:5173'
const CLAVE = process.env.DEMO_PASSWORD || 'Sanmarcos2026'

const navegador = await chromium.launch({ channel: 'msedge' })

async function sesion(correo, viewport) {
  const ctx = await navegador.newContext({ viewport, deviceScaleFactor: 2 })
  const p = await ctx.newPage()
  await p.goto(`${BASE}/login`)
  await p.getByLabel('Correo institucional').fill(correo)
  await p.locator('input[type=password]').fill(CLAVE)
  await p.getByRole('button', { name: 'Ingresar' }).click()
  await p.waitForURL((u) => !u.pathname.startsWith('/login'))
  await p.waitForTimeout(1200)
  return p
}

console.log('Capturas adicionales')

// Asistente: una consulta sobre las solicitudes y otra sobre los plazos
let p = await sesion('valeria.castro@unmsm.edu.pe', { width: 1280, height: 800 })
await p.getByRole('button', { name: 'Abrir el asistente' }).click()
await p.getByRole('button', { name: '¿Cómo van mis solicitudes?' }).click()
await p.locator('.burbuja--asistente:not(.burbuja--escribiendo)').first().waitFor()
await p.getByLabel('Escribe tu pregunta').fill('¿Cuáles son los plazos?')
await p.keyboard.press('Enter')
await p.locator('.burbuja--asistente:not(.burbuja--escribiendo)').nth(1).waitFor()
await p.waitForTimeout(500)
await p.screenshot({ path: join(SALIDA, 'mk-18-asistente.png') })
console.log('   mk-18-asistente')
await p.context().close()

// Tabla de administración como fichas en celular
p = await sesion('admin@unmsm.edu.pe', { width: 390, height: 844 })
await p.goto(`${BASE}/admin/usuarios`)
await p.waitForTimeout(1500)
await p.screenshot({ path: join(SALIDA, 'mk-19-usuarios-movil.png') })
console.log('   mk-19-usuarios-movil')
await p.context().close()

// Correo de alerta (el más reciente de vencimiento o, si no hay, el último recibido)
const lista = await (await fetch('http://localhost:8025/api/v1/messages')).json()
const correo = lista.messages.find((m) => /vencida|por vencer/i.test(m.Subject)) || lista.messages[0]
if (correo) {
  const ctx = await navegador.newContext({ viewport: { width: 700, height: 600 }, deviceScaleFactor: 2 })
  p = await ctx.newPage()
  await p.goto(`http://localhost:8025/view/${correo.ID}.html`)
  await p.waitForTimeout(1200)
  await p.screenshot({ path: join(SALIDA, 'ev-09-correo-alerta.png') })
  console.log('   ev-09-correo-alerta')
}
await navegador.close()

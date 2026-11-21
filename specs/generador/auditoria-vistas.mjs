// Auditoría visual: recorre cada vista de cada rol en escritorio y celular, guarda capturas y reporta
// desbordes horizontales, errores de consola y respuestas fallidas de la API.
// Uso: node auditoria-vistas.mjs <carpeta de salida> [contraseña demo]
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const SALIDA = process.argv[2]
const CLAVE = process.argv[3] || process.env.DEMO_PASSWORD
const BASE = process.env.BASE || 'http://localhost:5173'
mkdirSync(SALIDA, { recursive: true })

const ROLES = {
  anonimo: { rutas: ['/login', '/registro', '/recuperar', '/no-existe'] },
  solicitante: { correo: 'valeria.castro@unmsm.edu.pe', rutas: ['/inicio', '/solicitudes', '/solicitudes/nueva', 'DETALLE', '/perfil'] },
  tecnico: { correo: 'ana.torres@unmsm.edu.pe', rutas: ['/bandeja', '/historial', 'DETALLE', '/perfil'] },
  supervisor: { correo: 'jorge.salazar@unmsm.edu.pe', rutas: ['/por-evaluar', 'EVALUAR', '/seguimiento', '/dashboard', '/equipo'] },
  admin: {
    correo: 'admin@unmsm.edu.pe',
    rutas: ['/admin/usuarios', '/admin/usuarios/nuevo', '/admin/roles', '/admin/categorias', '/admin/prioridades', '/admin/estados',
      '/admin/areas', '/admin/ubicaciones', '/admin/configuracion', '/admin/auditoria', '/seguimiento', '/dashboard'],
  },
}
const TAMANOS = { escritorio: { width: 1366, height: 768 }, movil: { width: 390, height: 844 } }

const navegador = await chromium.launch({ channel: 'msedge' })
const hallazgos = []

for (const [rol, def] of Object.entries(ROLES)) {
  for (const [tam, viewport] of Object.entries(TAMANOS)) {
    const ctx = await navegador.newContext({ viewport })
    const p = await ctx.newPage()
    let ruta = ''
    p.on('console', (m) => m.type() === 'error' && !/401|Failed to load resource/.test(m.text()) && hallazgos.push(`[${rol}/${tam}] ${ruta} consola: ${m.text().slice(0, 140)}`))
    p.on('pageerror', (e) => hallazgos.push(`[${rol}/${tam}] ${ruta} error JS: ${e.message.slice(0, 140)}`))
    p.on('response', (r) => r.url().includes('/api/') && r.status() >= 400 && !(r.status() === 401 && r.url().endsWith('/perfil')) && hallazgos.push(`[${rol}/${tam}] ${ruta} API ${r.status()} ${r.url().replace(BASE, '')}`))

    if (def.correo) {
      await p.goto(`${BASE}/login`)
      await p.getByLabel('Correo institucional').fill(def.correo)
      await p.locator('input[type=password]').fill(CLAVE)
      await p.getByRole('button', { name: 'Ingresar' }).click()
      await p.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 20000 })
    }
    for (const r of def.rutas) {
      ruta = r
      if (r === 'DETALLE' || r === 'EVALUAR') {
        // Abre la primera solicitud de la lista actual
        await p.goto(`${BASE}${rol === 'solicitante' ? '/solicitudes' : rol === 'tecnico' ? '/bandeja' : '/por-evaluar'}`)
        await p.waitForTimeout(1200)
        const enlace = r === 'EVALUAR' ? p.getByRole('link', { name: /Evaluar/ }).first() : p.locator('a[href^="/solicitudes/SOL-"]').first()
        if (!(await enlace.count())) continue
        // En celular la lista se muestra como tarjetas y el enlace de la tabla queda oculto: se navega por su dirección
        await p.goto(BASE + (await enlace.getAttribute('href')))
      } else {
        await p.goto(`${BASE}${r}`)
      }
      await p.waitForTimeout(1500)
      const m = await p.evaluate(() => {
        const ancho = document.documentElement.clientWidth
        const fuera = [...document.querySelectorAll('body *')].filter((e) => {
          const b = e.getBoundingClientRect()
          return b.width > 0 && b.right > ancho + 2 && !e.closest('.tabla-contenedor') && getComputedStyle(e).position !== 'fixed'
        })
        const tablas = [...document.querySelectorAll('.tabla-contenedor')].filter((t) => t.scrollWidth > t.clientWidth + 2).length
        return { scroll: document.documentElement.scrollWidth - ancho, fuera: fuera.slice(0, 3).map((e) => e.className || e.tagName), tablas }
      })
      if (m.scroll > 2) hallazgos.push(`[${rol}/${tam}] ${r} la página se desborda ${m.scroll}px: ${m.fuera.join(' | ')}`)
      if (m.tablas) hallazgos.push(`[${rol}/${tam}] ${r} tabla con desplazamiento horizontal`)
      await p.screenshot({ path: join(SALIDA, `${rol}-${tam}-${r.replace(/\W+/g, '_')}.png`), fullPage: tam === 'movil' })
    }
    await ctx.close()
  }
}
await navegador.close()
console.log(hallazgos.length ? hallazgos.join('\n') : 'Sin hallazgos.')

// Capturas de la aplicación en ejecución para PRY-04 (wireframes y mockups) y PRY-05 (evidencia).
// Requiere el backend (8080) y el frontend (5173) levantados con los datos de demostración.
// Uso: npm run capturas   (navegador: Microsoft Edge; otra ruta con la variable NAVEGADOR)
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const AQUI = dirname(fileURLToPath(import.meta.url))
const SALIDA = join(AQUI, 'capturas')
const BASE = process.env.APP_URL || 'http://localhost:5173'
const CLAVE = process.env.DEMO_PASSWORD || 'Sanmarcos2026'
const NAVEGADOR = process.env.NAVEGADOR || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const ESCRITORIO = { width: 1280, height: 800 }
const CELULAR = { width: 390, height: 844 }

// Versión de baja fidelidad: misma estructura, sin colores, sombras ni imágenes.
const CSS_WIREFRAME = `
  *, *::before, *::after { color: #4a4a4a !important; background: transparent !important; background-image: none !important;
    box-shadow: none !important; text-shadow: none !important; border-color: #b5b5b5 !important; filter: none !important;
    backdrop-filter: none !important; -webkit-backdrop-filter: none !important; animation: none !important; }
  html, body { background: #f4f4f4 !important; }
  .acceso, .acceso__panel, .sidebar__panel, .tarjeta, .contador, .tarjeta-sol, .banner, .entrada, .btn, .insignia, .estado-columna,
  .fila-bandeja, .categoria-opcion, .segmentado, .acceso__tarjeta, .boton-icono, .casilla, .tecnico-opcion, .zona-archivos,
  .chip-categoria, .menu__enlace.active, .sidebar__usuario, .sidebar__promo, .confirmacion__codigo { border: 1.5px solid #9e9e9e !important; background: #fff !important; }
  .acceso__hero { background: #e9e9e9 !important; }
  .avatar { background: #d6d6d6 !important; } .avatar img { visibility: hidden !important; }
  svg:not(.lucide) { visibility: hidden !important; }
  .recharts-wrapper { background: repeating-linear-gradient(45deg, #ececec 0 6px, #f8f8f8 6px 12px) !important; }
  .recharts-wrapper * { visibility: hidden !important; }
  .acceso__ilustracion, .banner__ilustracion, .sidebar__promo svg, .vacio svg { visibility: hidden !important; }
  .banner::after, .contador::after, .acceso::before, .acceso__panel::before { display: none !important; }
  * { text-decoration-color: #9e9e9e !important; }
  .boton-icono__punto, .menu__contador { background: #fff !important; border: 1px solid #9e9e9e !important; }
`

mkdirSync(SALIDA, { recursive: true })
const navegador = await chromium.launch({ executablePath: NAVEGADOR })

async function sesion(correo, viewport = ESCRITORIO) {
  const ctx = await navegador.newContext({ viewport, locale: 'es-PE', deviceScaleFactor: 2 })
  const p = await ctx.newPage()
  if (correo) {
    await p.goto(`${BASE}/login`)
    await p.locator('input[name=correo]').fill(correo)
    await p.locator('input[name=contrasena]').fill(CLAVE)
    await p.getByRole('button', { name: 'Ingresar' }).click()
    await p.waitForURL((u) => !u.pathname.startsWith('/login'))
    await p.waitForLoadState('networkidle')
  }
  return p
}

async function listo(p) {
  await p.waitForLoadState('networkidle')
  await p.waitForTimeout(900)
}

/** Guarda el mockup y, si se pide, el wireframe de la misma pantalla. */
async function par(p, nombre, conWireframe = true) {
  await listo(p)
  await p.screenshot({ path: join(SALIDA, `mk-${nombre}.png`) })
  if (conWireframe) {
    const estilo = await p.addStyleTag({ content: CSS_WIREFRAME })
    await p.waitForTimeout(200)
    await p.screenshot({ path: join(SALIDA, `wf-${nombre}.png`) })
    await estilo.evaluate((e) => e.remove())
  }
  console.log('  ', nombre)
}

const api = (p, ruta, opciones) =>
  p.evaluate(async ([r, o]) => (await (await fetch('/api/v1' + r, o)).json()), [ruta, opciones])

// ------------------------------------------------ Mockups y wireframes
console.log('Pantallas')
const anon = await sesion(null)
await anon.goto(`${BASE}/login`)
await par(anon, '01-login')
await anon.goto(`${BASE}/registro`)
await par(anon, '02-registro')

const est = await sesion('valeria.castro@unmsm.edu.pe')
await par(est, '03-inicio-solicitante')
await est.goto(`${BASE}/solicitudes/nueva`)
await par(est, '04-registrar-paso1')
await est.getByRole('button', { name: /Equipos de cómputo/ }).click()
const sel = est.locator('.cascada select')
for (const [i, texto] of [[0, 'Ciudad Universitaria'], [1, 'Facultad de Ingeniería de Sistemas e Informática'], [2, 'Piso 2'], [3, 'Laboratorio 2']]) {
  await sel.nth(i).selectOption({ label: texto })
  await est.waitForTimeout(350)
}
await est.locator('textarea').fill('La computadora 12 del laboratorio no enciende desde esta mañana.')
await est.evaluate(() => window.scrollTo(0, 0))
await par(est, '05-registrar-paso2')
await est.goto(`${BASE}/solicitudes?grupo=todas`)
await par(est, '06-mis-solicitudes')
const enAtencion = await api(est, '/solicitudes?estado=EN_ATENCION&tamano=1')
const codigoDetalle = enAtencion.contenido[0]?.codigo ?? (await api(est, '/solicitudes?tamano=1')).contenido[0].codigo
await est.goto(`${BASE}/solicitudes/${codigoDetalle}`)
await par(est, '07-detalle-solicitud')

const tec = await sesion('luis.quispe@unmsm.edu.pe')
await tec.goto(`${BASE}/bandeja`)
await par(tec, '08-bandeja-tecnico')

const sup = await sesion('carmen.rojas@unmsm.edu.pe')
await sup.goto(`${BASE}/por-evaluar`)
await par(sup, '09-por-evaluar')
const porEvaluar = await api(sup, '/solicitudes?estado=REGISTRADA&estado=EN_EVALUACION&orden=antiguas&tamano=1')
if (porEvaluar.contenido.length) {
  await sup.goto(`${BASE}/solicitudes/${porEvaluar.contenido[0].codigo}/evaluar`)
  await sup.getByRole('button', { name: 'Asignar' }).waitFor()
  await par(sup, '10-evaluar-asignar')
}
await sup.goto(`${BASE}/dashboard`)
await par(sup, '11-dashboard')
await sup.goto(`${BASE}/seguimiento`)
await par(sup, '12-seguimiento')

const adm = await sesion('admin@unmsm.edu.pe')
await adm.goto(`${BASE}/admin/usuarios`)
await par(adm, '13-admin-usuarios')
await adm.goto(`${BASE}/admin/categorias`)
await par(adm, '14-admin-categorias')

const movilAnon = await sesion(null, CELULAR)
await movilAnon.goto(`${BASE}/login`)
await par(movilAnon, '15-login-movil')
const movil = await sesion('valeria.castro@unmsm.edu.pe', CELULAR)
await par(movil, '16-inicio-movil')
await movil.goto(`${BASE}/solicitudes/nueva`)
await par(movil, '17-registrar-movil')

// ------------------------------------------------ Evidencia: flujo completo (crea una solicitud real)
if (process.env.SOLO_PANTALLAS) {
  await navegador.close()
  console.log('Listo (solo pantallas).')
  process.exit(0)
}
console.log('Evidencia del flujo')
const ev = await sesion('martin.paredes@unmsm.edu.pe')
await ev.goto(`${BASE}/solicitudes/nueva`)
await ev.getByRole('button', { name: /Electricidad e iluminación/ }).click()
const sel2 = ev.locator('.cascada select')
for (const [i, texto] of [[0, 'Ciudad Universitaria'], [1, 'Facultad de Ingeniería de Sistemas e Informática'], [2, 'Piso 3'], [3, 'Sala de docentes']]) {
  await sel2.nth(i).selectOption({ label: texto })
  await ev.waitForTimeout(350)
}
await ev.locator('textarea').fill('Dos fluorescentes de la sala de docentes parpadean y uno ya no enciende.')
await ev.getByRole('button', { name: 'Continuar', exact: true }).click()
await par(ev, 'ev-01-revisar', false)
await ev.getByRole('button', { name: 'Registrar solicitud' }).click()
await ev.waitForURL(/registrada$/)
const codigo = (await ev.locator('.confirmacion__codigo').textContent()).trim()
await par(ev, 'ev-02-registrada', false)

await sup.goto(`${BASE}/solicitudes/${codigo}/evaluar`)
await sup.getByRole('button', { name: 'Asignar' }).waitFor()
await sup.locator('label.tecnico-opcion', { hasText: 'Luis Quispe' }).locator('input').check()
await sup.locator('textarea').fill('Llevar fluorescentes de repuesto.')
await par(sup, 'ev-03-evaluar', false)
await sup.getByRole('button', { name: 'Asignar' }).click()
await sup.waitForURL(/por-evaluar/)

await tec.goto(`${BASE}/solicitudes/${codigo}`)
await tec.getByRole('button', { name: 'Iniciar atención' }).click()
await tec.getByRole('button', { name: 'Registrar solución' }).waitFor()
await par(tec, 'ev-04-en-atencion', false)
await tec.getByRole('button', { name: 'Registrar solución' }).click()
await tec.locator('dialog textarea').fill('Se reemplazaron los dos fluorescentes y el arrancador; se verificó el encendido.')
await tec.getByRole('button', { name: 'Marcar como resuelta' }).click()
await tec.locator('.insignia--resuelta').first().waitFor()

await ev.goto(`${BASE}/solicitudes/${codigo}`)
await par(ev, 'ev-05-resuelta', false)
await ev.getByRole('button', { name: 'Sí, está solucionado' }).first().click()
await ev.getByRole('radio', { name: '4 de 5' }).click()
await ev.locator('dialog').getByRole('button', { name: 'Sí, está solucionado' }).click()
await ev.locator('.insignia--cerrada').first().waitFor()
await ev.waitForTimeout(5500) // deja que desaparezca el aviso emergente
await par(ev, 'ev-06-cerrada', false)

const swagger = await sesion(null)
await swagger.goto('http://localhost:8080/swagger-ui.html')
await swagger.waitForSelector('.opblock-tag', { timeout: 20000 })
await par(swagger, 'ev-07-swagger', false)
const correo = await sesion(null)
await correo.goto('http://localhost:8025')
await par(correo, 'ev-08-mailpit', false)

await navegador.close()
console.log(`Listo. Solicitud del recorrido: ${codigo}`)

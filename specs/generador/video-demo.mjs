// Video de demostración de SIGSU-SM (unos 4 minutos): recorre el flujo completo con rótulos en pantalla.
// Requiere el backend (8080) y el frontend (5173) levantados con datos de demostración recientes
// (APP_DEMO_REGENERAR) y la contraseña de las cuentas demo en DEMO_PASSWORD.
// Uso: node video-demo.mjs   → specs/documentos/VID-01_Demostracion.mp4 (necesita ffmpeg en el PATH)
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const AQUI = dirname(fileURLToPath(import.meta.url))
const TEMPORAL = join(AQUI, 'video-temporal')
const SALIDA = join(AQUI, '..', 'documentos', 'VID-01_Demostracion.mp4')
const BASE = process.env.APP_URL || 'http://localhost:5173'
const CLAVE = process.env.DEMO_PASSWORD
const NAVEGADOR = process.env.NAVEGADOR || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const TAMANO = { width: 1280, height: 720 }
const DOCENTE = 'martin.paredes@unmsm.edu.pe'
const SUPERVISOR = 'jorge.salazar@unmsm.edu.pe'
const TECNICOS_TI = { 'Ana Torres Gálvez': 'ana.torres@unmsm.edu.pe', 'Diego Mendoza Arce': 'diego.mendoza@unmsm.edu.pe' }

if (!CLAVE) throw new Error('Define DEMO_PASSWORD con la contraseña de las cuentas demo.')
rmSync(TEMPORAL, { recursive: true, force: true })
mkdirSync(TEMPORAL, { recursive: true })

const navegador = await chromium.launch({ executablePath: NAVEGADOR })
const ctx = await navegador.newContext({ viewport: TAMANO, locale: 'es-PE', recordVideo: { dir: TEMPORAL, size: TAMANO } })
const p = await ctx.newPage()
const pausa = (ms) => p.waitForTimeout(ms)

// ---------------------------------------------------------------- rótulos y resaltado
const ESTILO = `
  #rotulo-demo { position: fixed; left: 50%; bottom: 22px; transform: translateX(-50%); z-index: 99999; max-width: 1060px;
    padding: 12px 22px; border-radius: 14px; background: rgba(30, 27, 75, 0.92); color: #fff; font: 600 17px/1.4 'Plus Jakarta Sans', system-ui, sans-serif;
    box-shadow: 0 10px 30px rgba(0,0,0,.25); text-align: center; pointer-events: none; }
  #rotulo-demo small { display: block; font-weight: 500; font-size: 14px; opacity: .85; }
  #portada-demo { position: fixed; inset: 0; z-index: 100000; display: grid; place-content: center; gap: 14px; text-align: center;
    background: linear-gradient(135deg, #1E1B4B, #6D5DFC); color: #fff; font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
  #portada-demo h1 { margin: 0; font-size: 54px; font-weight: 800; } #portada-demo p { margin: 0; font-size: 22px; opacity: .9; }
  .resaltado-demo { outline: 4px solid #F59E0B !important; outline-offset: 3px !important; border-radius: 10px; }
`

async function rotulo(titulo, detalle = '') {
  await p.evaluate(([css, t, d]) => {
    if (!document.getElementById('estilo-demo')) {
      const s = document.createElement('style')
      s.id = 'estilo-demo'
      s.textContent = css
      document.head.appendChild(s)
    }
    let r = document.getElementById('rotulo-demo')
    if (!r) {
      r = document.createElement('div')
      r.id = 'rotulo-demo'
      document.body.appendChild(r)
    }
    r.innerHTML = t + (d ? `<small>${d}</small>` : '')
  }, [ESTILO, titulo, detalle])
}

async function portada(titulo, subtitulo, ms) {
  await p.evaluate(([css, t, s]) => {
    const e = document.createElement('style')
    e.textContent = css
    document.head.appendChild(e)
    const d = document.createElement('div')
    d.id = 'portada-demo'
    d.innerHTML = `<h1>${t}</h1><p>${s}</p>`
    document.body.appendChild(d)
  }, [ESTILO, titulo, subtitulo])
  await pausa(ms)
  await p.evaluate(() => document.getElementById('portada-demo')?.remove())
}

/** Resalta el elemento un momento antes de hacer clic, para que se vea qué se pulsa. */
async function clic(locator, espera = 700) {
  await locator.scrollIntoViewIfNeeded()
  await locator.evaluate((e) => e.classList.add('resaltado-demo'))
  await pausa(espera)
  await locator.evaluate((e) => e.classList.remove('resaltado-demo')).catch(() => {})
  await locator.click()
}

async function escribir(locator, texto) {
  await locator.scrollIntoViewIfNeeded()
  await locator.click()
  await locator.pressSequentially(texto, { delay: 28 })
}

async function listo() {
  await p.waitForLoadState('networkidle').catch(() => {})
  await pausa(600)
}

async function desplazar(px, pasos = 6) {
  for (let i = 0; i < pasos; i++) {
    await p.mouse.wheel(0, px / pasos)
    await pausa(160)
  }
}

async function ingresar(correo, quien) {
  await ctx.clearCookies()
  await p.goto(`${BASE}/login`)
  await listo()
  await rotulo(`Inicia sesión: ${quien}`, correo)
  await escribir(p.locator('input[name=correo]'), correo)
  await p.locator('input[name=contrasena]').fill(CLAVE)
  await clic(p.getByRole('button', { name: 'Ingresar' }), 400)
  await p.waitForURL((u) => !u.pathname.startsWith('/login'))
  await listo()
}

// ---------------------------------------------------------------- guion
await p.goto(`${BASE}/login`)
await listo()
await portada('SIGSU-SM', 'Sistema Integral de Gestión de Servicios Universitarios – San Marcos · Demostración', 3500)
await rotulo('Un solo canal para registrar, priorizar, atender y medir las solicitudes de servicios de la universidad',
  'Estudiantes, docentes y personal administrativo · técnicos · supervisores · administración')
await pausa(3500)

// 1. El docente reporta una falla en plena clase
await ingresar(DOCENTE, 'Martín, docente de la FISI')
await rotulo('1. Un docente reporta una falla en plena clase', 'Inicio del solicitante: sus solicitudes y accesos rápidos')
await pausa(2500)
await p.goto(`${BASE}/solicitudes/nueva`)
await listo()
await rotulo('“Completar por mí”: cuenta el problema con sus palabras', 'La IA propone categoría, ambiente y urgencia (con reglas de respaldo si no hay IA)')
await pausa(1500)
await escribir(p.getByLabel(/Cuéntanos qué pasa/), 'El proyector del aula 205 del pabellón nuevo no prende y estoy en plena clase')
await pausa(500)
await clic(p.getByRole('button', { name: 'Completar por mí' }))
await p.getByText('Completamos el formulario con lo que contaste').waitFor()
await listo()
await rotulo('El formulario quedó lleno: categoría, ambiente en cascada y descripción', 'Nada se registra sin que el docente lo revise')
await pausa(3500)
await desplazar(520)
await rotulo('“Impide usar el ambiente” quedó marcado: la solicitud pasa a Urgente (2 h)', 'y se asignará de inmediato al técnico con menos carga')
await pausa(3500)
await clic(p.getByRole('button', { name: 'Continuar', exact: true }))
await listo()
await rotulo('Revisa y envía', 'El resumen muestra la prioridad y el plazo de atención')
await pausa(3000)
await clic(p.getByRole('button', { name: 'Registrar solicitud' }))
await p.waitForURL(/registrada$/)
await listo()
const codigo = (await p.locator('.confirmacion__codigo').textContent()).trim()
const textoConfirmacion = await p.locator('.confirmacion').textContent()
const tecnicoNombre = Object.keys(TECNICOS_TI).find((n) => textoConfirmacion.includes(n))
await rotulo(`Registrada con código único ${codigo}`, `Es urgente: ya quedó asignada a ${tecnicoNombre ?? 'un técnico'} sin esperar al supervisor (HU-41)`)
await pausa(4500)
if (!tecnicoNombre) throw new Error('La solicitud no quedó asignada a un técnico de demostración: ' + textoConfirmacion)

// 2. El técnico la recibe al instante
await ingresar(TECNICOS_TI[tecnicoNombre], `${tecnicoNombre.split(' ')[0]}, técnica/o de Soporte Informático`)
await rotulo('2. El técnico ve la urgencia arriba de su bandeja, ordenada por fecha límite', 'También recibe el aviso en la aplicación y por correo')
await pausa(3000)
const campana = p.getByRole('button', { name: /^Notificaciones/ })
await clic(campana)
await pausa(3000)
await p.keyboard.press('Escape')
await p.goto(`${BASE}/solicitudes/${codigo}`)
await listo()
await rotulo('Detalle con la línea de tiempo: “Asignación automática por urgencia” hecha por el sistema')
await pausa(3500)
await clic(p.getByRole('button', { name: 'Iniciar atención' }))
await p.getByRole('button', { name: 'Registrar solución' }).waitFor()
await listo()
await rotulo('Inicia la atención y deja un comentario al docente')
await escribir(p.getByLabel('Escribe un comentario'), 'Voy en camino con un cable HDMI de repuesto, llego en 5 minutos.')
await clic(p.getByRole('button', { name: 'Comentar' }), 400)
await listo()
await pausa(1500)
await p.evaluate(() => window.scrollTo(0, 0))
await clic(p.getByRole('button', { name: 'Registrar solución' }))
await escribir(p.locator('dialog textarea'), 'Se cambió el cable HDMI dañado y se probó la proyección con la laptop del docente.')
await clic(p.getByRole('button', { name: 'Marcar como resuelta' }))
await p.locator('.insignia--resuelta').first().waitFor()
await listo()
await rotulo('Resuelta: el docente recibe el aviso para confirmar')
await pausa(3000)

// 3. El docente confirma y califica
await ingresar(DOCENTE, 'Martín, docente')
await p.goto(`${BASE}/solicitudes/${codigo}`)
await listo()
await rotulo('3. El docente ve la solución y el comentario del técnico')
await desplazar(450)
await pausa(2500)
await p.evaluate(() => window.scrollTo(0, 0))
await clic(p.getByRole('button', { name: 'Sí, está solucionado' }).first())
await clic(p.getByRole('radio', { name: '5 de 5' }), 500)
await rotulo('Confirma y califica la atención (1 a 5 estrellas)')
await pausa(1500)
await clic(p.locator('dialog').getByRole('button', { name: 'Sí, está solucionado' }))
await p.locator('.insignia--cerrada').first().waitFor()
await listo()
await rotulo('Cerrada: todo el recorrido queda en la línea de tiempo con fecha, hora y responsable')
await desplazar(600, 8)
await pausa(3000)
await p.evaluate(() => window.scrollTo(0, 0))
await clic(p.getByRole('button', { name: 'Abrir el asistente' }))
await rotulo('Asistente: responde sobre sus solicitudes, solo con los datos que el usuario puede ver (HU-40)')
await clic(p.getByRole('button', { name: '¿Cómo van mis solicitudes?' }))
await pausa(5000)
await p.keyboard.press('Escape')

// 4. El supervisor mide
await ingresar(SUPERVISOR, 'Jorge, supervisor de Soporte Informático')
await rotulo('4. El supervisor evalúa y asigna lo que no es urgente', 'Por evaluar: solicitudes de sus áreas en orden de llegada')
await pausa(3500)
await p.goto(`${BASE}/dashboard`)
await listo()
await pausa(1200)
await rotulo('Dashboard con los 9 indicadores', 'Tiempos de atención, cumplimiento de plazos, vencidas, satisfacción y carga por área')
await pausa(3500)
await desplazar(700, 10)
await pausa(3000)
await desplazar(700, 10)
await pausa(3000)
await p.goto(`${BASE}/seguimiento`)
await listo()
await rotulo('Seguimiento: filtra todas las solicitudes de sus áreas y las exporta a CSV')
await pausa(4000)

// 5. Administración y trazabilidad
await ingresar('admin@unmsm.edu.pe', 'administración')
await p.goto(`${BASE}/admin/categorias`)
await listo()
await rotulo('5. Administración: categorías, prioridades y plazos, áreas, ubicaciones y usuarios', 'La universidad adapta el sistema sin tocar el código')
await pausa(4000)
await p.goto(`${BASE}/admin/auditoria`)
await listo()
await rotulo('Auditoría: quién hizo cada cambio, cuándo y desde dónde')
await pausa(4500)
await portada('SIGSU-SM', 'React · Spring Boot · MySQL · Docker · CI/CD · Observabilidad — https://sigsu-sm.vercel.app', 4000)

// ---------------------------------------------------------------- video
const video = p.video()
await ctx.close()
await navegador.close()
const webm = await video.path()
mkdirSync(dirname(SALIDA), { recursive: true })
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', webm, '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p',
  '-movflags', '+faststart', SALIDA])
for (const f of readdirSync(TEMPORAL)) rmSync(join(TEMPORAL, f))
rmSync(TEMPORAL, { recursive: true, force: true })
console.log(`Video listo: ${SALIDA} (solicitud de ejemplo ${codigo})`)

// Presentación de la semana 10 (EXP-01, .pptx) y su guion oral (EXP-02, .docx).
// El guion de cada diapositiva va en sus notas del orador. Uso: npm run presentacion
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import pptxgen from 'pptxgenjs'
import sharp from 'sharp'
import { epicas, historias } from './datos-historias.mjs'
import { guardarDocx, h1, p, portada as portadaDoc, t } from './formato.mjs'
import { guionDemostracion } from './guion-demostracion.mjs'

const require = createRequire(import.meta.url)
// apply_theme.js busca jszip junto a pptxgenjs: se le indica la carpeta node_modules de este generador
process.env.NODE_PATH = join(dirname(fileURLToPath(import.meta.url)), 'node_modules')
require('node:module').Module._initPaths()
const { applyTheme } = require('C:/Users/LESLIE/.claude/skills/synced/50135ed3-9248-4730-94e6-a87b0ebcbe73_8ceceaed-6ad5-40de-b759-2e49e444f916/pptx/scripts/apply_theme.js')

const AQUI = dirname(fileURLToPath(import.meta.url))
const RAIZ = join(AQUI, '..', '..')
const DOCS = join(AQUI, '..', 'documentos')
const DG = (n) => join(AQUI, 'diagramas', `${n}.png`)
const CAP = (n) => join(AQUI, 'capturas', `${n}.png`)
const SALIDA = join(DOCS, 'EXP-01_Exposicion_semana_10.pptx')

const THEME = {
  name: 'SIGSU-SM',
  headFontFace: 'Calibri',
  bodyFontFace: 'Calibri',
  colors: {
    dk1: '1F1B3D', lt1: 'FFFFFF', dk2: '1B3358', lt2: 'F4F2FF',
    accent1: '6D5DFC', accent2: '2F7BEA', accent3: '14A06B', accent4: 'E39B10', accent5: 'DB3F86', accent6: 'B8903F',
    hlink: '6D5DFC', folHlink: '4B3BD6',
  },
}
const HEX = { ...THEME.colors, suave: '6B6880', linea: 'E3E0F2', oscuro: '17153B' }

const pres = new pptxgen()
pres.layout = 'LAYOUT_WIDE' // 13.33 x 7.5 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace }
pres.author = 'Leslie Díaz'
pres.title = 'SIGSU-SM · Informe parcial semana 10'
const C = pres.SchemeColor
const W = 13.333
const M = 0.6

// ---------------------------------------------------------------- recursos gráficos
async function fondoCampus() {
  const velo = Buffer.from(`<svg width="1920" height="1080"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stop-color="#110F2C" stop-opacity="0.93"/><stop offset="0.6" stop-color="#17143A" stop-opacity="0.82"/>
    <stop offset="1" stop-color="#24195A" stop-opacity="0.7"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#g)"/></svg>`)
  const buf = await sharp(join(RAIZ, 'frontend', 'src', 'assets', 'campus-san-marcos.webp'))
    .resize(1920, 1080, { fit: 'cover', position: 'left' }).blur(1.2)
    .composite([{ input: velo }]).png().toBuffer()
  return 'image/png;base64,' + buf.toString('base64')
}

const iconos = {}
async function icono(nombre, color = '#FFFFFF') {
  const clave = nombre + color
  if (!iconos[clave]) {
    const svg = readFileSync(join(AQUI, 'node_modules', 'lucide-static', 'icons', `${nombre}.svg`), 'utf8')
      .replace(/stroke="currentColor"/g, `stroke="${color}"`).replace(/width="24"/, 'width="256"').replace(/height="24"/, 'height="256"')
    const buf = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer()
    iconos[clave] = 'image/png;base64,' + buf.toString('base64')
  }
  return iconos[clave]
}

/** Imagen ajustada dentro de una caja, sin deformar, centrada. */
async function imagenEn(slide, ruta, x, y, w, h, nombre) {
  const { width, height } = await sharp(ruta).metadata()
  const escala = Math.min(w / width, h / height)
  const iw = width * escala
  const ih = height * escala
  slide.addImage({ path: ruta, x: x + (w - iw) / 2, y: y + (h - ih) / 2, w: iw, h: ih, objectName: nombre, altText: nombre })
}

/** Icono blanco en círculo de color. */
async function circuloIcono(slide, nombre, x, y, d, color) {
  slide.addShape(pres.ShapeType.ellipse, { x, y, w: d, h: d, fill: { color }, line: { type: 'none' }, objectName: `circulo ${nombre}` })
  slide.addImage({ data: await icono(nombre), x: x + d * 0.24, y: y + d * 0.24, w: d * 0.52, h: d * 0.52, objectName: `icono ${nombre}` })
}

const tarjeta = (slide, x, y, w, h, nombre, color = C.background2) =>
  slide.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.12, fill: { color }, line: { type: 'none' }, objectName: nombre })

const texto = (slide, valor, op) => slide.addText(valor, { isTextBox: true, margin: 0, valign: 'top', color: C.text1, fontSize: 15, ...op })

// ---------------------------------------------------------------- layouts
const fondo = await fondoCampus()
pres.defineSlideMaster({
  title: 'OSCURO',
  background: { data: fondo },
  objects: [],
  placeholders: [],
})
pres.defineSlideMaster({
  title: 'CONTENIDO',
  background: { color: 'FFFFFF' },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { text: { text: 'SIGSU-SM · Informe parcial semana 10', options: { x: M, y: 7.0, w: 6, h: 0.3, fontSize: 10, color: '6B6880', margin: 0 } } },
  ],
  slideNumber: { x: 12.3, y: 7.0, w: 0.45, h: 0.3, fontSize: 10, color: '6B6880', align: 'right' },
})

const notas = [] // [titulo, guion]
function diapositiva(seccion, titulo, guion, layout = 'CONTENIDO') {
  const s = pres.addSlide({ masterName: layout, sectionTitle: seccion })
  if (layout === 'CONTENIDO') {
    s.addText(titulo, { x: M, y: 0.4, w: W - 2 * M, h: 0.8, fontSize: 34, bold: true, color: C.text1, valign: 'middle', margin: 0, isTextBox: true, fontFace: THEME.headFontFace, objectName: 'título' })
  }
  s.addNotes(guion)
  notas.push([titulo, guion])
  return s
}

// ================================================================= 1. Portada
pres.addSection({ title: 'Apertura' })
{
  const s = diapositiva('Apertura', 'Portada', 'Buenos días. Se presenta SIGSU-SM, el Sistema Integral de Gestión de Servicios Universitarios de San Marcos. Este avance corresponde a las Fases I y II: análisis, especificación y prototipo, y construcción full stack. Primero se explica el problema y la solución; luego, la especificación, el diseño y la construcción; y al final se muestra el sistema funcionando.', 'OSCURO')
  s.addImage({ path: join(RAIZ, 'frontend', 'public', 'marca', 'logo-sigsu-blanco.png'), x: 0.9, y: 0.8, w: 0.75, h: 0.84, objectName: 'logo' })
  texto(s, 'SIGSU-SM', { x: 1.85, y: 0.95, w: 5, h: 0.6, fontSize: 24, bold: true, color: 'FFFFFF', valign: 'middle' })
  texto(s, 'Tus solicitudes, atendidas a tiempo', { x: 0.9, y: 2.75, w: 11, h: 0.95, fontSize: 48, bold: true, color: 'FFFFFF', fontFace: 'Calibri' })
  texto(s, 'Sistema Integral de Gestión de Servicios Universitarios – San Marcos', { x: 0.9, y: 3.8, w: 9, h: 0.5, fontSize: 20, color: 'D9D4FE' })
  texto(s, 'Informe parcial · Semana 10 · Fases I y II', { x: 0.9, y: 4.4, w: 9, h: 0.45, fontSize: 18, bold: true, color: 'B8A9FF' })
  texto(s, 'Leslie Díaz  ·  Taller de construcción de software web  ·  UNMSM', { x: 0.9, y: 6.55, w: 10, h: 0.4, fontSize: 14, color: 'C9C4E6' })
}

// ================================================================= 2. Problema
pres.addSection({ title: 'Problema y solución' })
{
  const s = diapositiva('Problema y solución', 'El problema: solicitudes dispersas y sin seguimiento',
    'El punto de partida son los problemas planteados en el enunciado. Hoy las solicitudes de mantenimiento, soporte o trámites llegan por correo, llamadas o formularios sueltos. Por eso se pierden o se duplican, quien pide no sabe en qué va su pedido, no queda registro de quién hizo qué y no hay datos para medir el servicio.')
  const items = [
    ['inbox', 'Pérdida o duplicación', 'Pedidos por correo, llamadas y formularios sueltos se olvidan o se repiten.', C.accent1],
    ['eye-off', 'Sin seguimiento', 'El solicitante no sabe en qué va su pedido y tiene que volver a preguntar.', C.accent2],
    ['history', 'Sin trazabilidad', 'No queda registro de quién hizo qué, cuándo ni por qué.', C.accent4],
    ['chart-no-axes-column', 'Sin indicadores', 'No se mide el tiempo de atención ni la calidad del servicio.', C.accent5],
  ]
  for (const [i, [ic, tit, desc, col]] of items.entries()) {
    const x = M + i * 3.08
    tarjeta(s, x, 1.65, 2.85, 4.2, `tarjeta ${tit}`)
    await circuloIcono(s, ic, x + 0.35, 2.0, 0.85, col)
    texto(s, tit, { x: x + 0.35, y: 3.1, w: 2.2, h: 0.8, fontSize: 20, bold: true })
    texto(s, desc, { x: x + 0.35, y: 3.95, w: 2.2, h: 1.7, fontSize: 15, color: '4B4867' })
  }
  texto(s, 'Consecuencia: la universidad no puede asegurar que cada pedido se atienda a tiempo ni demostrar cómo lo hace.', { x: M, y: 6.15, w: W - 2 * M, h: 0.5, fontSize: 16, italic: true, color: '4B4867' })
}

// ================================================================= 3. Solución
{
  const s = diapositiva('Problema y solución', 'La solución: un canal único con responsables y plazos',
    'La respuesta es un canal único. Cada solicitud se registra una sola vez, recibe un código, tiene un responsable y una fecha límite, y avanza por estados visibles. El sistema trabaja con los cuatro roles propuestos, los seis estados y los nueve indicadores pedidos, y se especificó en 39 historias de usuario.')
  texto(s, 'Un sistema web donde cada solicitud se registra una sola vez, tiene un responsable, avanza por estados visibles y deja datos para medir el servicio.', { x: M, y: 1.55, w: 5.4, h: 2.2, fontSize: 20, color: '1F1B3D' })
  const pasos = ['Registra', 'Sigue', 'Resuelve']
  for (const [i, ptxt] of pasos.entries()) {
    s.addShape(pres.ShapeType.roundRect, { x: M + i * 1.8, y: 4.1, w: 1.6, h: 0.6, rectRadius: 0.3, fill: { color: i === 2 ? C.accent1 : C.background2 }, line: { type: 'none' }, objectName: `paso ${ptxt}` })
    texto(s, ptxt, { x: M + i * 1.8, y: 4.1, w: 1.6, h: 0.6, fontSize: 16, bold: true, align: 'center', valign: 'middle', color: i === 2 ? C.background1 : C.accent1 })
  }
  const cifras = [['4', 'roles con permisos distintos'], ['6', 'estados con trazabilidad completa'], ['9', 'indicadores en el dashboard'], ['39', 'historias de usuario']]
  for (const [i, [n, et]] of cifras.entries()) {
    const x = 6.6 + (i % 2) * 3.1
    const y = 1.55 + Math.floor(i / 2) * 2.45
    tarjeta(s, x, y, 2.9, 2.2, `cifra ${et}`)
    texto(s, n, { x: x + 0.3, y: y + 0.25, w: 2.4, h: 1.1, fontSize: 60, bold: true, color: C.accent1 })
    texto(s, et, { x: x + 0.3, y: y + 1.4, w: 2.4, h: 0.65, fontSize: 15, color: '4B4867' })
  }
}

// ================================================================= 4. Usuarios
pres.addSection({ title: 'Especificación' })
{
  const s = diapositiva('Especificación', 'Usuarios y actores',
    'Estudiantes, docentes y personal administrativo comparten el rol de solicitante: registran y siguen sus solicitudes. El técnico las atiende, el supervisor evalúa, asigna y mide, y el administrador configura el sistema. El correo institucional se usa para verificar cuentas, recuperar contraseñas y enviar avisos.')
  await imagenEn(s, DG('dg-01-contexto'), M, 1.5, W - 2 * M, 4.5, 'diagrama de contexto')
  texto(s, 'Estudiantes, docentes y personal administrativo comparten el rol Solicitante; el tipo se guarda en la cuenta.', { x: M, y: 6.25, w: W - 2 * M, h: 0.45, fontSize: 15, color: '4B4867' })
}

// ================================================================= 5. Alcance y requerimientos
{
  const s = diapositiva('Especificación', 'Alcance y requerimientos',
    'El alcance cubre los cinco módulos propuestos: autenticación, registro, gestión, dashboard y administración. Quedan fuera, por ejemplo, la integración con sistemas académicos y una app móvil nativa; la web sí funciona en el celular. De aquí salen 21 requerimientos funcionales y 10 no funcionales, como seguridad, usabilidad, rendimiento y trazabilidad.')
  tarjeta(s, M, 1.55, 4.1, 4.9, 'incluye')
  await circuloIcono(s, 'check', M + 0.3, 1.8, 0.55, C.accent3)
  texto(s, 'Incluye', { x: M + 1.0, y: 1.85, w: 2.5, h: 0.5, fontSize: 20, bold: true })
  texto(s, ['Acceso con correo institucional y 4 roles', 'Registro con evidencias y código único', 'Flujo de 6 estados con historial', 'Avisos en la app y por correo', 'Dashboard con 9 indicadores', 'Administración de catálogos'].map((x, i, a) => ({ text: x, options: { bullet: true, breakLine: i < a.length - 1 } })), { x: M + 0.3, y: 2.6, w: 3.6, h: 3.7, fontSize: 15, paraSpaceAfter: 8 })
  tarjeta(s, M + 4.35, 1.55, 3.7, 4.9, 'no incluye')
  await circuloIcono(s, 'x', M + 4.65, 1.8, 0.55, C.accent5)
  texto(s, 'No incluye', { x: M + 5.35, y: 1.85, w: 2.5, h: 0.5, fontSize: 20, bold: true })
  texto(s, ['Integración con sistemas académicos', 'Aplicación móvil nativa', 'Pagos en línea', 'Inventario de equipos'].map((x, i, a) => ({ text: x, options: { bullet: true, breakLine: i < a.length - 1 } })), { x: M + 4.65, y: 2.6, w: 3.2, h: 3.7, fontSize: 15, paraSpaceAfter: 8 })
  const req = [['21', 'requerimientos funcionales', C.accent1], ['10', 'requerimientos no funcionales', C.accent2]]
  for (const [i, [n, et, col]] of req.entries()) {
    texto(s, n, { x: 9.0, y: 1.5 + i * 1.65, w: 1.6, h: 1.0, fontSize: 54, bold: true, color: col })
    texto(s, et, { x: 10.55, y: 1.75 + i * 1.65, w: 2.2, h: 0.8, fontSize: 15, color: '4B4867' })
  }
  const chips = ['Seguridad', 'Usabilidad', 'Rendimiento', 'Trazabilidad']
  for (const [i, c] of chips.entries()) {
    const x = 9.0 + (i % 2) * 1.9
    const y = 4.95 + Math.floor(i / 2) * 0.7
    s.addShape(pres.ShapeType.roundRect, { x, y, w: 1.75, h: 0.5, rectRadius: 0.25, fill: { color: C.background2 }, line: { type: 'none' }, objectName: `rnf ${c}` })
    texto(s, c, { x, y, w: 1.75, h: 0.5, fontSize: 14, bold: true, align: 'center', valign: 'middle', color: C.accent1 })
  }
}

// ================================================================= 6. Épicas e historias
{
  const s = diapositiva('Especificación', 'Épicas e historias de usuario',
    'La especificación se organizó en seis épicas y 39 historias, con el formato como, quiero, para. Se priorizaron con MoSCoW: 21 son imprescindibles. La épica más grande es la de gestión y atención, que es el centro del sistema.')
  const etiquetas = epicas.map((e) => `${e.id} ${e.nombre}`).reverse()
  const serie = (m) => ({ name: m, labels: etiquetas, values: epicas.map((e) => historias.filter((h) => h.epica === e.id && h.prioridad === m).length).reverse() })
  s.addChart(pres.ChartType.bar, [serie('Must'), serie('Should'), serie('Could')], {
    x: M, y: 1.45, w: 8.4, h: 5.2, barDir: 'bar', barGrouping: 'stacked', barGapWidthPct: 55,
    chartColors: ['4B3BD6', '8B7EFA', 'C9C2FD'],
    showLegend: true, legendPos: 't', legendFontSize: 13, legendFontFace: '+mn-lt', legendColor: '4B4867',
    catAxisLabelColor: '1F1B3D', catAxisLabelFontSize: 13, catAxisLabelFontFace: '+mn-lt',
    valAxisLabelColor: '6B6880', valAxisLabelFontSize: 12, valAxisLabelFontFace: '+mn-lt', valAxisMajorUnit: 2,
    valGridLine: { color: 'E3E0F2', size: 0.75 }, catGridLine: { style: 'none' },
    showValue: true, dataLabelPosition: 'ctr', dataLabelFormatCode: '0;;;', dataLabelColor: 'FFFFFF', dataLabelFontSize: 12, dataLabelFontBold: true, dataLabelFontFace: '+mn-lt',
    objectName: 'gráfico historias por épica',
  })
  const tot = (m) => historias.filter((h) => h.prioridad === m).length
  const filas = [[String(historias.length), 'historias de usuario', C.accent1], [String(tot('Must')), 'Must · imprescindibles', '4B3BD6'], [String(tot('Should')), 'Should · importantes', '8B7EFA'], [String(tot('Could')), 'Could · deseables', 'A99FFB']]
  for (const [i, [n, et, col]] of filas.entries()) {
    texto(s, n, { x: 9.5, y: 1.6 + i * 1.25, w: 1.3, h: 0.9, fontSize: 44, bold: true, color: col })
    texto(s, et, { x: 10.8, y: 1.85 + i * 1.25, w: 2.0, h: 0.6, fontSize: 15, color: '4B4867' })
  }
}

// ================================================================= 7. Criterios y BDD
{
  const s = diapositiva('Especificación', 'Criterios de aceptación y escenarios BDD',
    'Se aplicó el desarrollo dirigido por especificaciones: cada funcionalidad se programó a partir de su historia y sus escenarios. Por ejemplo, para registrar una solicitud la descripción debe tener entre 20 y 1000 caracteres y se genera un código único. Se escribieron 63 escenarios en Gherkin, que en la siguiente fase pasan a pruebas automatizadas.')
  const h = historias.find((x) => x.id === 'HU-07')
  tarjeta(s, M, 1.55, 5.9, 4.95, 'historia HU-07')
  texto(s, 'HU-07 · Registrar una solicitud', { x: M + 0.35, y: 1.8, w: 5.3, h: 0.5, fontSize: 20, bold: true, color: C.accent1 })
  texto(s, [
    { text: 'Como ', options: {} }, { text: 'estudiante', options: { bold: true } }, { text: ', quiero ', options: {} }, { text: 'registrar una solicitud de mantenimiento', options: { bold: true } },
    { text: `, para ${h.para}.`, options: {} },
  ], { x: M + 0.35, y: 2.4, w: 5.3, h: 1.0, fontSize: 15 })
  texto(s, ['Registro en 3 pasos con indicador de avance', 'Descripción obligatoria de 20 a 1000 caracteres', 'Genera el código único SOL-AAAA-NNNNNN', 'Si no se envía, los datos no se pierden'].map((x, i, a) => ({ text: x, options: { bullet: true, breakLine: i < a.length - 1 } })), { x: M + 0.35, y: 3.55, w: 5.3, h: 2.8, fontSize: 15, paraSpaceAfter: 8 })
  tarjeta(s, 6.9, 1.55, 5.83, 4.95, 'escenario BDD', '1F1B3D')
  texto(s, 'Escenario: Registro correcto', { x: 7.25, y: 1.8, w: 5.2, h: 0.5, fontSize: 18, bold: true, color: 'FFFFFF', fontFace: 'Consolas' })
  const gherkin = [['Dado', 'que el estudiante está autenticado'], ['Cuando', 'registra una solicitud con todos los datos obligatorios'], ['Entonces', 'el sistema debe registrar la solicitud'], ['Y', 'generar un código único'], ['Y', 'mostrar el estado "Registrada"']]
  texto(s, gherkin.flatMap(([k, v], i) => [{ text: `${k} `, options: { bold: true, color: 'B8A9FF' } }, { text: v, options: { color: 'FFFFFF', breakLine: i < gherkin.length - 1 } }]), { x: 7.25, y: 2.5, w: 5.2, h: 3.6, fontSize: 16, fontFace: 'Consolas', paraSpaceAfter: 10 })
}

// ================================================================= 8. Diseño
pres.addSection({ title: 'Diseño y arquitectura' })
{
  const s = diapositiva('Diseño y arquitectura', 'Del wireframe al mockup',
    'El diseño empezó con wireframes, que fijan la estructura de cada vista, y luego se llevó a mockups con la identidad visual. Aquí se ve la misma vista en ambas etapas. La interfaz es responsive y usa el lenguaje del usuario.')
  await imagenEn(s, CAP('wf-04-registrar-paso1'), M, 1.55, 5.75, 4.55, 'wireframe registrar')
  await imagenEn(s, CAP('mk-04-registrar-paso1'), 6.98, 1.55, 5.75, 4.55, 'mockup registrar')
  s.addImage({ data: await icono('arrow-right', '#6D5DFC'), x: 6.4, y: 3.55, w: 0.5, h: 0.5, objectName: 'flecha' })
  texto(s, 'Wireframe: estructura', { x: M, y: 6.2, w: 5.75, h: 0.4, fontSize: 15, bold: true, align: 'center', color: '4B4867' })
  texto(s, 'Mockup: diseño final en la aplicación', { x: 6.98, y: 6.2, w: 5.75, h: 0.4, fontSize: 15, bold: true, align: 'center', color: '4B4867' })
}

// ================================================================= 9. Arquitectura
{
  const s = diapositiva('Diseño y arquitectura', 'Arquitectura de la solución',
    'Se adoptó la arquitectura propuesta: el usuario usa una aplicación React, que se comunica por HTTPS con una API REST en Spring Boot, que guarda los datos en MySQL. La seguridad va en su propia capa, con un JWT en cookie protegida. Alrededor están Git, Docker, CI/CD, la nube y la observabilidad; las últimas corresponden a las siguientes fases.')
  await imagenEn(s, DG('dg-02-arquitectura'), M, 1.4, 4.0, 5.45, 'diagrama de arquitectura')
  const capas = [
    ['monitor-smartphone', 'Frontend', 'React 19 + Vite · React Router · fetch', C.accent1],
    ['shield-check', 'Seguridad', 'Spring Security · JWT en cookie HttpOnly · BCrypt', C.accent2],
    ['server', 'Backend', 'Spring Boot 4.1 · Java 21 · 62 endpoints REST', C.accent2],
    ['database', 'Datos', 'MySQL 8.4 · 17 tablas · migraciones Flyway', C.accent3],
    ['git-branch', 'Transversal', 'Git con ramas y Docker; CI/CD y nube en Fase III', C.accent6],
  ]
  for (const [i, [ic, tit, desc, col]] of capas.entries()) {
    const y = 1.5 + i * 1.05
    await circuloIcono(s, ic, 5.1, y, 0.7, col)
    texto(s, tit, { x: 6.0, y: y - 0.02, w: 6.6, h: 0.4, fontSize: 18, bold: true })
    texto(s, desc, { x: 6.0, y: y + 0.36, w: 6.6, h: 0.4, fontSize: 15, color: '4B4867' })
  }
}

// ================================================================= 10. Capas del backend
pres.addSection({ title: 'Construcción' })
{
  const s = diapositiva('Construcción', 'Backend en Spring Boot por capas',
    'El backend se organizó por módulos y, dentro de cada uno, por las capas propuestas: controlador, servicio y repositorio, con DTO y Bean Validation. Las reglas de negocio están en los servicios y en el dominio. En total hay 62 endpoints REST, repartidos como muestra el gráfico.')
  await imagenEn(s, DG('dg-03-capas'), M, 1.4, 5.6, 5.4, 'diagrama de capas')
  s.addChart(pres.ChartType.bar, [{ name: 'Endpoints', labels: ['indicadores', 'auditoria', 'notificaciones', 'auth', 'usuarios', 'solicitudes', 'catalogos'], values: [1, 2, 3, 7, 11, 14, 24] }], {
    x: 6.6, y: 1.45, w: 6.13, h: 4.6, barDir: 'bar', barGapWidthPct: 45, chartColors: ['6D5DFC'],
    showTitle: true, title: 'Endpoints REST por módulo (62)', titleFontSize: 16, titleColor: '1F1B3D', titleFontFace: '+mn-lt',
    showLegend: false, catAxisLabelColor: '1F1B3D', catAxisLabelFontSize: 13, catAxisLabelFontFace: '+mn-lt',
    valAxisHidden: true, valGridLine: { style: 'none' }, catGridLine: { style: 'none' },
    showValue: true, dataLabelPosition: 'outEnd', dataLabelColor: '1F1B3D', dataLabelFontSize: 13, dataLabelFontBold: true, dataLabelFontFace: '+mn-lt',
    objectName: 'gráfico endpoints por módulo',
  })
  texto(s, 'DTO + @Valid · @Service @Transactional · JPA · Problem Details', { x: 6.6, y: 6.2, w: 6.13, h: 0.45, fontSize: 14, color: '4B4867', align: 'center' })
}

// ================================================================= 11. Modelo de datos
{
  const s = diapositiva('Construcción', 'Persistencia en MySQL',
    'La tabla central es solicitud, con los once datos pedidos: código, usuario, categoría, descripción, ubicación, prioridad, fecha, estado, responsable, evidencias y comentarios. Cada cambio de estado queda en el historial, que da la trazabilidad. Son 17 tablas, creadas con migraciones Flyway.')
  await imagenEn(s, DG('dg-06-entidad-relacion'), M, 1.35, 8.6, 5.5, 'modelo entidad-relación')
  const datos = [['17', 'tablas'], ['21', 'claves foráneas'], ['11', 'datos de la solicitud'], ['2', 'migraciones Flyway']]
  for (const [i, [n, et]] of datos.entries()) {
    tarjeta(s, 9.55, 1.45 + i * 1.33, 3.18, 1.15, `dato ${et}`)
    texto(s, n, { x: 9.8, y: 1.55 + i * 1.33, w: 1.2, h: 0.9, fontSize: 36, bold: true, color: C.accent1, valign: 'middle' })
    texto(s, et, { x: 10.95, y: 1.55 + i * 1.33, w: 1.7, h: 0.9, fontSize: 15, color: '4B4867', valign: 'middle' })
  }
}

// ================================================================= 12. Estados
{
  const s = diapositiva('Construcción', 'Flujo de estados de una solicitud',
    'La solicitud recorre los seis estados propuestos, de Registrada a Cerrada. Cada paso tiene un solo rol autorizado: el supervisor evalúa y asigna, el técnico atiende y resuelve, y el solicitante confirma. Si no responde en tres días hábiles, se cierra sola. Un paso fuera de orden es rechazado por el servidor.')
  await imagenEn(s, DG('dg-07-estados'), M, 1.35, 4.4, 5.5, 'diagrama de estados')
  const roles = [
    ['clipboard-check', 'Supervisor', 'Evalúa, asigna técnico o cierra duplicadas', C.accent4],
    ['wrench', 'Técnico', 'Inicia, resuelve con nota o devuelve', C.accent2],
    ['user-check', 'Solicitante', 'Confirma y califica, o rechaza la solución', C.accent1],
    ['timer', 'Sistema', 'Cierra sola a los 3 días hábiles sin respuesta', '6B6880'],
  ]
  for (const [i, [ic, tit, desc, col]] of roles.entries()) {
    const y = 1.55 + i * 1.15
    await circuloIcono(s, ic, 5.6, y, 0.75, col)
    texto(s, tit, { x: 6.55, y, w: 6.1, h: 0.4, fontSize: 18, bold: true })
    texto(s, desc, { x: 6.55, y: y + 0.4, w: 6.1, h: 0.4, fontSize: 15, color: '4B4867' })
  }
  tarjeta(s, 5.6, 6.05, 7.13, 0.75, 'regla 409')
  texto(s, 'Una transición fuera de orden responde 409, aunque se llame directo a la API.', { x: 5.85, y: 6.05, w: 6.7, h: 0.75, fontSize: 15, bold: true, color: C.accent1, valign: 'middle' })
}

// ================================================================= 13. Frontend React
{
  const s = diapositiva('Construcción', 'Frontend en React',
    'En el frontend se aplicaron los conceptos del curso: componentes reutilizables, props, estado, eventos, listas y renderizado condicional. Los datos se obtienen con fetch y la sesión se comparte con Context. Los formularios se validan en el cliente y de nuevo en el servidor.')
  const conceptos = [
    ['component', 'Componentes', 'Boton, Campo, Modal, LineaTiempo'],
    ['sliders-horizontal', 'Props y estado', 'useState en formularios y filtros'],
    ['mouse-pointer-click', 'Eventos', 'onSubmit, onChange, onBlur'],
    ['list', 'Listas', 'Tablas y tarjetas con map y key'],
    ['split', 'Renderizado condicional', 'Acciones según rol y estado'],
    ['plug', 'fetch y Context', 'Cliente único, useCarga y sesión'],
  ]
  for (const [i, [ic, tit, desc]] of conceptos.entries()) {
    const x = M + (i % 3) * 4.1
    const y = 1.6 + Math.floor(i / 3) * 2.45
    tarjeta(s, x, y, 3.85, 2.2, `concepto ${tit}`)
    await circuloIcono(s, ic, x + 0.3, y + 0.3, 0.7, C.accent1)
    texto(s, tit, { x: x + 0.3, y: y + 1.15, w: 3.3, h: 0.45, fontSize: 18, bold: true })
    texto(s, desc, { x: x + 0.3, y: y + 1.6, w: 3.3, h: 0.45, fontSize: 15, color: '4B4867' })
  }
}

// ================================================================= 14. Seguridad
{
  const s = diapositiva('Construcción', 'Seguridad implementada',
    'La seguridad combina varias medidas: contraseñas cifradas con bloqueo tras tres intentos, sesión en una cookie que JavaScript no puede leer, autorización por rol y por propiedad, validación doble, control de archivos y ningún secreto en el código.')
  const items = [
    ['key-round', 'Contraseñas BCrypt', 'Bloqueo de 15 min tras 3 intentos'],
    ['cookie', 'JWT en cookie HttpOnly', 'JavaScript no puede leer la sesión'],
    ['users', 'Autorización por rol y propiedad', '403 por rol · 404 si no es tuya'],
    ['badge-check', 'Validación doble', 'En el formulario y con Bean Validation'],
    ['file-check', 'Evidencias seguras', 'Tipo real, tamaño y acceso controlado'],
    ['lock-keyhole', 'Sin secretos en el código', 'Variables de entorno y .env.example'],
  ]
  for (const [i, [ic, tit, desc]] of items.entries()) {
    const col = i % 2
    const fila = Math.floor(i / 2)
    const x = M + col * 6.2
    const y = 1.6 + fila * 1.6
    await circuloIcono(s, ic, x, y, 0.8, col === 0 ? C.accent2 : C.text2)
    texto(s, tit, { x: x + 1.05, y: y + 0.02, w: 4.9, h: 0.45, fontSize: 19, bold: true })
    texto(s, desc, { x: x + 1.05, y: y + 0.45, w: 4.9, h: 0.45, fontSize: 15, color: '4B4867' })
  }
}

// ================================================================= 15. Demostración
pres.addSection({ title: 'Demostración y cierre' })
{
  const s = diapositiva('Demostración y cierre', 'Demostración: el flujo completo',
    'A continuación se muestra el flujo propuesto para la demostración: iniciar sesión, registrar una solicitud, guardarla en MySQL, consultarla y cambiar su estado hasta cerrarla. Se usan tres cuentas: una estudiante, un supervisor y una técnica. El detalle de cada paso está en el guion de la demostración.')
  const pasos = [
    ['log-in', 'Iniciar sesión', 'Valeria · estudiante'],
    ['file-plus', 'Registrar', 'Solicitud de soporte TI'],
    ['database', 'Guardar', 'MySQL · código único'],
    ['search', 'Consultar', 'Detalle y línea de tiempo'],
    ['refresh-cw', 'Modificar estado', 'Supervisor → técnico → cierre'],
  ]
  for (const [i, [ic, tit, desc]] of pasos.entries()) {
    const x = M + i * 2.48
    if (i > 0) s.addImage({ data: await icono('chevron-right', '#9C99AE'), x: x - 0.42, y: 2.2, w: 0.35, h: 0.35, objectName: `flecha ${i}` })
    await circuloIcono(s, ic, x + 0.6, 1.75, 1.05, i === 4 ? C.accent3 : C.accent1)
    texto(s, `${i + 1}. ${tit}`, { x, y: 3.0, w: 2.25, h: 0.45, fontSize: 18, bold: true, align: 'center' })
    texto(s, desc, { x, y: 3.45, w: 2.25, h: 0.75, fontSize: 15, color: '4B4867', align: 'center' })
  }
  tarjeta(s, M, 4.6, W - 2 * M, 1.85, 'cuentas de la demostración')
  texto(s, 'Cuentas de la demostración', { x: M + 0.35, y: 4.8, w: 6, h: 0.45, fontSize: 18, bold: true })
  const cuentas = [['Solicitante', 'valeria.castro@unmsm.edu.pe'], ['Supervisor', 'jorge.salazar@unmsm.edu.pe'], ['Técnico', 'ana.torres@unmsm.edu.pe']]
  for (const [i, [rol, correo]] of cuentas.entries()) {
    texto(s, rol, { x: M + 0.35 + i * 4.05, y: 5.35, w: 3.8, h: 0.4, fontSize: 15, bold: true, color: C.accent1 })
    texto(s, correo, { x: M + 0.35 + i * 4.05, y: 5.75, w: 3.8, h: 0.4, fontSize: 14, color: '4B4867' })
  }
}

// ================================================================= 16. Avance y próximos pasos
{
  const s = diapositiva('Demostración y cierre', 'Avance y próximos pasos',
    'Los cinco módulos propuestos están implementados y funcionan de punta a punta, y el código está en un repositorio con ramas. Lo siguiente es la Fase III: pruebas automatizadas, Docker, CI/CD y despliegue en la nube; y luego la Fase IV: pruebas de carga y seguridad, observabilidad y manuales.')
  const modulos = ['Autenticación', 'Registro de solicitudes', 'Gestión de solicitudes', 'Dashboard', 'Administración']
  texto(s, 'Módulos del enunciado', { x: M, y: 1.5, w: 6, h: 0.45, fontSize: 18, bold: true })
  for (const [i, m] of modulos.entries()) {
    const y = 2.1 + i * 0.85
    tarjeta(s, M, y, 5.6, 0.68, `módulo ${m}`)
    s.addImage({ data: await icono('circle-check', '#14A06B'), x: M + 0.2, y: y + 0.14, w: 0.4, h: 0.4, objectName: `check ${m}` })
    texto(s, `${i + 1}. ${m}`, { x: M + 0.75, y, w: 3.4, h: 0.68, fontSize: 16, bold: true, valign: 'middle' })
    texto(s, 'Implementado', { x: M + 4.1, y, w: 1.35, h: 0.68, fontSize: 14, color: '14A06B', bold: true, valign: 'middle', align: 'right' })
  }
  const fases = [
    ['III', 'APIs, nube, DevOps y seguridad', 'Semanas 11 a 13', 'Pruebas automatizadas desde los escenarios BDD · Docker · CI/CD con GitHub Actions · despliegue en la nube · revisión OWASP', C.accent1],
    ['IV', 'Calidad, observabilidad y entrega', 'Semanas 14 a 16', 'Pruebas de carga y seguridad · trazas con OpenTelemetry · alertas · manuales · sustentación final', C.text2],
  ]
  for (const [i, [n, tit, sem, desc, col]] of fases.entries()) {
    const y = 1.5 + i * 2.6
    tarjeta(s, 6.75, y, 5.98, 2.35, `fase ${n}`)
    s.addShape(pres.ShapeType.ellipse, { x: 7.05, y: y + 0.3, w: 0.8, h: 0.8, fill: { color: col }, line: { type: 'none' }, objectName: `círculo fase ${n}` })
    texto(s, n, { x: 7.05, y: y + 0.3, w: 0.8, h: 0.8, fontSize: 20, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' })
    texto(s, tit, { x: 8.1, y: y + 0.28, w: 4.4, h: 0.45, fontSize: 18, bold: true })
    texto(s, sem, { x: 8.1, y: y + 0.72, w: 4.4, h: 0.4, fontSize: 14, color: '6B6880' })
    texto(s, desc, { x: 7.05, y: y + 1.25, w: 5.45, h: 0.95, fontSize: 14, color: '4B4867' })
  }
}

// ================================================================= 17. Cierre
{
  const s = diapositiva('Demostración y cierre', 'Cierre',
    'En resumen, se especificó el sistema, se diseñó y se construyó de punta a punta con React, Spring Boot y MySQL. Hoy ya permite registrar, gestionar, priorizar, atender y monitorear solicitudes. Muchas gracias; quedamos atentos a sus preguntas.', 'OSCURO')
  s.addImage({ path: join(RAIZ, 'frontend', 'public', 'marca', 'logo-sigsu-blanco.png'), x: 0.9, y: 0.8, w: 0.75, h: 0.84, objectName: 'logo' })
  texto(s, 'SIGSU-SM', { x: 1.85, y: 0.95, w: 5, h: 0.6, fontSize: 24, bold: true, color: 'FFFFFF', valign: 'middle' })
  texto(s, 'Gracias', { x: 0.9, y: 2.6, w: 9, h: 1.2, fontSize: 60, bold: true, color: 'FFFFFF' })
  texto(s, 'Registra. Sigue. Resuelve.', { x: 0.9, y: 3.85, w: 9, h: 0.6, fontSize: 26, bold: true, color: 'B8A9FF' })
  texto(s, '¿Preguntas?', { x: 0.9, y: 4.7, w: 9, h: 0.5, fontSize: 20, color: 'D9D4FE' })
  texto(s, 'Leslie Díaz  ·  leslie.diaz1@unmsm.edu.pe', { x: 0.9, y: 6.55, w: 10, h: 0.4, fontSize: 14, color: 'C9C4E6' })
}

await pres.writeFile({ fileName: SALIDA })
await applyTheme(SALIDA, THEME)
console.log('  ', SALIDA.split(/[\\/]/).pop())

// ---------------------------------------------------------------- guion en Word
const hijos = [...portadaDoc('Guion de exposición')]
let minutos = 0
for (const [i, [titulo, guion]] of notas.entries()) {
  const palabras = guion.split(/\s+/).length
  minutos += palabras / 130
  hijos.push(h1(`Diapositiva ${i + 1}. ${titulo}`))
  hijos.push(p([t(`Duración aproximada: ${Math.max(20, Math.round((palabras / 130) * 6) * 10)} segundos`, { italics: true, size: 18 })]))
  hijos.push(p(guion))
}
hijos.push(h1('Tiempo total'))
hijos.push(p(`Exposición: unos ${Math.round(minutos)} minutos, más la demostración en vivo (unos 8 minutos, guion EXP-03).`))
await guardarDocx(join(DOCS, 'EXP-02_Guion_de_exposicion.docx'), hijos)
await guionDemostracion(DOCS)

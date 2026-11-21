// Genera los documentos de especificación (specs/documentos/*.docx), los escenarios BDD
// (specs/features/*.feature) y las figuras (specs/generador/figuras/*.png).
// Uso: npm run generar
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Paragraph } from 'docx'
import { ANCHO, ANCHO_H, espacio, guardarDocx, h1, h2, imagen, lista, p, portada, t, tabla } from './formato.mjs'
import { epicas, historias, tema } from './datos-historias.mjs'
import * as S from './datos-specs.mjs'

const AQUI = dirname(fileURLToPath(import.meta.url))
const DOCS = join(AQUI, '..', 'documentos')
const FEATURES = join(AQUI, '..', 'features')
const FIGURAS = join(AQUI, 'figuras')

// Nombre corto de cada historia (títulos y tablas)
const NOMBRE = {
  'HU-01': 'Iniciar sesión', 'HU-02': 'Crear cuenta', 'HU-03': 'Verificar correo', 'HU-04': 'Recuperar contraseña',
  'HU-05': 'Mi perfil', 'HU-06': 'Cambiar contraseña', 'HU-07': 'Registrar solicitud', 'HU-08': 'Registrar consulta',
  'HU-09': 'Adjuntar evidencias', 'HU-10': 'Aviso de posible duplicado', 'HU-11': 'Consultar mis solicitudes',
  'HU-12': 'Detalle y línea de tiempo', 'HU-13': 'Solicitudes por evaluar', 'HU-14': 'Asignar técnico y prioridad',
  'HU-15': 'Cerrar duplicada o improcedente', 'HU-16': 'Bandeja del técnico', 'HU-17': 'Iniciar atención',
  'HU-18': 'Devolver al supervisor', 'HU-19': 'Registrar solución', 'HU-20': 'Confirmar y calificar',
  'HU-21': 'Rechazar solución', 'HU-22': 'Reasignar y repriorizar', 'HU-23': 'Cierre automático',
  'HU-24': 'Comentarios', 'HU-25': 'Notificaciones', 'HU-26': 'Avisos de vencimiento', 'HU-27': 'Dashboard de indicadores',
  'HU-28': 'Seguimiento y exportación', 'HU-29': 'Carga del equipo', 'HU-30': 'Historial de atenciones',
  'HU-31': 'Gestionar usuarios', 'HU-32': 'Roles y permisos', 'HU-33': 'Gestionar categorías', 'HU-34': 'Prioridades y plazos',
  'HU-35': 'Presentación de estados', 'HU-36': 'Áreas responsables', 'HU-37': 'Ubicaciones', 'HU-38': 'Configuración',
  'HU-39': 'Auditoría', 'HU-40': 'Asistente',
  'HU-41': 'Asignación inmediata de urgencias', 'HU-42': 'Completar la solicitud con IA',
}
const PRIORIDAD = { Must: 'Imprescindible', Should: 'Importante', Could: 'Deseable' }

const enunciado = (h) => `Como ${h.rol}, quiero ${h.quiero} para ${h.para}.`
const epica = (id) => epicas.find((e) => e.id === id)
const delaEpica = (id) => historias.filter((h) => h.epica === id)

// ------------------------------------------------------------ Figuras
function generarFiguras() {
  mkdirSync(FIGURAS, { recursive: true })
  const resumen = {
    tema: tema.nombre,
    epicas: epicas.map((e) => ({
      id: e.id,
      nombre: e.nombre,
      historias: delaEpica(e.id).map((h) => h.id),
      puntos: delaEpica(e.id).reduce((a, h) => a + h.puntos, 0),
      prioridades: Object.fromEntries(['Must', 'Should', 'Could'].map((m) => [m, delaEpica(e.id).filter((h) => h.prioridad === m).length])),
    })),
  }
  writeFileSync(join(FIGURAS, 'resumen.json'), JSON.stringify(resumen, null, 2))
  execFileSync('python', ['-I', join(AQUI, 'figuras.py')], { stdio: 'inherit' })
}

// ------------------------------------------------------------ Formato común
const figura = (nombre, anchoPx) => imagen(join(FIGURAS, nombre), anchoPx)
const guardar = (nombre, hijos, horizontal) => guardarDocx(join(DOCS, nombre), hijos, horizontal)

// ------------------------------------------------------------ ESP-01 Épicas
async function docEpicas() {
  const problemas = [...new Set(epicas.flatMap((e) => e.problemas))]
  await guardar('ESP-01_Epicas.docx', [
    ...portada('Épicas'),
    h1('1. Tema'),
    p([t(tema.nombre, { bold: true })]),
    p(tema.descripcion),
    h1('2. Mapa de épicas e historias'),
    figura('fig-mapa-epicas.png', 600),
    h1('3. Épicas'),
    tabla(
      ['ID', 'Épica', 'Módulo del enunciado', 'Descripción', 'Valor para el usuario'],
      epicas.map((e) => [e.id, e.nombre, e.modulo, e.descripcion, e.valor]),
      [11, 15, 17, 30, 27],
      ANCHO,
    ),
    h1('4. Problemas del enunciado y épicas que los resuelven'),
    tabla(['Problema', 'Épicas'], problemas.map((pr) => [pr, epicas.filter((e) => e.problemas.includes(pr)).map((e) => `${e.id} ${e.nombre}`).join('; ')]), [45, 55], ANCHO),
    h1('5. Historias por épica'),
    tabla(
      ['Épica', 'Historias', 'Total de historias', 'Puntos'],
      epicas.map((e) => [`${e.id} ${e.nombre}`, delaEpica(e.id).map((h) => h.id).join(', '), String(delaEpica(e.id).length), String(delaEpica(e.id).reduce((a, h) => a + h.puntos, 0))]),
      [30, 40, 15, 15],
      ANCHO,
    ),
  ])
}

// ------------------------------------------------------------ ESP-02 Historias de usuario
async function docHistorias() {
  const hijos = [...portada('Historias de usuario')]
  hijos.push(h1('1. Formato y escalas'))
  hijos.push(p('Cada historia sigue el formato: Como [rol], quiero [acción] para [beneficio].'))
  hijos.push(
    tabla(
      ['Prioridad', 'Significado'],
      [
        ['Imprescindible (Must)', 'Sin ella no se cumple el enunciado; forma parte del MVP.'],
        ['Importante (Should)', 'Aporta valor alto; se entrega en el MVP o en el release candidate.'],
        ['Deseable (Could)', 'Mejora la experiencia; se entrega si el tiempo lo permite.'],
      ],
      [30, 70],
      ANCHO,
    ),
  )
  hijos.push(espacio())
  hijos.push(
    tabla(
      ['Entrega', 'Significado'],
      [
        ['MVP', 'Producto mínimo funcional de la semana 10: flujo completo de punta a punta.'],
        ['RC', 'Release candidate: completa los cinco módulos del enunciado.'],
      ],
      [30, 70],
      ANCHO,
    ),
  )
  hijos.push(p('Estimación en puntos de historia con la escala 1, 2, 3, 5 y 8.', { parrafo: { spacing: { before: 120, after: 120 } } }))
  let n = 2
  for (const e of epicas) {
    hijos.push(h1(`${n++}. ${e.id} ${e.nombre}`))
    hijos.push(
      tabla(
        ['ID', 'Historia de usuario', 'Prioridad', 'Puntos', 'Entrega'],
        delaEpica(e.id).map((h) => [h.id, enunciado(h), PRIORIDAD[h.prioridad], String(h.puntos), h.entrega]),
        [9, 57, 14, 9, 11],
        ANCHO,
      ),
    )
  }
  const total = historias.reduce((a, h) => a + h.puntos, 0)
  hijos.push(h1(`${n++}. Resumen`))
  hijos.push(figura('fig-puntos-epicas.png', 520))
  hijos.push(
    tabla(
      ['Prioridad', 'Historias', 'Puntos'],
      ['Must', 'Should', 'Could'].map((k) => [PRIORIDAD[k], String(historias.filter((h) => h.prioridad === k).length), String(historias.filter((h) => h.prioridad === k).reduce((a, h) => a + h.puntos, 0))]).concat([['Total', String(historias.length), String(total)]]),
      [50, 25, 25],
      ANCHO,
    ),
  )
  hijos.push(espacio())
  hijos.push(
    tabla(
      ['Entrega', 'Historias', 'Puntos'],
      ['MVP', 'RC'].map((k) => [k, String(historias.filter((h) => h.entrega === k).length), String(historias.filter((h) => h.entrega === k).reduce((a, h) => a + h.puntos, 0))]),
      [50, 25, 25],
      ANCHO,
    ),
  )
  hijos.push(h1(`${n++}. Verificación INVEST`))
  hijos.push(tabla(['Letra', 'Criterio', 'Cómo se cumple'], S.invest, [8, 20, 72], ANCHO))
  await guardar('ESP-02_Historias_de_usuario.docx', hijos)
}

// ------------------------------------------------------------ ESP-03 División de historias
async function docDivision() {
  const hijos = [...portada('División de historias')]
  hijos.push(h1('1. Historias divididas'))
  S.division.forEach((d, i) => {
    hijos.push(h2(`1.${i + 1}. ${d.original}`))
    hijos.push(p([t('Técnica: ', { bold: true }), t(d.tecnica)]))
    hijos.push(p([t('Justificación: ', { bold: true }), t(d.razon)]))
    hijos.push(tabla(['Historia resultante', 'Nombre'], d.resultado.map((id) => [id, NOMBRE[id]]), [25, 75], ANCHO))
  })
  hijos.push(h1('2. Divisiones descartadas'))
  hijos.push(tabla(['Propuesta', 'Motivo'], S.divisionDescartada, [35, 65], ANCHO))
  hijos.push(h1('3. Escenarios que se mantienen como criterios de aceptación'))
  hijos.push(
    tabla(
      ['Escenario', 'Historia a la que pertenece'],
      [
        ['Contraseña incorrecta', 'HU-01 Iniciar sesión'],
        ['Bloqueo tras tres intentos fallidos', 'HU-01 Iniciar sesión'],
        ['Cuenta sin verificar o inactiva', 'HU-01 Iniciar sesión'],
        ['Datos incompletos al registrar', 'HU-07 Registrar solicitud'],
        ['Calificación baja sin comentario', 'HU-20 Confirmar y calificar'],
        ['Técnico con solicitudes abiertas', 'HU-31 Gestionar usuarios'],
      ],
      [50, 50],
      ANCHO,
    ),
  )
  await guardar('ESP-03_Division_de_historias.docx', hijos)
}

// ------------------------------------------------------------ ESP-04 Tareas
function tareasDe(h) {
  const base = h.tareas.map(([capa, texto], i) => ({ id: `T-${h.id.slice(3)}.${i + 1}`, capa, texto, estado: 'Terminada' }))
  base.push({ id: `T-${h.id.slice(3)}.${base.length + 1}`, capa: 'Pruebas', texto: `Automatizar los escenarios BDD de ${h.id}`, estado: 'Pendiente' })
  return base
}

async function docTareas() {
  const hijos = [...portada('Tareas')]
  const todas = historias.flatMap((h) => tareasDe(h).map((x) => ({ ...x, hu: h.id })))
  let n = 1
  for (const e of epicas) {
    hijos.push(h1(`${n++}. ${e.id} ${e.nombre}`))
    hijos.push(
      tabla(
        ['ID', 'Historia', 'Capa', 'Tarea', 'Estado'],
        delaEpica(e.id).flatMap((h) => tareasDe(h).map((x) => [x.id, `${h.id} ${NOMBRE[h.id]}`, x.capa, x.texto, x.estado])),
        [10, 20, 13, 45, 12],
        ANCHO,
      ),
    )
  }
  const capas = ['Frontend', 'Backend', 'Base de datos', 'Pruebas']
  hijos.push(h1(`${n++}. Resumen por capa`))
  hijos.push(
    tabla(
      ['Capa', 'Tareas', 'Terminadas', 'Pendientes'],
      capas.map((c) => {
        const del = todas.filter((x) => x.capa === c)
        return [c, String(del.length), String(del.filter((x) => x.estado === 'Terminada').length), String(del.filter((x) => x.estado === 'Pendiente').length)]
      }).concat([['Total', String(todas.length), String(todas.filter((x) => x.estado === 'Terminada').length), String(todas.filter((x) => x.estado === 'Pendiente').length)]]),
      [40, 20, 20, 20],
      ANCHO,
    ),
  )
  await guardar('ESP-04_Tareas.docx', hijos)
}

// ------------------------------------------------------------ ESP-05 Criterios de aceptación
async function docCriterios() {
  const hijos = [...portada('Criterios de aceptación')]
  let n = 1
  for (const e of epicas) {
    hijos.push(h1(`${n++}. ${e.id} ${e.nombre}`))
    for (const h of delaEpica(e.id)) {
      hijos.push(h2(`${h.id} ${NOMBRE[h.id]}`))
      hijos.push(p(enunciado(h)))
      hijos.push(...lista(h.criterios, true))
    }
  }
  await guardar('ESP-05_Criterios_de_aceptacion.docx', hijos)
}

// ------------------------------------------------------------ ESP-06 Specs
async function docSpecs() {
  const hijos = [...portada('Especificaciones (specs)')]
  hijos.push(h1('1. Roles y alcance de datos'))
  hijos.push(tabla(['Rol', 'Funciones', 'Solicitudes que ve'], S.roles, [18, 57, 25], ANCHO))
  hijos.push(h1('2. Acceso y sesión'))
  hijos.push(tabla(['Regla', 'Valor'], S.reglasAcceso, [28, 72], ANCHO))
  hijos.push(h1('3. Datos de la solicitud'))
  hijos.push(tabla(['Campo', 'Quién lo registra', 'Formato', 'Obligatorio', 'Regla'], S.campos, [15, 18, 30, 12, 25], ANCHO))
  hijos.push(h1('4. Código de la solicitud'))
  hijos.push(p('Formato SOL-AAAA-NNNNNN, donde AAAA es el año de registro y NNNNNN un correlativo anual de seis dígitos. El correlativo se obtiene con bloqueo de fila, por lo que dos registros simultáneos nunca reciben el mismo número. Ejemplo: SOL-2026-000123.'))
  hijos.push(h1('5. Estados y transiciones'))
  hijos.push(figura('fig-estados.png', 600))
  hijos.push(tabla(['N.º', 'Estado', 'Significado para el solicitante'], S.estados, [8, 20, 72], ANCHO))
  hijos.push(espacio())
  hijos.push(tabla(['De', 'A', 'Acción', 'Quién', 'Requisito'], S.transiciones, [15, 15, 15, 20, 35], ANCHO))
  hijos.push(espacio())
  hijos.push(...lista(S.reglasEstados))
  hijos.push(h1('6. Prioridades y plazos'))
  hijos.push(tabla(['Prioridad', 'Plazo de atención', 'Uso inicial'], S.prioridades, [18, 22, 60], ANCHO))
  hijos.push(espacio())
  hijos.push(tabla(['Concepto', 'Regla'], S.reglasPlazos, [28, 72], ANCHO))
  hijos.push(h1('7. Posibles duplicados y seguimiento'))
  hijos.push(...lista(S.reglasDuplicados))
  hijos.push(h1('8. Evidencias'))
  hijos.push(tabla(['Aspecto', 'Regla'], S.reglasEvidencias, [28, 72], ANCHO))
  hijos.push(h1('9. Notificaciones'))
  hijos.push(tabla(['Evento', 'Destinatarios', 'Canal'], S.notificaciones, [25, 45, 30], ANCHO))
  hijos.push(p('Quien realiza la acción no recibe aviso de su propia acción, salvo la constancia de registro.', { parrafo: { spacing: { before: 120 } } }))
  hijos.push(h1('10. Indicadores del dashboard'))
  hijos.push(tabla(['N.º', 'Indicador', 'Cálculo', 'Presentación'], S.indicadores, [7, 23, 45, 25], ANCHO))
  hijos.push(h1('11. Validaciones y mensajes'))
  hijos.push(tabla(['Campo', 'Condición', 'Mensaje'], S.mensajes, [20, 22, 58], ANCHO))
  hijos.push(h1('12. Respuestas de la API'))
  hijos.push(tabla(['Código HTTP', 'Uso'], S.codigosHttp, [18, 82], ANCHO))
  hijos.push(h1('13. Reglas de interfaz'))
  hijos.push(tabla(['Aspecto', 'Regla'], S.reglasInterfaz, [24, 76], ANCHO))
  await guardar('ESP-06_Especificaciones.docx', hijos)
}

// ------------------------------------------------------------ ESP-07 Escenarios BDD
async function docEscenarios() {
  const hijos = [...portada('Escenarios BDD')]
  hijos.push(p('Formato Dado–Cuando–Entonces (Gherkin en español).'))
  let n = 1
  for (const e of epicas) {
    hijos.push(h1(`${n++}. Característica: ${e.id} ${e.nombre}`))
    for (const h of delaEpica(e.id)) {
      hijos.push(h2(`${h.id} ${NOMBRE[h.id]}`))
      for (const esc of h.escenarios) {
        hijos.push(p([t('Escenario: ', { bold: true }), t(esc.t, { bold: true })], { parrafo: { spacing: { before: 120, after: 60 }, keepNext: true } }))
        esc.p.forEach(([palabra, texto], i) =>
          hijos.push(
            new Paragraph({
              children: [t(palabra + ' ', { bold: true }), t(texto)],
              indent: { left: palabra === 'Y' ? 720 : 360 },
              spacing: { after: 40 },
              keepNext: i < esc.p.length - 1,
            }),
          ),
        )
      }
    }
  }
  await guardar('ESP-07_Escenarios_BDD.docx', hijos)
}

// ------------------------------------------------------------ ESP-08 Matriz de trazabilidad
async function docMatriz() {
  const hijos = [...portada('Matriz de trazabilidad')]
  hijos.push(h1('1. Historias, vistas, API y escenarios'))
  hijos.push(
    tabla(
      ['Historia', 'Épica', 'Vistas', 'Endpoints o componente', 'Escenarios', 'Entrega', 'Estado'],
      historias.map((h) => [
        `${h.id} ${NOMBRE[h.id]}`,
        h.epica,
        h.vistas.map((v) => `${v} ${S.vistas[v]}`).join('; '),
        h.endpoints.join('; '),
        String(h.escenarios.length),
        h.entrega,
        'Implementada',
      ]),
      [17, 7, 20, 34, 8, 7, 9],
      ANCHO_H,
    ),
  )
  hijos.push(h1('2. Módulos del enunciado'))
  hijos.push(
    tabla(
      ['Módulo', 'Épicas', 'Historias'],
      [...new Set(epicas.map((e) => e.modulo))].map((m) => {
        const eps = epicas.filter((e) => e.modulo === m)
        return [m, eps.map((e) => e.id).join(', '), eps.flatMap((e) => delaEpica(e.id).map((h) => h.id)).join(', ')]
      }),
      [30, 20, 50],
      ANCHO_H,
    ),
  )
  hijos.push(h1('3. Campos de la solicitud'))
  hijos.push(
    tabla(
      ['Campo', 'Historias'],
      [
        ['Código', 'HU-07'], ['Usuario', 'HU-01, HU-07'], ['Categoría', 'HU-07, HU-08, HU-14, HU-33'], ['Descripción', 'HU-07'],
        ['Ubicación', 'HU-07, HU-37'], ['Prioridad', 'HU-07, HU-14, HU-22, HU-34'], ['Fecha', 'HU-07, HU-12'],
        ['Estado', 'HU-13 a HU-23'], ['Responsable', 'HU-14, HU-22'], ['Evidencias', 'HU-09'], ['Comentarios', 'HU-24'],
      ],
      [30, 70],
      ANCHO_H,
    ),
  )
  hijos.push(h1('4. Indicadores del dashboard'))
  hijos.push(tabla(['Indicador', 'Historia'], S.indicadores.map((i) => [`${i[0]}. ${i[1]}`, 'HU-27']), [70, 30], ANCHO_H))
  await guardar('ESP-08_Matriz_de_trazabilidad.docx', hijos, true)
}

// ------------------------------------------------------------ Archivos .feature
function features() {
  mkdirSync(FEATURES, { recursive: true })
  for (const e of epicas) {
    const lineas = ['# language: es', `Característica: ${e.id} ${e.nombre}`, `  ${e.descripcion}`, '']
    for (const h of delaEpica(e.id)) {
      for (const esc of h.escenarios) {
        lineas.push(`  @${h.id}`, `  Escenario: ${esc.t}`)
        esc.p.forEach(([palabra, texto]) => lineas.push(`    ${palabra} ${texto}`))
        lineas.push('')
      }
    }
    const archivo = `${e.id}_${e.nombre.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}.feature`
    writeFileSync(join(FEATURES, archivo), lineas.join('\n'))
    console.log('  ', archivo)
  }
}

// ------------------------------------------------------------ Ejecución
mkdirSync(DOCS, { recursive: true })
console.log('Figuras')
generarFiguras()
console.log('Documentos')
await docEpicas()
await docHistorias()
await docDivision()
await docTareas()
await docCriterios()
await docSpecs()
await docEscenarios()
await docMatriz()
console.log('Escenarios Gherkin')
features()
const escenarios = historias.reduce((a, h) => a + h.escenarios.length, 0)
console.log(`Listo: ${epicas.length} épicas, ${historias.length} historias, ${escenarios} escenarios.`)

// Documentos finales (Fases III y IV) en specs/documentos:
//   PRU-01 Informe de pruebas · MAN-01 Manual de usuario · MAN-02 Manual técnico · INF-02 Informe final
// Requiere las capturas (npm run capturas) y los diagramas (npm run diagramas). Uso: npm run final
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Paragraph } from 'docx'
import { campo, guardarDocx, h1, h2, imagen, lista, p, pieFigura, portada, t, tabla } from './formato.mjs'
import { epicas, historias } from './datos-historias.mjs'
import { HERRAMIENTA, problemas, reglasIA, RESPONSABLE, usosIA } from './generar-proyecto.mjs'

const AQUI = dirname(fileURLToPath(import.meta.url))
const DOCS = join(AQUI, '..', 'documentos')
const DG = (n) => join(AQUI, 'diagramas', `${n}.png`)
const CAP = (n) => join(AQUI, 'capturas', `${n}.png`)
const VERSION_FINAL = 'Versión 2.0 · 17/11/2026'

// Estado del despliegue. Cambiar a true cuando https://sigsu-sm.vercel.app permita iniciar sesión.
const BACKEND_EN_LINEA = false
const URL_APP = 'https://sigsu-sm.vercel.app'
const URL_API = 'https://sigsu-sm-api.onrender.com'
const REPOSITORIO = 'https://github.com/LeslieDiazCh/sigsu-sm'

const PRUEBAS_BACKEND = 54
const PRUEBAS_FRONTEND = 32
const TOTAL_PRUEBAS = PRUEBAS_BACKEND + PRUEBAS_FRONTEND
const escenarios = historias.reduce((a, h) => a + h.escenarios.length, 0)

// Cada documento numera sus figuras y tablas desde 1
let numFigura = 0
let numTabla = 0
const reiniciar = () => { numFigura = 0; numTabla = 0 }
function figura(ruta, ancho, titulo) {
  if (!existsSync(ruta)) throw new Error(`Falta la imagen ${ruta}`)
  numFigura++
  return [imagen(ruta, ancho, { despues: 40, keepNext: true }), pieFigura(`Figura ${numFigura}. ${titulo}`)]
}
function tablaN(titulo, ...args) {
  numTabla++
  return [
    new Paragraph({ spacing: { before: 160, after: 80 }, keepNext: true, children: [t(`Tabla ${numTabla}. ${titulo}`, { bold: true, size: 19 })] }),
    tabla(...args),
  ]
}
const comando = (texto) => p([t(texto, { font: 'Consolas', size: 19 })], { parrafo: { indent: { left: 360 }, spacing: { after: 80 } } })
const guardar = (nombre, hijos) => guardarDocx(join(DOCS, nombre), hijos)

// Datos compartidos por varios documentos
const tiposDePrueba = [
  ['Unitarias (backend)', 'JUnit 5 y AssertJ', '27', 'Máquina de estados, plazos, días hábiles y límite de intentos'],
  ['Integración y API (backend)', 'Spring Boot Test, MockMvc y Testcontainers (MySQL 8.4)', '24', 'Inicio de sesión, flujo de 6 estados, permisos, asistente'],
  ['Seguridad de la API', 'MockMvc con Spring Security', '3', 'Token CSRF y cabeceras de seguridad'],
  ['Unitarias (frontend)', 'Vitest', '21', 'Validaciones del cliente y cliente HTTP'],
  ['Componentes (frontend)', 'Vitest y Testing Library', '11', 'Campo de formulario, registro en dos pasos y asistente'],
]
const cargaYEstres = [
  ['Carga (uso esperado)', '30 durante 2 minutos', '12 692', '72', '140 ms', '284 ms', '0'],
  ['Estrés', 'Hasta 200, por escalones', '35 052', '175', '387 ms', '924 ms', '0'],
]
const alertas = [
  ['BackendCaido', 'Prometheus no puede leer las métricas durante 1 minuto', 'Crítica'],
  ['ErroresDelServidor', 'Más de 3 respuestas 5xx por minuto durante 2 minutos', 'Alta'],
  ['RespuestaLenta', 'El 95 % de las consultas tarda más de 500 ms durante 5 minutos', 'Media'],
  ['SolicitudesVencidas', 'Más de 10 solicitudes vencidas durante 10 minutos', 'Media'],
  ['IntentosDeAccesoBloqueados', 'Más de 20 inicios de sesión rechazados en 5 minutos', 'Alta'],
]
const owasp = [
  ['A01 Control de acceso roto', 'Autorización por rol en las rutas y por propiedad en cada servicio; una solicitud ajena responde 404 y un paso fuera de orden, 409.'],
  ['A02 Fallas criptográficas', 'Contraseñas con BCrypt, JWT firmado, tokens guardados como hash, HTTPS con HSTS y conexión cifrada a la base de datos en la nube.'],
  ['A03 Inyección', 'Consultas con JPA y parámetros, validación con Bean Validation y análisis estático con Semgrep sin hallazgos.'],
  ['A04 Diseño inseguro', 'Reglas de negocio solo en el backend y escenarios de abuso en la especificación.'],
  ['A05 Configuración insegura', 'Cabeceras de seguridad (CSP, HSTS, X-Frame-Options, nosniff, aislamiento entre orígenes), errores sin trazas internas y contenedores sin usuario administrador.'],
  ['A06 Componentes vulnerables', 'Dependabot semanal, npm audit en cada Pull Request y acciones del pipeline fijadas por commit.'],
  ['A07 Fallas de autenticación', 'Bloqueo de la cuenta tras 3 intentos, límite de 10 intentos por minuto y por IP, verificación de correo y cookie HttpOnly, Secure y SameSite=Strict.'],
  ['A08 Integridad de software y datos', 'El despliegue solo ocurre si la integración continua pasa; migraciones versionadas con Flyway.'],
  ['A09 Registro y monitoreo', 'Logs con traceId, auditoría de accesos y acciones, métricas y alertas en Prometheus.'],
  ['A10 SSRF', 'El backend no descarga recursos de direcciones que envíe el usuario.'],
]
const defectos = [
  ['Tres pruebas esperaban 403 para una solicitud ajena', 'Revisión de las pruebas generadas con IA contra la especificación', 'La especificación indica 404 para no revelar que la solicitud existe; se corrigió la expectativa'],
  ['El backend no arrancaba con MySQL recién iniciado', 'Al levantar el entorno desde cero', 'La conexión pasó de cifrado desactivado a cifrado preferido'],
  ['El backend no arrancaba si la variable de trazas quedaba vacía', 'Contenedor en estado no saludable durante el escaneo de seguridad', 'La propiedad dejó de declararse vacía'],
  ['Tablas que desbordaban la página en celular', 'Auditoría visual automática de todas las vistas', 'Las tablas se muestran como fichas en celular'],
  ['El botón "Evaluar" quedaba fuera de la vista a 1366 px', 'Auditoría visual automática', 'La columna de acción quedó fija y la tabla se compactó'],
  ['Dos pestañas mostraban cuentas distintas con una sola sesión', 'Uso real durante la preparación de la demostración', 'Las pestañas se sincronizan al iniciar o cerrar sesión'],
  ['Vulnerabilidad moderada en la librería de avatares', 'npm audit', 'Se actualizó la dependencia'],
  ['Versión del servidor web expuesta y cabeceras ausentes en archivos estáticos', 'Escaneo con OWASP ZAP', 'Se ocultó la versión y se completaron las cabeceras'],
]
const estadoDespliegue = BACKEND_EN_LINEA
  ? `La aplicación está publicada en ${URL_APP}.`
  : `El frontend está publicado en ${URL_APP}. El backend está configurado en Render (${URL_API}) y su puesta en línea se encuentra en verificación; el sistema completo se demuestra en contenedores con el comando docker compose --profile app up -d.`

// =====================================================================================
// PRU-01 Informe de pruebas
// =====================================================================================
async function pru01() {
  reiniciar()
  const trazabilidad = [
    ['HU-01 Iniciar sesión', 'Inicio de sesión correcto · Credenciales incorrectas · Bloqueo tras tres intentos fallidos', 'AutenticacionApiTest'],
    ['HU-02 Crear cuenta', 'Correo no institucional', 'Registro.test.jsx · validaciones.test.js'],
    ['HU-07 Registrar solicitud', 'Registro correcto · Datos incompletos', 'FlujoSolicitudApiTest'],
    ['HU-09 Adjuntar evidencias', 'Archivo no permitido · Archivo demasiado grande', 'validaciones.test.js'],
    ['HU-12 Detalle y línea de tiempo', 'Consultar el avance · Solicitud de otra persona', 'FlujoSolicitudApiTest'],
    ['HU-13 Solicitudes por evaluar', 'Iniciar la evaluación · Solicitud de otra área', 'FlujoSolicitudApiTest'],
    ['HU-14 Asignar técnico y prioridad', 'Asignar al técnico sugerido', 'FlujoSolicitudApiTest · MaquinaEstadosTest · SolicitudPlazosTest'],
    ['HU-17 Iniciar atención', 'Iniciar la atención · Otro técnico intenta iniciarla', 'FlujoSolicitudApiTest'],
    ['HU-19 Registrar solución', 'Registrar la solución · Nota de solución muy corta', 'FlujoSolicitudApiTest'],
    ['HU-20 Confirmar y calificar', 'Confirmar y calificar', 'FlujoSolicitudApiTest'],
    ['HU-21 Rechazar solución', 'Reabrir la solicitud', 'FlujoSolicitudApiTest'],
    ['HU-23 Cierre automático', 'Cierre automático', 'DiasHabilesTest'],
    ['HU-26 Avisos de vencimiento', 'Aviso de vencimiento', 'SolicitudPlazosTest'],
    ['HU-32 Roles y permisos', 'Consultar la matriz (reglas por rol)', 'AutenticacionApiTest · FlujoSolicitudApiTest'],
    ['HU-40 Asistente', 'Consultar el estado de mis solicitudes · No revela solicitudes ajenas · Modo guiado · Mensaje demasiado largo', 'AsistenteApiTest · Asistente.test.jsx'],
  ]
  const hijos = [
    ...portada('Informe de pruebas', VERSION_FINAL),
    h1('1. Resumen'),
    ...tablaN('Resultado general', ['Tipo de prueba', 'Resultado'], [
      ['Pruebas automatizadas', `${TOTAL_PRUEBAS} pruebas (${PRUEBAS_BACKEND} de backend y ${PRUEBAS_FRONTEND} de frontend), todas aprobadas`],
      ['Aceptación', `15 historias clave trazadas a sus escenarios BDD y a pruebas automatizadas (de ${escenarios} escenarios escritos)`],
      ['Seguridad estática (SAST)', 'Semgrep con reglas OWASP Top 10: 0 hallazgos'],
      ['Dependencias', 'npm audit: 0 vulnerabilidades en producción'],
      ['Seguridad dinámica (DAST)', 'OWASP ZAP: 0 fallas, 64 controles aprobados y 4 advertencias informativas'],
      ['Carga', '30 usuarios simultáneos: 95 % de las consultas en 284 ms (requisito: 500 ms)'],
      ['Estrés', '200 usuarios simultáneos: sin errores; el percentil 95 sube a 924 ms'],
    ], [30, 70]),

    h1('2. Estrategia'),
    p('Las pruebas se derivan de la especificación: cada historia de usuario tiene criterios de aceptación y escenarios Dado/Cuando/Entonces, y las pruebas automatizadas verifican esos escenarios. Se prueba en capas: las reglas de negocio con pruebas unitarias rápidas, la API completa contra una base de datos real y temporal, y la interfaz con pruebas de componentes.'),
    ...tablaN('Tipos de prueba y herramientas', ['Tipo', 'Herramientas', 'Cantidad', 'Qué cubre'], tiposDePrueba, [24, 30, 10, 36]),
    ...figura(DG('gr-05-pruebas-tipo'), 500, 'Pruebas automatizadas por tipo'),
    h2('2.1. Ambiente de pruebas'),
    ...lista([
      'Las pruebas del backend usan el perfil "test": un MySQL 8.4 temporal creado con Testcontainers, las cuentas de demostración con una contraseña de prueba y el envío de correo simulado. No tocan la base de datos de desarrollo.',
      'Las pruebas del frontend corren en un navegador simulado (jsdom) y reemplazan la API por respuestas controladas.',
      'La integración continua ejecuta todas las pruebas en cada Pull Request.',
    ]),
    h2('2.2. Cómo ejecutarlas'),
    ...tablaN('Comandos', ['Parte', 'Comando', 'Resultado'], [
      ['Backend', 'cd backend y ./mvnw verify (requiere Docker)', `${PRUEBAS_BACKEND} pruebas e informe de cobertura`],
      ['Frontend', 'cd frontend y npm run test:cobertura', `${PRUEBAS_FRONTEND} pruebas e informe de cobertura`],
    ], [16, 50, 34]),

    h1('3. Pruebas unitarias, de integración y de API'),
    ...tablaN('Clases de prueba', ['Prueba', 'Tipo', 'Qué verifica', 'Casos'], [
      ['MaquinaEstadosTest', 'Unitaria', 'Las 8 transiciones: estado de origen, de destino y el único rol que puede ejecutarlas', '14'],
      ['SolicitudPlazosTest', 'Unitaria', 'Fecha límite por prioridad, recálculo al repriorizar, vencida y por vencer', '5'],
      ['DiasHabilesTest', 'Unitaria', 'Días hábiles del cierre automático, sin sábados ni domingos', '5'],
      ['LimiteIntentosFilterTest', 'Unitaria', 'Límite de intentos por IP en las rutas de acceso (429)', '3'],
      ['AutenticacionApiTest', 'Integración y API', 'Inicio de sesión, cookie HttpOnly, 401, 400 con error por campo, bloqueo (423) y 403 por rol', '7'],
      ['FlujoSolicitudApiTest', 'Integración y API', 'Recorrido completo de los 6 estados guardado en MySQL, y los códigos 400, 403, 404 y 409', '9'],
      ['AsistenteApiTest', 'Integración y API', 'Respuestas del asistente con enlaces, solicitudes ajenas no reveladas, límite de mensajes (429)', '7'],
      ['SeguridadApiTest', 'Seguridad', 'Petición sin token CSRF rechazada, flujo del navegador con el token, cabeceras de seguridad', '3'],
      ['SigsuApplicationTests', 'Arranque', 'La aplicación arranca con todas las migraciones aplicadas', '1'],
      ['validaciones.test.js', 'Unitaria', 'Correo institucional, contraseña, longitud de la descripción y evidencias', '16'],
      ['cliente.test.js', 'Unitaria', 'Envío del token CSRF, errores por campo, sesión vencida y error de red', '5'],
      ['Campo.test.jsx', 'Componente', 'Etiqueta asociada, error anunciado a lectores de pantalla y mostrar contraseña', '4'],
      ['Registro.test.jsx', 'Componente', 'Registro en dos pasos: no avanza con datos vacíos y valida correo y contraseñas', '3'],
      ['Asistente.test.jsx', 'Componente', 'Sugerencias por rol, respuesta con enlaces, historial y error del servidor', '4'],
    ], [24, 16, 50, 10]),
    h2('3.1. Cobertura'),
    ...tablaN('Cobertura de líneas', ['Parte', 'Cobertura', 'Comentario'], [
      ['Backend, total', '50 %', 'Los módulos centrales tienen más: comun (seguridad y errores) 75 %, asistente 64 %, notificaciones 58 %, solicitudes 53 %'],
      ['Backend, administración e indicadores', '24 % a 30 %', 'Probados de forma manual y con el recorrido en el navegador; es la principal oportunidad de mejora'],
      ['Frontend, validaciones', '100 %', 'Todas las reglas del cliente'],
      ['Frontend, componentes probados', '74 % a 84 %', 'Campo, registro y asistente'],
    ], [30, 16, 54]),

    h1('4. Pruebas de aceptación'),
    p('Las historias del flujo principal y las de seguridad se verifican con pruebas automatizadas que reproducen sus escenarios BDD.'),
    ...tablaN('Trazabilidad historia, escenario y prueba', ['Historia', 'Escenarios BDD', 'Prueba automatizada'], trazabilidad, [24, 44, 32]),

    h1('5. Pruebas funcionales y de extremo a extremo'),
    ...tablaN('Recorridos en el navegador', ['Recorrido', 'Qué verifica', 'Resultado'], [
      ['Flujo completo con cuatro cuentas', 'Registro, evaluación, asignación, atención, solución y confirmación en la interfaz real', 'Aprobado'],
      ['Auditoría visual de todas las vistas', '30 vistas de los 4 roles y de acceso en escritorio (1366 px) y celular (390 px): sin desbordes de página, sin errores de consola y sin respuestas fallidas de la API', 'Aprobado tras corregir 26 hallazgos de diseño'],
      ['Asistente', 'Pregunta, respuesta con enlaces y navegación al detalle', 'Aprobado'],
      ['Correos', 'Recuperación de contraseña y alerta de solicitud vencida recibidos en el buzón de prueba', 'Aprobado'],
      ['Sistema completo en contenedores', 'Inicio de sesión y consultas a través del servidor web con las cabeceras de seguridad', 'Aprobado'],
    ], [26, 54, 20]),
    ...figura(CAP('mk-19-usuarios-movil'), 200, 'Tabla de administración mostrada como fichas en celular'),

    h1('6. Pruebas de seguridad'),
    ...tablaN('Resultados', ['Prueba', 'Herramienta', 'Resultado'], [
      ['Análisis estático del código (SAST)', 'Semgrep con las reglas OWASP Top 10, Java y React', '0 hallazgos'],
      ['Dependencias vulnerables', 'npm audit y Dependabot', '0 vulnerabilidades en producción; se corrigió 1 moderada'],
      ['Análisis dinámico (DAST)', 'OWASP ZAP, escaneo de línea base sobre el sistema en contenedores', '0 fallas, 64 controles aprobados, 4 advertencias'],
      ['Pruebas de seguridad de la API', 'JUnit y MockMvc', 'CSRF, cabeceras, 401, 403, 404, bloqueo y límite de intentos: aprobadas'],
    ], [30, 40, 30]),
    ...tablaN('Advertencias del análisis dinámico', ['Advertencia', 'Decisión'], [
      ['Política de contenido con estilos en línea', 'Aceptada: React y los gráficos aplican estilos en línea; los scripts sí están restringidos al propio sitio'],
      ['Contenido almacenable en caché', 'Aceptada: son archivos estáticos públicos; la API responde sin almacenamiento en caché'],
      ['Comentarios sospechosos en el JavaScript', 'Falso positivo: textos de las librerías empaquetadas'],
      ['Aplicación web moderna', 'Informativa'],
    ], [38, 62]),
    ...tablaN('Revisión OWASP Top 10', ['Riesgo', 'Defensa en SIGSU-SM'], owasp, [28, 72]),

    h1('7. Pruebas de carga y de estrés'),
    p('Se usó k6. Cada usuario virtual se comporta como un supervisor: lista las solicitudes, abre un detalle, consulta el dashboard, las categorías y sus notificaciones, y espera un segundo.'),
    ...tablaN('Resultados', ['Escenario', 'Usuarios simultáneos', 'Peticiones', 'Por segundo', 'Tiempo medio', 'Percentil 95', 'Errores'], cargaYEstres, [18, 20, 12, 11, 13, 13, 13]),
    ...figura(DG('gr-06-carga-estres'), 440, 'Tiempos de respuesta en carga y en estrés'),
    ...lista([
      'Carga: se cumple el requerimiento RNF-05, que pide el 95 % de las consultas en menos de 500 ms.',
      'Estrés: con 200 usuarios simultáneos no falla ninguna petición, pero el percentil 95 sube a 924 ms. El sistema se degrada sin caerse; el límite cómodo en el equipo de prueba está entre 100 y 150 usuarios simultáneos.',
      'Las mediciones se hicieron en una laptop, con el backend en modo de desarrollo y MySQL en Docker. En un servidor dedicado los tiempos serán distintos.',
    ]),

    h1('8. Pruebas de usuario'),
    p('La usabilidad se revisó con un recorrido por tareas hecho por la responsable del proyecto en cada rol. Las pruebas con usuarios reales están planificadas con el siguiente guion y aún no se han ejecutado.'),
    ...tablaN('Guion de prueba con usuarios', ['Rol', 'Tarea', 'Se considera lograda si'], [
      ['Estudiante', 'Reportar que el proyector de un aula no funciona', 'Registra la solicitud en menos de 2 minutos y sin ayuda'],
      ['Estudiante', 'Averiguar en qué va su solicitud', 'Encuentra el estado y el responsable'],
      ['Técnico', 'Atender lo más urgente de su bandeja', 'Inicia la atención y registra la solución'],
      ['Supervisor', 'Asignar una solicitud nueva', 'Elige prioridad y técnico considerando la carga'],
      ['Supervisor', 'Decir cuántas solicitudes vencidas hay', 'Lo responde con el dashboard o el seguimiento'],
    ], [16, 44, 40]),

    h1('9. Defectos encontrados y corregidos'),
    ...tablaN('Defectos', ['Defecto', 'Cómo se detectó', 'Corrección'], defectos, [32, 32, 36]),

    h1('10. Revisión de las pruebas generadas con IA'),
    p('Las pruebas se generaron con asistencia de IA y se contrastaron una por una con la especificación antes de aceptarlas. La revisión encontró que tres pruebas esperaban el código 403 donde la especificación indica 404; se corrigieron las pruebas y no el sistema, porque el comportamiento correcto era el del sistema.'),

    h1('11. Conclusiones'),
    ...lista([
      `Las ${TOTAL_PRUEBAS} pruebas automatizadas pasan y se ejecutan en cada Pull Request.`,
      'El flujo que pide el enunciado está cubierto de punta a punta, incluidos los casos de error y de permisos.',
      'No hay hallazgos de seguridad abiertos en los análisis estático, dinámico ni de dependencias.',
      'El rendimiento cumple el requerimiento con el uso esperado.',
      'Pendiente: pruebas con usuarios reales y más cobertura en administración e indicadores.',
    ]),
  ]
  await guardar('PRU-01_Informe_de_pruebas.docx', hijos)
}

// =====================================================================================
// MAN-01 Manual de usuario
// =====================================================================================
async function man01() {
  reiniciar()
  const paso = (items) => lista(items, true)
  const hijos = [
    ...portada('Manual de usuario', VERSION_FINAL),
    h1('1. Qué es SIGSU-SM'),
    p('SIGSU-SM es el sistema de la universidad para pedir y atender servicios: mantenimiento, soporte informático, trámites y reservas de ambientes. Cada pedido se registra una sola vez, recibe un código, tiene un responsable y una fecha límite, y se puede seguir hasta que se resuelve.'),
    ...tablaN('Qué hace cada rol', ['Rol', 'Quién es', 'Qué hace'], [
      ['Solicitante', 'Estudiante, docente o personal administrativo', 'Registra solicitudes, sigue su avance y confirma la solución'],
      ['Técnico', 'Personal que atiende', 'Atiende las solicitudes que le asignan y registra la solución'],
      ['Supervisor', 'Responsable de una o más áreas', 'Evalúa, prioriza, asigna y revisa los indicadores'],
      ['Administrador', 'Responsable del sistema', 'Gestiona usuarios, catálogos y configuración'],
    ], [18, 36, 46]),
    p('El sistema funciona en computadora, tableta y celular, desde el navegador. No se instala nada.', { parrafo: { spacing: { before: 120 } } }),

    h1('2. Ingresar al sistema'),
    h2('2.1. Iniciar sesión'),
    ...paso(['Abre la dirección del sistema en tu navegador.', 'Escribe tu correo institucional y tu contraseña.', 'Presiona "Ingresar". El sistema te lleva al inicio de tu rol.']),
    ...figura(CAP('mk-01-login'), 480, 'Pantalla de acceso'),
    p('Después de 3 intentos fallidos la cuenta se bloquea 15 minutos por seguridad. Puedes esperar o recuperar tu contraseña.'),
    h2('2.2. Crear una cuenta'),
    p('Solo los solicitantes crean su propia cuenta; las cuentas del personal las crea el administrador.'),
    ...paso([
      'En la pantalla de acceso, presiona "Crear cuenta".',
      'Paso 1, "Tus datos": indica si eres estudiante, docente o personal administrativo, tus nombres, apellidos y tu facultad. Presiona "Continuar".',
      'Paso 2, "Tu acceso": escribe tu correo institucional (@unmsm.edu.pe) y una contraseña de al menos 8 caracteres, dos veces. Presiona "Crear cuenta".',
      'Abre el correo que te llega y presiona "Confirmar mi correo". El enlace vale 24 horas.',
    ]),
    ...figura(CAP('mk-02-registro'), 480, 'Crear cuenta, paso 1'),
    h2('2.3. Recuperar la contraseña'),
    ...paso(['En la pantalla de acceso, presiona "¿Olvidaste tu contraseña?".', 'Escribe tu correo institucional.', 'Abre el correo que te llega y presiona el botón. El enlace vale 30 minutos y se usa una sola vez.', 'Escribe tu nueva contraseña.']),

    h1('3. Solicitante'),
    h2('3.1. Registrar una solicitud'),
    ...paso([
      'En el menú, presiona "Registrar solicitud".',
      'Paso 1: elige qué necesitas. Las opciones están agrupadas por el área que las atiende.',
      'Paso 2: indica la sede, el edificio, el piso y el ambiente; describe el problema con al menos 20 caracteres. Si el problema impide usar el ambiente, márcalo: la prioridad sube a Alta. Puedes adjuntar hasta 3 fotos o PDF de 5 MB.',
      'Paso 3: revisa el resumen y presiona "Registrar solicitud".',
      'Anota el código que aparece (por ejemplo, SOL-2026-000041). También te llega por correo.',
    ]),
    ...figura(CAP('mk-04-registrar-paso1'), 480, 'Registrar solicitud, paso 1'),
    p('Si ya existe una solicitud abierta parecida en el mismo ambiente, el sistema te avisa. Puedes seguir esa solicitud en lugar de crear otra, o continuar si es un problema distinto.'),
    h2('3.2. Seguir tus solicitudes'),
    p('En "Mis solicitudes" están todas tus solicitudes, con filtros y búsqueda. Al abrir una, ves sus datos, los comentarios y la línea de tiempo: qué pasó, quién lo hizo y qué pasos faltan.'),
    ...figura(CAP('mk-07-detalle-solicitud'), 480, 'Detalle de una solicitud con su línea de tiempo'),
    ...tablaN('Estados de una solicitud', ['Estado', 'Qué significa'], [
      ['Registrada', 'Se recibió y espera a un supervisor'],
      ['En evaluación', 'Un supervisor la está revisando'],
      ['Asignada', 'Ya tiene un técnico responsable'],
      ['En atención', 'El técnico está trabajando en ella'],
      ['Resuelta', 'El técnico registró la solución; falta tu confirmación'],
      ['Cerrada', 'Terminó su ciclo'],
    ], [24, 76]),
    h2('3.3. Confirmar la solución'),
    ...paso([
      'Cuando el técnico registra la solución, recibes un aviso y la solicitud aparece en "Esperan tu confirmación".',
      'Abre la solicitud y lee la nota del técnico.',
      'Si el problema se resolvió, presiona "Sí, está solucionado" y califica la atención de 1 a 5 estrellas.',
      'Si el problema continúa, presiona "No, sigue el problema" y explica qué falla. La solicitud vuelve al técnico.',
    ]),
    p('Si no respondes en 3 días hábiles, la solicitud se cierra automáticamente.'),

    h1('4. Técnico'),
    ...paso([
      '"Mi bandeja" muestra las solicitudes que tienes asignadas, con las más urgentes primero. Las vencidas y las que están por vencer llevan una marca.',
      'Abre una solicitud y presiona "Iniciar atención" cuando empieces a trabajar en ella.',
      'Al terminar, presiona "Registrar solución" y describe lo que hiciste (mínimo 20 caracteres).',
      'Si la solicitud no corresponde a tu área o no puedes atenderla, presiona "Devolver al supervisor" e indica el motivo.',
    ]),
    ...figura(CAP('mk-08-bandeja-tecnico'), 480, 'Bandeja del técnico'),
    p('En "Historial de atenciones" están las solicitudes que resolviste, con su tiempo de atención y su calificación.'),

    h1('5. Supervisor'),
    h2('5.1. Evaluar y asignar'),
    ...paso([
      '"Por evaluar" muestra las solicitudes nuevas de tus áreas. Presiona "Evaluar" en la que vas a revisar.',
      'Confirma o corrige la categoría y la prioridad. La prioridad define la fecha límite.',
      'Elige al técnico responsable. Cada técnico muestra cuántas solicitudes tiene pendientes; el sistema sugiere al de menor carga.',
      'Presiona "Asignar". El técnico y el solicitante reciben un aviso.',
    ]),
    ...figura(CAP('mk-10-evaluar-asignar'), 480, 'Evaluar y asignar'),
    p('Si la solicitud ya existe o no procede, usa "Cerrar como duplicada" o "Cerrar como improcedente" e indica el motivo.'),
    h2('5.2. Seguimiento y dashboard'),
    p('"Seguimiento" muestra todas las solicitudes de tus áreas con filtros combinables y permite exportarlas a CSV. Desde el detalle puedes reasignar al técnico o cambiar la prioridad.'),
    p('El "Dashboard" muestra los indicadores del periodo elegido: registradas, pendientes, atendidas, vencidas, tiempo promedio de atención, porcentaje de resueltas, por categoría, por prioridad y por responsable. Al presionar un indicador se abre la lista de solicitudes que lo compone.'),
    ...figura(CAP('mk-11-dashboard'), 480, 'Dashboard del supervisor'),

    h1('6. Administrador'),
    ...tablaN('Opciones de administración', ['Opción', 'Para qué sirve'], [
      ['Usuarios', 'Crear cuentas del personal, editar, desactivar y restablecer contraseñas. Una cuenta nueva recibe una contraseña temporal que debe cambiar al ingresar'],
      ['Roles y permisos', 'Consultar qué puede hacer cada rol'],
      ['Categorías', 'Tipos de servicio, con su área responsable y su prioridad por defecto'],
      ['Prioridades', 'Nombre, color y plazo de atención en horas'],
      ['Estados', 'Nombre y descripción que ven los usuarios'],
      ['Áreas', 'Áreas responsables y su personal'],
      ['Ubicaciones', 'Sedes, edificios, pisos y ambientes'],
      ['Configuración', 'Días del cierre automático, aviso de por vencer y límites de las evidencias'],
      ['Auditoría', 'Quién hizo cada cambio y los intentos de acceso'],
    ], [24, 76]),
    ...figura(CAP('mk-13-admin-usuarios'), 480, 'Gestión de usuarios'),
    p('Un catálogo que ya se usó no se elimina: se desactiva, para conservar el historial.'),

    h1('7. Asistente'),
    p('El botón redondo de la esquina inferior derecha abre el asistente. Puedes preguntarle por el estado de tus solicitudes, por una solicitud en particular escribiendo su código, cómo registrar una solicitud, los plazos por prioridad o el cierre automático. Sus respuestas incluyen enlaces a las vistas o solicitudes mencionadas.'),
    ...figura(CAP('mk-18-asistente'), 480, 'Asistente'),
    p('El asistente solo consulta lo que tu rol puede ver y no cambia datos: para registrar o gestionar una solicitud te indica en qué vista hacerlo.'),

    h1('8. Notificaciones y correos'),
    p('La campana de la parte superior muestra tus avisos sin leer. Cada aviso lleva al detalle de la solicitud. Además, el sistema envía por correo los eventos principales.'),
    ...tablaN('Avisos por correo', ['Evento', 'Quién lo recibe'], [
      ['Solicitud registrada', 'Solicitante'],
      ['Solicitud asignada o reasignada', 'Técnico y solicitante'],
      ['Solución registrada', 'Solicitante'],
      ['Solución rechazada', 'Técnico'],
      ['Solicitud cerrada', 'Solicitante'],
      ['Solicitud por vencer', 'Técnico'],
      ['Solicitud vencida', 'Técnico y supervisores del área'],
    ], [45, 55]),
    ...figura(CAP('ev-09-correo-alerta'), 380, 'Correo de alerta'),

    h1('9. Mi perfil'),
    p('En "Mi perfil" puedes actualizar tu teléfono o anexo y cambiar tu contraseña. El correo institucional no se cambia desde el perfil; para ello comunícate con el administrador.'),

    h1('10. Preguntas frecuentes'),
    ...tablaN('Preguntas frecuentes', ['Pregunta', 'Respuesta'], [
      ['No me llega el correo de confirmación', 'Revisa la carpeta de correo no deseado. Desde la pantalla de acceso puedes pedir que se reenvíe'],
      ['Mi cuenta está bloqueada', 'Espera 15 minutos o recupera tu contraseña'],
      ['Me equivoqué al registrar una solicitud', 'Agrega un comentario explicando el cambio; el supervisor puede corregir la categoría al evaluar'],
      ['No veo una solicitud de un compañero', 'Cada persona ve solo sus solicitudes. Si es el mismo problema, usa "Seguir" cuando el sistema te avise del posible duplicado'],
      ['Mi solicitud se cerró sola', 'Estuvo Resuelta 3 días hábiles sin tu respuesta. Si el problema continúa, registra una nueva solicitud'],
      ['El sistema dice que mi sesión terminó', 'Por seguridad, la sesión dura 8 horas. Ingresa de nuevo y volverás a la página en la que estabas'],
    ], [38, 62]),
  ]
  await guardar('MAN-01_Manual_de_usuario.docx', hijos)
}

// =====================================================================================
// MAN-02 Manual técnico
// =====================================================================================
async function man02() {
  reiniciar()
  const hijos = [
    ...portada('Manual técnico', VERSION_FINAL),
    h1('1. Visión general'),
    p('SIGSU-SM es una aplicación web de tres capas: un frontend en React, una API REST en Spring Boot y una base de datos MySQL. El backend es un monolito modular: un solo desplegable dividido en módulos por dominio.'),
    ...figura(DG('dg-02-arquitectura'), 360, 'Arquitectura de la solución'),
    ...tablaN('Tecnologías', ['Parte', 'Tecnología'], [
      ['Frontend', 'React 19, Vite 8, React Router 7, Recharts, CSS propio con variables'],
      ['Backend', 'Java 21, Spring Boot 4.1 (Web MVC, Security, Data JPA, Validation, Mail, Actuator)'],
      ['Base de datos', 'MySQL 8.4 con migraciones Flyway'],
      ['Pruebas', 'JUnit 5, MockMvc, Testcontainers, Vitest, Testing Library, k6, OWASP ZAP, Semgrep'],
      ['Entrega', 'Git y GitHub, Docker, GitHub Actions, Vercel, Render, Aiven, Brevo'],
      ['Observabilidad', 'Micrometer, OpenTelemetry, Prometheus, Jaeger'],
      ['Asistente', 'Google Gemini por API REST, con un modo guiado de respaldo'],
    ], [22, 78]),

    h1('2. Estructura del repositorio'),
    ...tablaN('Carpetas', ['Ruta', 'Contenido'], [
      ['backend/', 'API REST. Paquete pe.edu.unmsm.sigsu con un módulo por dominio'],
      ['backend/src/main/resources/db/migration', 'Migraciones Flyway (esquema y catálogos iniciales)'],
      ['frontend/src/app', 'Rutas, sesión y layouts'],
      ['frontend/src/features', 'Vistas por funcionalidad: auth, solicitudes, gestion, admin, perfil, notificaciones, asistente'],
      ['frontend/src/components/ui', 'Componentes reutilizables'],
      ['specs/', 'Especificación, documentos, generadores de documentos y notas'],
      ['pruebas/', 'Script de carga y resultados de las pruebas de carga y de seguridad'],
      ['infra/observabilidad', 'Configuración de Prometheus y reglas de alerta'],
      ['.github/workflows', 'Integración continua, despliegue y análisis de seguridad'],
      ['docker-compose.yml', 'Entornos locales: desarrollo, sistema completo y observabilidad'],
    ], [38, 62]),
    ...figura(DG('dg-04-modulos'), 600, 'Módulos del backend'),
    ...tablaN('Capas de cada módulo', ['Capa', 'Contenido'], [
      ['api', 'Controladores REST y DTO de entrada y salida'],
      ['aplicacion', 'Servicios con las reglas de negocio y las transacciones'],
      ['dominio', 'Entidades JPA, máquina de estados y eventos'],
      ['datos', 'Repositorios Spring Data'],
    ], [22, 78]),

    h1('3. Requisitos'),
    ...lista(['Java 21 (Maven no hace falta: se usa el wrapper ./mvnw).', 'Node.js 24.', 'Docker Desktop.', 'Git.']),

    h1('4. Configuración'),
    p('La configuración se lee de variables de entorno. En local se toman del archivo .env de la raíz, que no se sube al repositorio; la plantilla es .env.example.'),
    ...tablaN('Variables de entorno', ['Variable', 'Uso', 'Ejemplo o valor en producción'], [
      ['DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD', 'Conexión a MySQL', 'Datos del servicio de base de datos'],
      ['DB_SSL_MODE', 'Cifrado de la conexión a MySQL', 'PREFERRED en local; REQUIRED en la nube'],
      ['JWT_SECRET', 'Firma de los tokens de sesión, en Base64 (mínimo 32 bytes)', 'Se genera con openssl rand -base64 48'],
      ['SPRING_PROFILES_ACTIVE', 'Perfil: dev, test, prod y demo', 'prod,demo en la nube'],
      ['MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD, MAIL_AUTH, MAIL_STARTTLS, MAIL_FROM', 'Envío de correo', 'Mailpit en local; SMTP de Brevo en la nube'],
      ['APP_FRONTEND_URL', 'Dirección pública del frontend (enlaces de los correos y CORS)', URL_APP],
      ['APP_DOMINIOS_PERMITIDOS', 'Dominios de correo que pueden crear cuenta', 'unmsm.edu.pe'],
      ['APP_LIMITE_INTENTOS', 'Peticiones por minuto y por IP a las rutas de acceso', '10'],
      ['DEMO_PASSWORD', 'Contraseña de las cuentas de demostración (perfiles dev y demo)', 'Definida por quien despliega'],
      ['GEMINI_API_KEY, GEMINI_MODEL', 'Asistente con IA; sin clave responde el modo guiado', 'Clave de Google AI Studio'],
      ['MANAGEMENT_OPENTELEMETRY_TRACING_EXPORT_OTLP_ENDPOINT', 'Destino de las trazas; sin definir no se exportan', 'http://localhost:4318/v1/traces'],
    ], [36, 36, 28]),
    ...tablaN('Perfiles de ejecución', ['Perfil', 'Uso', 'Particularidades'], [
      ['dev', 'Desarrollo local (por defecto)', 'Cuentas y solicitudes de demostración, reinicio automático'],
      ['test', 'Pruebas automatizadas', 'MySQL temporal, correo simulado, secretos de prueba'],
      ['prod', 'Producción', 'Cookie solo por HTTPS, sin cuentas de demostración, menos endpoints de Actuator'],
      ['demo', 'Se suma a prod para la demostración', 'Crea las cuentas y solicitudes de ejemplo'],
    ], [14, 34, 52]),

    h1('5. Ejecución local'),
    h2('5.1. Desarrollo'),
    comando('docker compose up -d'),
    comando('cd backend && ./mvnw spring-boot:run'),
    comando('cd frontend && npm install && npm run dev'),
    ...tablaN('Direcciones locales', ['Qué', 'Dirección'], [
      ['Aplicación', 'http://localhost:5173'],
      ['API y documentación interactiva', 'http://localhost:8080/swagger-ui.html'],
      ['Buzón de correo de prueba', 'http://localhost:8025'],
    ], [40, 60]),
    h2('5.2. Sistema completo en contenedores'),
    comando('docker compose --profile app up -d --build'),
    p('La aplicación queda en http://localhost:8081. El servidor web del frontend reenvía /api al backend, igual que en producción.'),
    h2('5.3. Pruebas'),
    comando('cd backend && ./mvnw verify'),
    comando('cd frontend && npm test'),
    p('Las pruebas del backend necesitan Docker encendido. Conviene detener el backend de desarrollo antes de ejecutarlas.'),

    h1('6. Integración y despliegue continuos'),
    ...figura(DG('dg-13-pipeline'), 600, 'Pipeline de integración y despliegue'),
    ...tablaN('Flujos de trabajo', ['Archivo', 'Cuándo corre', 'Qué hace'], [
      ['ci.yml', 'En cada Pull Request y en cada cambio a develop o main', 'Compila y prueba el backend y el frontend, y construye las imágenes Docker'],
      ['seguridad.yml', 'En cada Pull Request y cada lunes', 'Semgrep con reglas OWASP y npm audit'],
      ['cd.yml', 'Cuando la integración continua de main termina bien', 'Pide el despliegue del backend a Render y verifica que responda'],
      ['dependabot.yml', 'Cada semana', 'Propone actualizaciones de dependencias'],
    ], [18, 36, 46]),
    ...figura(DG('dg-11-ramas'), 480, 'Estrategia de ramas'),
    p('Se trabaja en ramas feature/ que salen de develop. Cada rama se integra por Pull Request; develop se integra a main en cada entrega.'),

    h1('7. Despliegue en la nube'),
    ...figura(DG('dg-14-despliegue'), 400, 'Despliegue'),
    p(estadoDespliegue),
    ...tablaN('Servicios', ['Pieza', 'Servicio', 'Configuración'], [
      ['Frontend', 'Vercel', 'Carpeta raíz frontend; vercel.json define el reenvío de /api y las cabeceras de seguridad'],
      ['Backend', 'Render, servicio web con Docker', 'Carpeta raíz backend; variables de entorno de la sección 4; ruta de salud /actuator/health; despliegue automático desactivado'],
      ['Base de datos', 'Aiven for MySQL', 'Plan gratuito; conexión cifrada obligatoria'],
      ['Correo', 'Brevo', 'SMTP con usuario y clave; remitente verificado'],
      ['Pipeline', 'GitHub Actions', 'Secreto RENDER_DEPLOY_HOOK_URL y variable BACKEND_URL'],
    ], [16, 26, 58]),
    p('El frontend y la API comparten la misma dirección pública gracias al reenvío de Vercel. Por eso la cookie de sesión puede ser SameSite=Strict y no hace falta abrir CORS.', { parrafo: { spacing: { before: 120 } } }),
    p('Limitaciones del plan gratuito: el backend se suspende tras 15 minutos sin uso y tarda cerca de un minuto en volver. Como su disco se borra en cada reinicio, las evidencias adjuntas se guardan en la base de datos.'),

    h1('8. API REST'),
    p('Todas las rutas empiezan con /api/v1. La documentación interactiva (OpenAPI) está en /swagger-ui.html. Los errores usan el formato Problem Details con un mensaje para el usuario, los errores por campo y un identificador de traza.'),
    ...tablaN('Recursos', ['Recurso', 'Endpoints principales'], [
      ['Autenticación', 'POST /auth/login, /auth/logout, /auth/registro, /auth/verificar-correo, /auth/recuperar, /auth/restablecer'],
      ['Perfil', 'GET y PATCH /perfil; PUT /perfil/contrasena'],
      ['Solicitudes', 'GET y POST /solicitudes; GET /solicitudes/{codigo}; POST /solicitudes/{codigo}/transiciones; PATCH prioridad y técnico'],
      ['Conversación', 'POST comentarios y evidencias; GET /evidencias/{id}'],
      ['Indicadores', 'GET /indicadores'],
      ['Notificaciones', 'GET /notificaciones; PATCH /notificaciones/{id}/leida'],
      ['Asistente', 'POST /asistente/mensajes'],
      ['Administración', '/admin/usuarios, roles, categorias, prioridades, estados, areas, ubicaciones, configuracion y auditoria'],
    ], [20, 80]),
    ...tablaN('Códigos de respuesta', ['Código', 'Significado'], [
      ['200, 201, 204', 'Operación correcta'],
      ['400', 'Datos inválidos, con el mensaje por campo'],
      ['401', 'Sin sesión o sesión vencida'],
      ['403', 'Sin permiso para la acción, o petición sin token CSRF'],
      ['404', 'No existe o no le corresponde verlo'],
      ['409', 'Transición no permitida, dato duplicado o conflicto de versión'],
      ['423', 'Cuenta bloqueada temporalmente'],
      ['429', 'Demasiados intentos o mensajes'],
    ], [22, 78]),

    h1('9. Modelo de datos'),
    ...figura(DG('dg-06-entidad-relacion'), 600, 'Modelo entidad-relación'),
    p('El esquema tiene 17 tablas. Los cambios se hacen siempre con una migración nueva en db/migration (V3__..., V4__...); nunca se edita una migración ya aplicada.'),
    ...figura(DG('dg-07-estados'), 330, 'Estados de la solicitud'),

    h1('10. Seguridad'),
    ...figura(DG('dg-09-autenticacion'), 480, 'Autenticación y autorización en cada petición'),
    ...lista([
      'Sesión: JWT firmado, de 8 horas, en una cookie HttpOnly, Secure y SameSite=Strict.',
      'CSRF: el servidor entrega la cookie XSRF-TOKEN y exige su valor en la cabecera X-XSRF-TOKEN en cada petición que cambia datos.',
      'Contraseñas con BCrypt; bloqueo de 15 minutos tras 3 intentos; límite de intentos por IP.',
      'Autorización por rol en las rutas y por propiedad en cada servicio.',
      'Cabeceras de seguridad en el backend, en el servidor web del frontend y en Vercel.',
      'Secretos solo en variables de entorno y en los paneles de los servicios.',
    ]),

    h1('11. Asistente'),
    ...figura(DG('dg-16-asistente'), 520, 'Funcionamiento del asistente'),
    p('El asistente arma su contexto con el mismo servicio que usan las vistas, así que hereda los permisos del usuario. El modelo de IA no tiene acceso a la base de datos ni herramientas: solo recibe ese contexto y redacta la respuesta. Si no hay clave, se agotó el cupo o el servicio falla, responde el modo guiado. Para cambiar de proveedor de IA basta con otra implementación de la interfaz MotorAsistente.'),

    h1('12. Observabilidad'),
    ...figura(DG('dg-15-observabilidad'), 560, 'Logs, métricas, trazas y alertas'),
    comando('docker compose --profile observabilidad up -d'),
    ...tablaN('Herramientas', ['Herramienta', 'Dirección local', 'Qué muestra'], [
      ['Prometheus', 'http://localhost:9090', 'Métricas HTTP, de la JVM y de negocio, y el estado de las alertas'],
      ['Jaeger', 'http://localhost:16686', 'La traza de cada petición, paso a paso'],
      ['Actuator', '/actuator/health y /actuator/prometheus', 'Salud del servicio y métricas en bruto'],
    ], [20, 34, 46]),
    ...tablaN('Alertas', ['Alerta', 'Condición', 'Severidad'], alertas, [28, 56, 16]),
    ...figura(CAP('ev-10-alertas'), 500, 'Alertas en Prometheus'),
    ...figura(CAP('ev-12-traza-detalle'), 500, 'Traza de una consulta al dashboard en Jaeger'),
    h2('12.1. Cómo investigar un incidente'),
    ...lista([
      'El mensaje de error que ve el usuario incluye un identificador de traza.',
      'Con ese identificador se busca la línea en los logs del backend: ahí está la excepción completa.',
      'El mismo identificador abre la traza en Jaeger y muestra en qué paso falló o se demoró.',
      'En Prometheus se comprueba si es un caso aislado o una tendencia.',
    ], true),

    h1('13. Mantenimiento'),
    ...tablaN('Tareas frecuentes', ['Tarea', 'Cómo se hace'], [
      ['Agregar una categoría, un área o una ubicación', 'Desde la administración de la aplicación; no requiere despliegue'],
      ['Cambiar un plazo o el cierre automático', 'Administración, opciones Prioridades y Configuración'],
      ['Cambiar el esquema de la base de datos', 'Nueva migración Flyway y su prueba'],
      ['Agregar una funcionalidad', 'Historia y escenarios primero; luego rama feature/, pruebas y Pull Request'],
      ['Actualizar dependencias', 'Revisar y fusionar los Pull Requests de Dependabot cuando la integración continua pasa'],
      ['Rotar un secreto', 'Cambiarlo en el panel del servicio y volver a desplegar'],
    ], [38, 62]),
    ...tablaN('Problemas comunes', ['Síntoma', 'Causa y solución'], [
      ['El backend no arranca: no conecta a la base de datos', 'El contenedor de MySQL no está arriba. Ejecutar docker compose up -d y comprobar con docker ps'],
      ['El backend falla tras recompilar en desarrollo', 'El reinicio automático quedó a medias. Detener el proceso y volver a ejecutarlo'],
      ['"Port already in use"', 'Ya hay otra copia corriendo. Cerrarla o usar esa'],
      ['Las pruebas del backend no encuentran Docker', 'Docker Desktop está cerrado'],
      ['Una petición devuelve 403 al guardar', 'Falta el token CSRF. El cliente HTTP del frontend lo envía solo; revisar que la petición pase por él'],
      ['En la nube la primera carga tarda', 'El backend gratuito estaba suspendido; vuelve en cerca de un minuto'],
    ], [40, 60]),
  ]
  await guardar('MAN-02_Manual_tecnico.docx', hijos)
}

// =====================================================================================
// INF-02 Informe final (Fases III y IV)
// =====================================================================================
async function inf02() {
  reiniciar()
  const hijos = [
    ...portada('Informe final · Fases III y IV', VERSION_FINAL),
    h1('1. Datos generales'),
    ...tablaN('Datos del proyecto', ['Elemento', 'Detalle'], [
      ['Proyecto', 'Sistema Web Inteligente para la Gestión Integral de Servicios Universitarios'],
      ['Nombre del sistema', 'SIGSU-SM'],
      ['Curso', 'Taller de construcción de software web'],
      ['Integrante', RESPONSABLE],
      ['Repositorio', REPOSITORIO],
      ['Aplicación', URL_APP],
    ], [28, 72]),

    h1('2. Problema'),
    p('Las solicitudes de servicios de la universidad llegan por correo, formularios, llamadas o sistemas separados. Eso provoca pedidos perdidos o duplicados, falta de seguimiento y de trazabilidad, desconocimiento del responsable y ausencia de indicadores para medir el servicio.'),
    ...tablaN('Problemas planteados y respuesta del sistema', ['Problema', 'Consecuencia', 'Respuesta de SIGSU-SM'], problemas, [26, 34, 40]),

    h1('3. Solución propuesta'),
    p('SIGSU-SM es un canal único para registrar, gestionar, priorizar, atender y monitorear las solicitudes. Cada solicitud tiene un código, un responsable, una fecha límite según su prioridad y un historial completo. El sistema trabaja con cuatro roles y entrega al supervisor los nueve indicadores pedidos.'),
    ...tablaN('Funciones inteligentes', ['Función', 'Qué hace'], [
      ['Prioridad sugerida', 'Propone la prioridad según la categoría y si el problema impide usar el ambiente'],
      ['Detección de duplicados', 'Avisa si ya hay una solicitud abierta parecida en el mismo ambiente'],
      ['Técnico sugerido', 'Propone al técnico del área con menor carga'],
      ['Alertas de vencimiento', 'Avisa en la aplicación y por correo cuando una solicitud está por vencer o venció'],
      ['Cierre automático', 'Cierra las solicitudes resueltas sin respuesta a los 3 días hábiles'],
      ['Asistente', 'Responde consultas con IA usando solo los datos que el usuario puede ver'],
    ], [28, 72]),

    h1('4. Arquitectura'),
    p('Se adoptó la arquitectura propuesta: una aplicación React que consume por HTTPS una API REST en Spring Boot, con persistencia en MySQL, rodeada de Git, Docker, CI/CD, nube y observabilidad.'),
    ...figura(DG('dg-02-arquitectura'), 360, 'Arquitectura de la solución'),
    ...figura(DG('dg-04-modulos'), 600, 'Módulos del backend'),

    h1('5. Historias de usuario'),
    p(`La especificación tiene ${epicas.length} épicas, ${historias.length} historias de usuario y ${escenarios} escenarios BDD. En esta etapa se agregó la historia HU-40 (asistente) y se ampliaron HU-25 y HU-26 para que las alertas lleguen también por correo; en ambos casos se actualizó primero la especificación y después el código.`),
    ...figura(DG('gr-01-historias-prioridad'), 560, 'Historias de usuario por épica y prioridad'),

    h1('6. Frontend'),
    p('El frontend es una aplicación de una sola página en React, organizada por funcionalidades y con componentes reutilizables. En esta etapa se pulieron todas las vistas con una auditoría automática en escritorio y celular.'),
    ...figura(CAP('mk-03-inicio-solicitante'), 480, 'Inicio del solicitante'),
    ...figura(CAP('mk-18-asistente'), 480, 'Asistente'),
    ...tablaN('Mejoras de la interfaz en esta etapa', ['Mejora', 'Detalle'], [
      ['Tablas como fichas en celular', 'Cada fila se reorganiza como una ficha con la etiqueta de cada dato'],
      ['Columna de acción fija', 'El botón principal de cada fila queda siempre a la vista'],
      ['Sesión sincronizada entre pestañas', 'Al iniciar o cerrar sesión en una pestaña, las demás se actualizan'],
      ['Asistente', 'Panel de conversación disponible en todas las vistas internas'],
      ['Acceso', 'Fotografía del campus, logo institucional y registro en dos pasos'],
    ], [32, 68]),

    h1('7. Backend y API'),
    p('El backend tiene 116 clases en 9 módulos y expone 63 endpoints REST documentados con OpenAPI. Cada módulo se organiza en las capas propuestas: controlador, servicio y repositorio, con DTO y Bean Validation.'),
    ...figura(DG('dg-03-capas'), 420, 'Capas del backend'),
    ...figura(DG('gr-02-endpoints-modulo'), 460, 'Endpoints por módulo'),
    ...figura(CAP('mk-ev-07-swagger'), 480, 'Documentación interactiva de la API'),
    h2('7.1. Asistente'),
    ...figura(DG('dg-16-asistente'), 520, 'Funcionamiento del asistente'),
    p('El asistente consulta los datos con los permisos del usuario y pide la respuesta a un modelo de IA. Si el servicio de IA no está disponible, responde un modo guiado, de manera que la función nunca queda fuera de servicio.'),

    h1('8. Base de datos'),
    ...figura(DG('dg-06-entidad-relacion'), 600, 'Modelo entidad-relación'),
    p('La base de datos MySQL tiene 17 tablas y 21 claves foráneas, creadas con migraciones Flyway. La tabla historial_estado registra cada transición con su usuario, fecha y motivo, que es lo que da la trazabilidad.'),

    h1('9. Seguridad'),
    ...tablaN('Revisión OWASP Top 10', ['Riesgo', 'Defensa en SIGSU-SM'], owasp, [28, 72]),
    ...tablaN('Medidas agregadas en la Fase III', ['Medida', 'Detalle'], [
      ['Token CSRF', 'Cookie XSRF-TOKEN y cabecera X-XSRF-TOKEN en cada petición que cambia datos'],
      ['Límite de intentos por IP', '10 por minuto en inicio de sesión, registro y recuperación'],
      ['Cabeceras de seguridad', 'Política de contenido, HSTS, protección contra marcos y aislamiento entre orígenes'],
      ['Análisis automático', 'Semgrep, npm audit y Dependabot en el pipeline'],
      ['Contenedores sin privilegios', 'La aplicación no corre como administrador dentro del contenedor'],
    ], [30, 70]),

    h1('10. Pruebas'),
    ...tablaN('Tipos de prueba', ['Tipo', 'Herramientas', 'Cantidad', 'Qué cubre'], tiposDePrueba, [24, 30, 10, 36]),
    ...figura(DG('gr-05-pruebas-tipo'), 480, 'Pruebas automatizadas por tipo'),
    ...tablaN('Carga y estrés', ['Escenario', 'Usuarios simultáneos', 'Peticiones', 'Por segundo', 'Tiempo medio', 'Percentil 95', 'Errores'], cargaYEstres, [18, 20, 12, 11, 13, 13, 13]),
    ...figura(DG('gr-06-carga-estres'), 420, 'Tiempos de respuesta en carga y en estrés'),
    p('El análisis dinámico con OWASP ZAP terminó sin fallas, con 64 controles aprobados. El detalle completo está en el Informe de pruebas (PRU-01).'),

    h1('11. Integración y despliegue continuos'),
    ...figura(DG('dg-13-pipeline'), 600, 'Pipeline de integración y despliegue'),
    p('Cada Pull Request ejecuta la compilación, las pruebas del backend y del frontend, el análisis de seguridad y la construcción de las imágenes Docker. El despliegue ocurre solo cuando la integración continua de la rama main termina bien.'),
    ...tablaN('Ambientes', ['Ambiente', 'Cómo se levanta', 'Base de datos', 'Correo'], [
      ['Desarrollo', 'docker compose, backend con Maven y frontend con Vite', 'MySQL en Docker', 'Mailpit'],
      ['Prueba', 'Pipeline de integración continua, perfil test', 'MySQL temporal con Testcontainers', 'Simulado'],
      ['Producción', 'Imágenes Docker en la nube, perfiles prod y demo', 'MySQL administrado', 'SMTP real'],
    ], [16, 40, 26, 18]),

    h1('12. Nube'),
    ...figura(DG('dg-14-despliegue'), 400, 'Despliegue en la nube'),
    p(estadoDespliegue),
    ...tablaN('Plataforma elegida', ['Pieza', 'Servicio', 'Motivo'], [
      ['Frontend', 'Vercel', 'Despliegue automático desde GitHub y HTTPS incluido'],
      ['Backend', 'Render', 'Ejecuta la imagen Docker sin costo'],
      ['Base de datos', 'Aiven for MySQL', 'MySQL administrado compatible con Flyway'],
      ['Correo', 'Brevo', 'Correos reales a las cuentas institucionales'],
    ], [18, 24, 58]),

    h1('13. Observabilidad'),
    ...figura(DG('dg-15-observabilidad'), 560, 'Logs, métricas, trazas y alertas'),
    ...tablaN('Alertas', ['Alerta', 'Condición', 'Severidad'], alertas, [28, 56, 16]),
    ...figura(CAP('ev-10-alertas'), 480, 'Alertas en Prometheus'),
    ...figura(CAP('ev-12-traza-detalle'), 480, 'Traza de una consulta en Jaeger'),
    p('Un incidente se identifica con el identificador de traza que acompaña a cada error: lleva al registro en los logs y a la traza en Jaeger.'),

    h1('14. Resultados'),
    ...tablaN('Cumplimiento del enunciado', ['Requisito', 'Estado'], [
      ['Aplicación full stack: React, Spring Boot por capas y MySQL', 'Cumplido'],
      ['Cinco módulos: autenticación, registro, gestión, dashboard y administración', 'Cumplido'],
      ['Cuatro roles, once datos de la solicitud, seis estados y nueve indicadores', 'Cumplido'],
      ['Especificación: épicas, historias, criterios, tareas y escenarios BDD', `Cumplido: ${historias.length} historias y ${escenarios} escenarios`],
      ['Git con ramas', 'Cumplido'],
      ['Docker y tres ambientes', 'Cumplido'],
      ['CI/CD', 'Cumplido: integración continua, análisis de seguridad y despliegue'],
      ['API documentada y probada', 'Cumplido'],
      ['Seguridad y prácticas OWASP', 'Cumplido'],
      ['Pruebas unitarias, de integración, aceptación, seguridad, carga y estrés', `Cumplido: ${TOTAL_PRUEBAS} pruebas automatizadas, k6 y OWASP ZAP`],
      ['Observabilidad: logs, métricas, trazas y alertas', 'Cumplido'],
      ['Aplicación desplegada', BACKEND_EN_LINEA ? 'Cumplido' : 'Parcial: frontend publicado; backend en verificación'],
      ['Manual de usuario y manual técnico', 'Cumplido: MAN-01 y MAN-02'],
      ['Pruebas con usuarios reales', 'Pendiente: guion preparado'],
    ], [60, 40]),

    h1('15. Lecciones aprendidas'),
    ...lista([
      'Especificar primero ahorra trabajo: los escenarios BDD se convirtieron casi de forma directa en pruebas automatizadas.',
      'Las pruebas generadas con IA hay que revisarlas contra la especificación: tres esperaban un código distinto del especificado.',
      'Un cambio de configuración puede romper el arranque sin que las pruebas lo noten. Dos fallos de ese tipo solo aparecieron al levantar el sistema desde cero y en contenedores.',
      'Automatizar la revisión visual de todas las vistas encontró 26 problemas de diseño que la revisión a ojo había dejado pasar.',
      'Mantener las reglas de negocio solo en el backend simplificó la seguridad: el asistente y la interfaz no pueden saltarse permisos.',
      'El plan gratuito de la nube impone límites (suspensión por inactividad, disco temporal) que hay que conocer antes de una demostración.',
    ]),

    h1('16. Uso responsable de inteligencia artificial'),
    ...lista(reglasIA),
    ...tablaN('Registro de uso de IA', ['ID', 'Uso', '¿Se utilizó?', 'Validación'],
      usosIA.map(([id, prompt, , usado, validacion]) => [id, prompt, usado, validacion]), [8, 47, 12, 33]),
    p(`Herramienta: ${HERRAMIENTA}. Responsable: ${RESPONSABLE}.`, { parrafo: { spacing: { before: 120 } } }),
  ]
  await guardar('INF-02_Informe_final_fases_III_y_IV.docx', hijos)
}

console.log('Documentos finales')
await pru01()
await man01()
await man02()
await inf02()
console.log('Listo.')

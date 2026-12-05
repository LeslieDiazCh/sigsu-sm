// Documentos finales en specs/documentos:
//   PRU-01 Informe de pruebas · MAN-01 Manual de usuario · MAN-02 Manual técnico · INF-02 Informe final (Fases I a IV)
// Requiere las capturas (npm run capturas) y los diagramas (npm run diagramas). Uso: npm run final
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Paragraph } from 'docx'
import { campo, guardarDocx, h1, h2, imagen, lista, p, pieFigura, portada, t, tabla } from './formato.mjs'
import { epicas, historias } from './datos-historias.mjs'
import { actores, componentes, HERRAMIENTA, incluye, noIncluye, objetivosEspecificos, problemas, reglasIA, RESPONSABLE, restricciones, rf, rnf, supuestos, usosIA } from './generar-proyecto.mjs'

const AQUI = dirname(fileURLToPath(import.meta.url))
const DOCS = join(AQUI, '..', 'documentos')
const DG = (n) => join(AQUI, 'diagramas', `${n}.png`)
const CAP = (n) => join(AQUI, 'capturas', `${n}.png`)
const VERSION_FINAL = 'Versión 2.1 · 21/11/2026'

// Estado del despliegue. Cambiar a true cuando https://sigsu-sm.vercel.app permita iniciar sesión.
const BACKEND_EN_LINEA = true
const URL_APP = 'https://sigsu-sm.vercel.app'
const URL_API = 'https://sigsu-sm-api.onrender.com'
const REPOSITORIO = 'https://github.com/LeslieDiazCh/sigsu-sm'

const PRUEBAS_BACKEND = 69
const PRUEBAS_FRONTEND = 37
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
  ['Unitarias (backend)', 'JUnit 5 y AssertJ', '31', 'Máquina de estados, plazos, días hábiles, límite de intentos y reglas de la propuesta sin IA'],
  ['Integración y API (backend)', 'Spring Boot Test, MockMvc y Testcontainers (MySQL 8.4)', '35', 'Inicio de sesión, correos de seguridad, flujo de 6 estados, permisos, evidencias, ubicaciones, urgencias con asignación inmediata, propuesta con IA y asistente'],
  ['Seguridad de la API', 'MockMvc con Spring Security', '3', 'Token CSRF y cabeceras de seguridad'],
  ['Unitarias (frontend)', 'Vitest', '21', 'Validaciones del cliente y cliente HTTP'],
  ['Componentes (frontend)', 'Vitest y Testing Library', '16', 'Campo de formulario, inicio de sesión, registro en dos pasos, Completar por mí y asistente'],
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
  ['A07 Fallas de autenticación', 'Bloqueo de la cuenta tras 3 intentos con correo de advertencia al dueño, aviso por correo de cada cambio de contraseña, límite de 10 intentos por minuto y por IP, verificación de correo y cookie HttpOnly, Secure y SameSite=Strict.'],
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
  ['El análisis de seguridad marcaba enlaces HTTP del informe de ZAP', 'Pipeline de seguridad en GitHub', 'Los informes generados se excluyeron del análisis del código'],
  ['El despliegue en la nube se cancelaba por tiempo de espera', 'Logs de Render: la revisión de salud esperaba más de 2 minutos al servidor de correo', 'La salud del servicio ya no depende del correo y el correo sale por la API HTTPS de Brevo, porque la plataforma bloquea los puertos SMTP'],
  ['Las evidencias se perdían al reiniciar el servidor en la nube', 'Revisión de las limitaciones del plan gratuito', 'Las evidencias se guardan en la base de datos'],
  ['Las ubicaciones de ejemplo no correspondían a la facultad real', 'Revisión de los datos con la usuaria', 'Ubicaciones reales de la FISI: pabellón antiguo, pabellón nuevo y áreas comunes'],
  ['"Laboratorio 10" aparecía antes que "Laboratorio 6"', 'Revisión del formulario de registro', 'Las ubicaciones se ordenan de forma natural'],
]
const estadoDespliegue = BACKEND_EN_LINEA
  ? `La aplicación está publicada en ${URL_APP}. El frontend está en Vercel, la API en Render (${URL_API}), la base de datos en Aiven y el correo sale por Brevo. Cada cambio aprobado en la rama main se despliega de forma automática.`
  : `El frontend está publicado en ${URL_APP}. El backend está configurado en Render (${URL_API}) y su puesta en línea se encuentra en verificación; el sistema completo se demuestra en contenedores con el comando docker compose --profile app up -d.`

// Panorama de otras formas de exponer una API (el enunciado pide GraphQL, gRPC, webhooks y API Gateway)
const otrasApis = [
  ['REST (elegido)', 'Recursos identificados por URL y métodos HTTP; datos en JSON', 'Aplicaciones web con un navegador como cliente', 'Toda la API: 63 endpoints documentados con OpenAPI. Es lo que pide el enunciado y el navegador lo consume con fetch'],
  ['GraphQL', 'Un solo endpoint; el cliente pide exactamente los campos que necesita', 'Muchas vistas que combinan datos de varios recursos', 'No se usó: cada vista ya recibe un DTO a su medida, y agregaría complejidad en la caché y en los permisos por campo'],
  ['gRPC', 'Contratos con Protocol Buffers sobre HTTP/2, en formato binario', 'Comunicación rápida entre microservicios', 'No aplica: hay un solo backend y el navegador no usa gRPC de forma directa'],
  ['Webhooks', 'El sistema avisa a otro sistema con una petición HTTP cuando ocurre un evento', 'Integración con sistemas externos, como el académico', 'Preparado: los eventos de cada solicitud ya alimentan canales de notificación; un webhook sería un canal más, sin tocar el flujo'],
  ['API Gateway', 'Punto de entrada único que enruta, autentica y limita las peticiones', 'Varios servicios o instancias detrás de una dirección', 'En forma ligera: Vercel reenvía /api al backend y el backend limita los intentos y agrega las cabeceras. Con varias instancias se usaría un gateway dedicado'],
]

// =====================================================================================
// PRU-01 Informe de pruebas
// =====================================================================================
async function pru01() {
  reiniciar()
  const trazabilidad = [
    ['HU-01 Iniciar sesión', 'Inicio de sesión correcto · Credenciales incorrectas · Bloqueo tras tres intentos fallidos · Correo de advertencia por bloqueo · Aviso de la regla de bloqueo', 'AutenticacionApiTest · Login.test.jsx'],
    ['HU-06 Cambiar contraseña', 'Aviso de cambio de contraseña', 'AutenticacionApiTest'],
    ['HU-02 Crear cuenta', 'Correo no institucional', 'Registro.test.jsx · validaciones.test.js'],
    ['HU-07 Registrar solicitud', 'Registro correcto · Datos incompletos · Problema que impide usar el ambiente · Problema urgente', 'FlujoSolicitudApiTest · NuevaSolicitud.test.jsx'],
    ['HU-09 Adjuntar evidencias', 'Archivo no permitido · Archivo demasiado grande · Adjuntar y descargar una evidencia', 'validaciones.test.js · FlujoSolicitudApiTest'],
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
    ['HU-41 Asignación inmediata de urgencias', 'Asignación inmediata de una falla urgente · Urgencia sin técnicos disponibles · Una solicitud no urgente sigue el flujo normal', 'UrgenciasApiTest'],
    ['HU-42 Completar la solicitud con IA', 'Completar la solicitud desde un texto libre · Propuesta sin servicio de IA · Texto sin una categoría reconocible', 'ClasificadorApiTest · ClasificadorReglasTest · NuevaSolicitud.test.jsx'],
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
      ['AutenticacionApiTest', 'Integración y API', 'Inicio de sesión, cookie HttpOnly, 401, 400 con error por campo, bloqueo (423) con correo de advertencia, aviso de cambio de contraseña y 403 por rol', '8'],
      ['FlujoSolicitudApiTest', 'Integración y API', 'Recorrido completo de los 6 estados guardado en MySQL; códigos 400, 403, 404 y 409; evidencia guardada en la base de datos; ubicaciones de la FISI en orden; prioridad Urgente cuando el problema impide usar el ambiente', '12'],
      ['AsistenteApiTest', 'Integración y API', 'Respuestas del asistente con enlaces, solicitudes ajenas no reveladas, límite de mensajes (429)', '7'],
      ['SeguridadApiTest', 'Seguridad', 'Petición sin token CSRF rechazada, flujo del navegador con el token, cabeceras de seguridad', '3'],
      ['SigsuApplicationTests', 'Arranque', 'La aplicación arranca con todas las migraciones aplicadas', '1'],
      ['validaciones.test.js', 'Unitaria', 'Correo institucional, contraseña, longitud de la descripción y evidencias', '16'],
      ['cliente.test.js', 'Unitaria', 'Envío del token CSRF, errores por campo, sesión vencida y error de red', '5'],
      ['Campo.test.jsx', 'Componente', 'Etiqueta asociada, error anunciado a lectores de pantalla y mostrar contraseña', '4'],
      ['Login.test.jsx', 'Componente', 'Error de credenciales con la regla de bloqueo, sin revelar cuántos intentos quedan', '2'],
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
      ['Sistema en producción', `Salud del servicio, inicio de sesión, token CSRF y cabeceras de seguridad en ${URL_APP}`, 'Aprobado'],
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
    ...paso([`Abre ${URL_APP} en tu navegador.`, 'Escribe tu correo institucional y tu contraseña.', 'Presiona "Ingresar". El sistema te lleva al inicio de tu rol.']),
    ...figura(CAP('mk-01-login'), 480, 'Pantalla de acceso'),
    p('Después de 3 intentos fallidos la cuenta se bloquea 15 minutos por seguridad y te llega un correo de advertencia. Puedes esperar o recuperar tu contraseña. Si no fuiste tú quien intentó ingresar, cambia tu contraseña.'),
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
      'Paso 2: indica la sede, el edificio, el piso y el ambiente (por ejemplo, Ciudad Universitaria › FISI – Pabellón antiguo › Piso 2 › Aula 204 AP; las aulas del pabellón nuevo terminan en NP). Describe el problema con al menos 20 caracteres. Si el problema impide usar el ambiente, márcalo: la prioridad sube un nivel, y si ya era Alta pasa a Urgente, que se atiende el mismo día. Puedes adjuntar hasta 3 fotos o PDF de 5 MB.',
      'Paso 3: revisa el resumen y presiona "Registrar solicitud".',
      'Anota el código que aparece (por ejemplo, SOL-2026-000041). También te llega por correo.',
    ]),
    ...figura(CAP('mk-04-registrar-paso1'), 480, 'Registrar solicitud, paso 1'),
    p('Si ya existe una solicitud abierta parecida en el mismo ambiente, el sistema te avisa. Puedes seguir esa solicitud en lugar de crear otra, o continuar si es un problema distinto.'),
    h2('3.2. Seguir tus solicitudes'),
    p('En "Mis solicitudes" están todas tus solicitudes, con filtros y búsqueda. Al abrir una, arriba ves su estado, prioridad y plazo; a la derecha, el seguimiento: qué pasó, quién lo hizo y qué pasos faltan; y a la izquierda, el solicitante, el responsable, las fechas, la descripción y la conversación.'),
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
      ['Prioridades', 'Nombre, color y plazo de atención en horas: Urgente 4, Alta 24, Media 72 y Baja 120'],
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
      ['Cuenta bloqueada por 3 intentos fallidos', 'Dueño de la cuenta, con un enlace para cambiar la contraseña'],
      ['Contraseña cambiada o restablecida', 'Dueño de la cuenta, con un enlace para recuperarla si no fue él'],
    ], [45, 55]),
    ...figura(CAP('ev-09-correo-alerta'), 380, 'Correo de alerta'),

    h1('9. Mi perfil'),
    p('En "Mi perfil" puedes actualizar tu teléfono o anexo y cambiar tu contraseña. El correo institucional no se cambia desde el perfil; para ello comunícate con el administrador.'),

    h1('10. Preguntas frecuentes'),
    ...tablaN('Preguntas frecuentes', ['Pregunta', 'Respuesta'], [
      ['No me llega el correo de confirmación', 'Revisa la carpeta de correo no deseado (Spam) y marca el mensaje como "No es spam" para recibir los siguientes. Desde la pantalla de acceso puedes pedir que se reenvíe'],
      ['La página tarda en cargar la primera vez', 'Si nadie usó el sistema en los últimos 15 minutos, el servidor tarda cerca de un minuto en responder. Espera y vuelve a intentar'],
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
      ['backend/src/main/resources/db/migration', 'Migraciones Flyway: V1 esquema, V2 catálogos iniciales, V3 archivos en la base de datos, V4 ubicaciones de la FISI'],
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
      ['MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD, MAIL_AUTH, MAIL_STARTTLS', 'Envío de correo por SMTP', 'Mailpit en local'],
      ['BREVO_API_KEY', 'Envío de correo por la API HTTPS de Brevo; si está definida, reemplaza al SMTP', 'Clave de API de Brevo (la nube gratuita bloquea SMTP)'],
      ['MAIL_FROM', 'Remitente de los correos', 'Correo verificado en Brevo'],
      ['APP_FRONTEND_URL', 'Dirección pública del frontend (enlaces de los correos y CORS)', URL_APP],
      ['APP_DOMINIOS_PERMITIDOS', 'Dominios de correo que pueden crear cuenta', 'unmsm.edu.pe'],
      ['APP_LIMITE_INTENTOS', 'Peticiones por minuto y por IP a las rutas de acceso', '10'],
      ['DEMO_PASSWORD', 'Contraseña de las cuentas de demostración (perfiles dev y demo)', 'Definida por quien despliega'],
      ['GEMINI_API_KEY, GEMINI_MODEL', 'Asistente con IA; sin clave responde el modo guiado', 'Clave de Google AI Studio'],
      ['MANAGEMENT_OPENTELEMETRY_TRACING_EXPORT_OTLP_ENDPOINT', 'Destino de las trazas; sin definir no se exportan', 'http://localhost:4318/v1/traces'],
      ['OTLP_METRICAS', 'Enviar también las métricas por OTLP (Prometheus las lee igual en /actuator/prometheus)', 'false'],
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
      ['Backend', 'Render, servicio web con Docker', 'Carpeta raíz backend; variables de entorno de la sección 4; ruta de salud /actuator/health; lo despliega el pipeline con un Deploy Hook'],
      ['Base de datos', 'Aiven for MySQL', 'Plan gratuito; conexión cifrada obligatoria'],
      ['Correo', 'Brevo', 'API transaccional por HTTPS con BREVO_API_KEY; remitente verificado'],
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
    h2('8.1. Otras formas de exponer una API'),
    p('Además de REST se evaluaron GraphQL, gRPC, webhooks y un API Gateway. La tabla resume cómo funciona cada uno, cuándo conviene y la decisión tomada en el sistema.'),
    ...tablaN('REST frente a otras opciones', ['Opción', 'Cómo funciona', 'Cuándo conviene', 'En SIGSU-SM'], otrasApis, [14, 26, 22, 38]),

    h1('9. Modelo de datos'),
    ...figura(DG('dg-06-entidad-relacion'), 600, 'Modelo entidad-relación'),
    p('El esquema tiene 18 tablas, creadas por 4 migraciones. Los cambios se hacen siempre con una migración nueva en db/migration (V5__..., V6__...); nunca se edita una migración ya aplicada. Las evidencias se guardan en la tabla archivo, porque el disco del servidor en la nube es temporal.'),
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
      ['En la nube no salen los correos', 'Falta BREVO_API_KEY o el remitente no está verificado en Brevo. El log muestra "Brevo rechazó el correo" con el código HTTP'],
      ['Los correos llegan a Spam', 'El dominio unmsm.edu.pe solo autoriza a los servidores de Google. En una operación real se autentica en Brevo un dominio propio del sistema'],
    ], [40, 60]),
  ]
  await guardar('MAN-02_Manual_tecnico.docx', hijos)
}

// =====================================================================================
// INF-02 Informe final: el proyecto completo, Fases I a IV
// =====================================================================================
async function inf02() {
  reiniciar()
  const secciones = [
    'Datos generales', 'Problema y justificación', 'Objetivos', 'Usuarios y alcance', 'Requerimientos', 'Plan de trabajo y fases',
    'Especificación', 'Arquitectura', 'Diseño de la interfaz', 'Frontend', 'Backend y API', 'Base de datos', 'Seguridad', 'Pruebas',
    'Integración y despliegue continuos', 'Nube', 'Observabilidad', 'Resultados', 'Lecciones aprendidas y trabajo futuro',
    'Uso responsable de inteligencia artificial', 'Anexos',
  ]
  const alcance = [...incluye.slice(0, -1), 'Asistente que responde consultas con IA usando solo los datos que el usuario puede ver.', incluye.at(-1)]
  const fueraDeAlcance = noIncluye.filter((x) => !x.startsWith('Asistente'))

  const hijos = [
    ...portada('Informe final', VERSION_FINAL),
    h1('Contenido'),
    ...lista(secciones, true),
    new Paragraph({ pageBreakBefore: true, children: [] }),

    h1('1. Datos generales'),
    ...tablaN('Datos del proyecto', ['Elemento', 'Detalle'], [
      ['Proyecto', 'Sistema Web Inteligente para la Gestión Integral de Servicios Universitarios'],
      ['Nombre del sistema', 'SIGSU-SM (Sistema Integral de Gestión de Servicios Universitarios – San Marcos)'],
      ['Curso', 'Taller de construcción de software web'],
      ['Integrante', RESPONSABLE],
      ['Aplicación en línea', URL_APP],
      ['Repositorio', REPOSITORIO],
      ['Alcance del informe', 'Las cuatro fases del proyecto: análisis y especificación, construcción, APIs y DevOps, y calidad y entrega'],
    ], [28, 72]),

    h1('2. Problema y justificación'),
    p('En la universidad, las solicitudes de mantenimiento, soporte informático, trámites y reservas de ambientes llegan por correo, formularios, llamadas o sistemas independientes. Esta dispersión provoca pedidos perdidos o duplicados, falta de seguimiento y de trazabilidad, desconocimiento del responsable, poca información sobre los tiempos de atención y ausencia de indicadores para medir el servicio.'),
    ...tablaN('Problemas identificados y respuesta del sistema', ['Problema', 'Consecuencia actual', 'Respuesta de SIGSU-SM'], problemas, [26, 34, 40]),
    campo('Institucional', 'Un canal único con responsables y plazos reduce los pedidos perdidos o repetidos y mejora la percepción del servicio.'),
    campo('Operativa', 'Los supervisores reparten la carga con datos, detectan vencimientos a tiempo y miden el desempeño de cada área.'),
    campo('Tecnológica', 'Una aplicación web funciona en cualquier dispositivo sin instalación y se integra con el correo institucional.'),
    campo('Académica', 'El proyecto recorre el ciclo completo de construcción de software web: especificar, diseñar, construir, integrar, probar, asegurar, desplegar, monitorear y mejorar.'),

    h1('3. Objetivos'),
    h2('3.1. Objetivo general'),
    p('Desarrollar una aplicación web full stack que permita registrar, gestionar, priorizar, atender y monitorear las solicitudes de servicios universitarios, garantizando usabilidad, seguridad, calidad, rendimiento y disponibilidad.'),
    h2('3.2. Objetivos específicos'),
    ...lista(objetivosEspecificos, true),

    h1('4. Usuarios y alcance'),
    ...figura(DG('dg-01-contexto'), 560, 'Diagrama de contexto del sistema'),
    ...tablaN('Actores del sistema', ['Actor', 'Tipo', 'Descripción', 'Necesidad principal', 'Uso y dispositivo'], actores, [15, 13, 27, 27, 18]),
    h2('4.1. Incluye'),
    ...lista(alcance),
    h2('4.2. No incluye'),
    ...lista(fueraDeAlcance),
    h2('4.3. Supuestos y restricciones'),
    ...lista([...supuestos, ...restricciones]),

    h1('5. Requerimientos'),
    ...tablaN('Requerimientos funcionales', ['ID', 'Requerimiento', 'Historias'], rf, [10, 68, 22]),
    ...tablaN('Requerimientos no funcionales', ['ID', 'Atributo', 'Requerimiento'], rnf, [10, 17, 73]),

    h1('6. Plan de trabajo y fases'),
    p('El proyecto siguió las cuatro fases del enunciado. Cada fase dejó un producto verificable y sus documentos.'),
    ...tablaN('Fases del proyecto', ['Fase', 'Producto', 'Documentos y evidencias', 'Estado'], [
      ['I. Análisis, especificación y prototipo', 'Diseño y especificación', 'PRY-01 a PRY-06 y ESP-01 a ESP-08', 'Cumplida'],
      ['II. Construcción full stack', 'MVP funcional (semana 10)', 'INF-01 y exposición parcial', 'Cumplida'],
      ['III. APIs, nube, DevOps y seguridad', 'Release candidate', 'Pipeline, contenedores, revisión OWASP y despliegue', 'Cumplida'],
      ['IV. Calidad, rendimiento, observabilidad y entrega', 'Release final (semana 16)', 'PRU-01, MAN-01, MAN-02 e INF-02', 'Cumplida'],
    ], [30, 22, 34, 14]),
    p('La forma de trabajo fue la del desarrollo dirigido por especificaciones: ninguna funcionalidad se programó sin su historia de usuario y sus escenarios Dado/Cuando/Entonces, y cada cambio a una historia aprobada se propuso antes de implementarse.'),

    h1('7. Especificación'),
    p(`La especificación tiene ${epicas.length} épicas, ${historias.length} historias de usuario priorizadas con MoSCoW y ${escenarios} escenarios BDD escritos en Gherkin. Durante las Fases III y IV se agregaron las historias HU-40 (asistente), HU-41 (asignación inmediata de urgencias) y HU-42 (completar la solicitud con IA) y se ampliaron HU-25 y HU-26 para que las alertas lleguen también por correo; en ambos casos se actualizó primero la especificación y después el código. El detalle está en ESP-01 a ESP-08.`),
    ...tablaN('Épicas', ['Épica', 'Módulo del enunciado', 'HU'],
      epicas.map((e) => [`${e.id} ${e.nombre}`, e.modulo, String(historias.filter((h) => h.epica === e.id).length)]), [40, 48, 12]),
    ...figura(DG('gr-01-historias-prioridad'), 560, 'Historias de usuario por épica y prioridad'),

    h1('8. Arquitectura'),
    p('Se adoptó la arquitectura propuesta por el enunciado: una aplicación React que consume por HTTPS una API REST en Spring Boot, con persistencia en MySQL, rodeada de Git, Docker, CI/CD, nube y observabilidad. El backend es un monolito modular: un solo desplegable dividido en módulos por dominio.'),
    ...figura(DG('dg-02-arquitectura'), 360, 'Arquitectura de la solución'),
    ...tablaN('Componentes y tecnologías', ['Componente', 'Tecnología', 'Responsabilidad'], componentes, [18, 47, 35]),
    ...figura(DG('dg-04-modulos'), 600, 'Módulos del backend'),
    ...tablaN('Decisiones principales', ['Decisión', 'Elección', 'Motivo'], [
      ['Estilo', 'Monolito modular por dominio', 'Simple de desplegar y ordenado para crecer'],
      ['Reglas de negocio', 'Solo en el backend (máquina de estados)', 'Nadie puede saltarse pasos llamando directo a la API'],
      ['Sesión', 'JWT en cookie HttpOnly', 'El token no es accesible desde JavaScript'],
      ['Errores', 'Problem Details con identificador de traza', 'Mensajes claros para el usuario y trazabilidad técnica'],
      ['Base de datos', 'MySQL con migraciones Flyway', 'Esquema versionado y reproducible en cada ambiente'],
      ['Notificaciones', 'Eventos de dominio asíncronos', 'El registro no espera al correo; se agregan canales sin tocar el flujo'],
      ['Evidencias', 'Guardadas en la base de datos', 'El disco del servidor en la nube se borra al reiniciar'],
      ['Correo en la nube', 'API HTTPS de Brevo', 'La plataforma gratuita bloquea los puertos SMTP'],
    ], [18, 34, 48]),

    h1('9. Diseño de la interfaz'),
    p('El diseño partió de wireframes sin color y llegó a mockups con la identidad visual del sistema: fondo lavanda, menú lateral de vidrio, tarjetas blancas, tipografía Plus Jakarta Sans y la paleta violeta. Las vistas se adaptan a computadora, tableta y celular.'),
    ...figura(CAP('wf-04-registrar-paso1'), 480, 'Wireframe: registrar solicitud'),
    ...figura(CAP('mk-01-login'), 480, 'Inicio de sesión'),
    ...figura(CAP('mk-07-detalle-solicitud'), 480, 'Detalle de una solicitud con su seguimiento'),
    ...figura(CAP('mk-16-inicio-movil'), 200, 'Inicio en celular'),
    ...tablaN('Mejoras de la interfaz en las Fases III y IV', ['Mejora', 'Detalle'], [
      ['Detalle de la solicitud', 'El seguimiento quedó arriba a la derecha y siempre visible; los datos en una cuadrícula y la descripción sin datos repetidos'],
      ['Tablas como fichas en celular', 'Cada fila se reorganiza como una ficha con la etiqueta de cada dato'],
      ['Columna de acción fija', 'El botón principal de cada fila queda siempre a la vista'],
      ['Sesión sincronizada entre pestañas', 'Al iniciar o cerrar sesión en una pestaña, las demás se actualizan'],
      ['Asistente', 'Panel de conversación disponible en todas las vistas internas'],
      ['Ubicaciones reales', 'La FISI con su pabellón antiguo (AP), su pabellón nuevo (NP) y sus áreas comunes'],
    ], [32, 68]),

    h1('10. Frontend'),
    p('El frontend es una aplicación de una sola página en React, organizada por funcionalidades. Cada vista obtiene sus datos de la API mediante un cliente fetch único y reutiliza los componentes de la carpeta components/ui.'),
    ...tablaN('Conceptos de React aplicados', ['Concepto', 'Ejemplo en el código'], [
      ['Componentes y props', 'Boton, Campo, Modal, Insignias y LineaTiempo, configurados por props'],
      ['State y eventos', 'Formulario de registro en tres pasos con validación al salir de cada campo'],
      ['Listas y renderizado condicional', 'Tablas generadas desde arreglos; acciones que dependen del rol y del estado'],
      ['Context y hooks propios', 'Sesión y avisos con Context; useCarga cancela la petición anterior'],
      ['Enrutamiento', 'React Router con guardas por rol'],
      ['Almacenamiento', 'Cookie HttpOnly para la sesión y sessionStorage para el borrador de la solicitud'],
    ], [32, 68]),
    ...figura(DG('gr-04-hooks-react'), 460, 'Uso de hooks de React en el frontend'),
    ...figura(CAP('mk-18-asistente'), 460, 'Asistente'),

    h1('11. Backend y API'),
    p('El backend tiene 9 módulos, cada uno con las capas propuestas: controlador, servicio y repositorio, con DTO y Bean Validation. Expone 63 endpoints REST bajo /api/v1, documentados con OpenAPI.'),
    ...figura(DG('dg-03-capas'), 420, 'Capas del backend'),
    ...figura(DG('gr-02-endpoints-modulo'), 460, 'Endpoints por módulo'),
    ...figura(CAP('mk-ev-07-swagger'), 460, 'Documentación interactiva de la API'),
    h2('11.1. Otras formas de exponer una API'),
    p('Además de REST se evaluaron GraphQL, gRPC, webhooks y un API Gateway.'),
    ...tablaN('REST frente a otras opciones', ['Opción', 'Cómo funciona', 'Cuándo conviene', 'En SIGSU-SM'], otrasApis, [14, 26, 22, 38]),
    h2('11.2. Asistente'),
    ...figura(DG('dg-16-asistente'), 500, 'Funcionamiento del asistente'),
    p('El asistente consulta los datos con los permisos del usuario y pide la respuesta a un modelo de IA. Si el servicio de IA no está disponible, responde un modo guiado, de manera que la función nunca queda fuera de servicio.'),

    h1('12. Base de datos'),
    ...figura(DG('dg-06-entidad-relacion'), 600, 'Modelo entidad-relación'),
    p('La base de datos MySQL tiene 18 tablas creadas por 4 migraciones Flyway. La tabla historial_estado registra cada transición con su usuario, fecha y motivo, que es lo que da la trazabilidad. La tabla archivo guarda las evidencias, y las ubicaciones forman un árbol de sede, edificio, piso y ambiente con los ambientes reales de la Facultad de Ingeniería de Sistemas e Informática.'),

    h1('13. Seguridad'),
    ...tablaN('Revisión OWASP Top 10', ['Riesgo', 'Defensa en SIGSU-SM'], owasp, [28, 72]),
    ...tablaN('Medidas agregadas en la Fase III', ['Medida', 'Detalle'], [
      ['Token CSRF', 'Cookie XSRF-TOKEN y cabecera X-XSRF-TOKEN en cada petición que cambia datos'],
      ['Límite de intentos por IP', '10 por minuto en inicio de sesión, registro y recuperación'],
      ['Correos de seguridad', 'Advertencia al bloquearse la cuenta y aviso de cada cambio de contraseña, solo al dueño del correo'],
      ['Cabeceras de seguridad', 'Política de contenido, HSTS, protección contra marcos y aislamiento entre orígenes'],
      ['Análisis automático', 'Semgrep, npm audit y Dependabot en el pipeline'],
      ['Secretos', 'Solo en variables de entorno y en los paneles de los servicios; nunca en el código'],
    ], [30, 70]),

    h1('14. Pruebas'),
    ...tablaN('Tipos de prueba', ['Tipo', 'Herramientas', 'Cantidad', 'Qué cubre'], tiposDePrueba, [24, 30, 10, 36]),
    ...figura(DG('gr-05-pruebas-tipo'), 460, 'Pruebas automatizadas por tipo'),
    ...tablaN('Carga y estrés', ['Escenario', 'Usuarios simultáneos', 'Peticiones', 'Por segundo', 'Tiempo medio', 'Percentil 95', 'Errores'], cargaYEstres, [18, 20, 12, 11, 13, 13, 13]),
    ...figura(DG('gr-06-carga-estres'), 420, 'Tiempos de respuesta en carga y en estrés'),
    p('El análisis estático con Semgrep no tiene hallazgos y el análisis dinámico con OWASP ZAP terminó sin fallas, con 64 controles aprobados. El detalle completo, con la trazabilidad de historia a prueba, está en el Informe de pruebas (PRU-01).'),
    ...tablaN('Defectos encontrados y corregidos', ['Defecto', 'Cómo se detectó', 'Corrección'], defectos, [32, 32, 36]),

    h1('15. Integración y despliegue continuos'),
    ...figura(DG('dg-11-ramas'), 460, 'Estrategia de ramas'),
    ...figura(DG('dg-13-pipeline'), 600, 'Pipeline de integración y despliegue'),
    p('Se trabaja en ramas que salen de develop y se integran por Pull Request. Cada Pull Request ejecuta la compilación, las pruebas del backend y del frontend, el análisis de seguridad y la construcción de las imágenes Docker. El despliegue ocurre solo cuando la integración continua de la rama main termina bien.'),
    ...tablaN('Ambientes', ['Ambiente', 'Cómo se levanta', 'Base de datos', 'Correo'], [
      ['Desarrollo', 'docker compose, backend con Maven y frontend con Vite', 'MySQL en Docker', 'Mailpit'],
      ['Prueba', 'Pipeline de integración continua, perfil test', 'MySQL temporal con Testcontainers', 'Simulado'],
      ['Producción', 'Imágenes Docker en la nube, perfiles prod y demo', 'MySQL administrado (Aiven)', 'API de Brevo'],
    ], [16, 40, 26, 18]),

    h1('16. Nube'),
    ...figura(DG('dg-14-despliegue'), 400, 'Despliegue en la nube'),
    p(estadoDespliegue),
    ...tablaN('Plataforma elegida', ['Pieza', 'Servicio', 'Motivo'], [
      ['Frontend', 'Vercel', 'Despliegue automático desde GitHub y HTTPS incluido'],
      ['Backend', 'Render', 'Ejecuta la imagen Docker sin costo'],
      ['Base de datos', 'Aiven for MySQL', 'MySQL administrado, con conexión cifrada y compatible con Flyway'],
      ['Correo', 'Brevo', 'Correos reales a las cuentas institucionales por una API HTTPS'],
    ], [18, 24, 58]),
    p('Limitaciones del plan gratuito: el backend se suspende tras 15 minutos sin uso y tarda cerca de un minuto en volver, y su disco se borra en cada reinicio. Por eso las evidencias se guardan en la base de datos.'),

    h1('17. Observabilidad'),
    ...figura(DG('dg-15-observabilidad'), 540, 'Logs, métricas, trazas y alertas'),
    ...tablaN('Alertas', ['Alerta', 'Condición', 'Severidad'], alertas, [28, 56, 16]),
    ...figura(CAP('ev-10-alertas'), 460, 'Alertas en Prometheus'),
    ...figura(CAP('ev-12-traza-detalle'), 460, 'Traza de una consulta en Jaeger'),
    p('Un incidente se identifica con el identificador de traza que acompaña a cada error: lleva al registro en los logs y a la traza en Jaeger, donde se ve en qué paso falló o se demoró.'),

    h1('18. Resultados'),
    ...tablaN('Cumplimiento del enunciado', ['Requisito', 'Estado'], [
      ['Aplicación full stack: React, Spring Boot por capas y MySQL', 'Cumplido'],
      ['Cinco módulos: autenticación, registro, gestión, dashboard y administración', 'Cumplido'],
      ['Cuatro roles, once datos de la solicitud, seis estados y nueve indicadores', 'Cumplido'],
      ['Especificación: épicas, historias, división, tareas, criterios, specs y escenarios BDD', `Cumplido: ${historias.length} historias y ${escenarios} escenarios`],
      ['Wireframes, mockups, prototipo y diseño responsive', 'Cumplido'],
      ['Flujo de demostración: login, registrar, guardar, consultar y cambiar estado', 'Cumplido'],
      ['Git con ramas', 'Cumplido'],
      ['Docker y tres ambientes', 'Cumplido'],
      ['CI/CD', 'Cumplido: integración continua, análisis de seguridad y despliegue automático'],
      ['API documentada y probada; panorama de GraphQL, gRPC, webhooks y API Gateway', 'Cumplido'],
      ['Seguridad y prácticas OWASP', 'Cumplido'],
      ['Pruebas unitarias, de integración, aceptación, seguridad, carga y estrés', `Cumplido: ${TOTAL_PRUEBAS} pruebas automatizadas, k6 y OWASP ZAP`],
      ['Observabilidad: logs, métricas, trazas, monitoreo y alertas', 'Cumplido'],
      ['Aplicación desplegada', BACKEND_EN_LINEA ? `Cumplido: ${URL_APP}` : 'Parcial: frontend publicado; backend en verificación'],
      ['Manual de usuario, manual técnico e informe de pruebas', 'Cumplido: MAN-01, MAN-02 y PRU-01'],
      ['Registro de uso de IA', `Cumplido: ${usosIA.length} usos registrados`],
      ['Pruebas con usuarios reales', 'Pendiente: guion preparado en PRU-01'],
    ], [62, 38]),
    ...figura(CAP('mk-ev-06-cerrada'), 460, 'Solicitud cerrada con su recorrido completo'),

    h1('19. Lecciones aprendidas y trabajo futuro'),
    h2('19.1. Lecciones aprendidas'),
    ...lista([
      'Especificar primero ahorra trabajo: los escenarios BDD se convirtieron casi de forma directa en pruebas automatizadas.',
      'Las pruebas generadas con IA hay que revisarlas contra la especificación: tres esperaban un código distinto del especificado.',
      'Un cambio de configuración puede romper el arranque sin que las pruebas lo noten. Varios fallos solo aparecieron al levantar el sistema desde cero, en contenedores o en la nube.',
      'La nube gratuita tiene límites que hay que conocer antes de una demostración: suspensión por inactividad, disco temporal y puertos de correo bloqueados.',
      'Automatizar la revisión visual de todas las vistas encontró 26 problemas de diseño que la revisión a ojo había dejado pasar.',
      'Mantener las reglas de negocio solo en el backend simplificó la seguridad: el asistente y la interfaz no pueden saltarse permisos.',
      'Los datos de ejemplo también se revisan: las ubicaciones deben corresponder a la facultad real para que la demostración sea creíble.',
    ]),
    h2('19.2. Trabajo futuro'),
    ...lista([
      'Ejecutar las pruebas con usuarios reales según el guion de PRU-01.',
      'Autenticar un dominio propio en el servicio de correo para que los avisos no lleguen a la carpeta de spam.',
      'Aumentar la cobertura de pruebas de la administración y de los indicadores.',
      'Integrar el sistema académico por medio de webhooks.',
      'Agregar el modo oscuro.',
    ]),

    h1('20. Uso responsable de inteligencia artificial'),
    ...lista(reglasIA),
    ...tablaN('Registro de uso de IA', ['ID', 'Uso', '¿Se utilizó?', 'Validación'],
      usosIA.map(([id, prompt, , usado, validacion]) => [id, prompt, usado, validacion]), [8, 47, 12, 33]),
    p(`Herramienta: ${HERRAMIENTA}. Responsable: ${RESPONSABLE}.`, { parrafo: { spacing: { before: 120 } } }),

    h1('21. Anexos'),
    ...tablaN('Documentos del proyecto', ['Código', 'Documento'], [
      ['PRY-01 a PRY-06', 'Documento del proyecto, arquitectura, especificación de vistas, wireframes y mockups, prototipo y registro de uso de IA'],
      ['ESP-01 a ESP-08', 'Épicas, historias, división de historias, tareas, criterios de aceptación, especificaciones, escenarios BDD y matriz de trazabilidad'],
      ['INF-01', 'Informe parcial de la semana 10'],
      ['PRU-01', 'Informe de pruebas'],
      ['MAN-01', 'Manual de usuario'],
      ['MAN-02', 'Manual técnico'],
      ['specs/features', 'Escenarios BDD en Gherkin'],
      ['pruebas/resultados', 'Resultados de las pruebas de carga, estrés y seguridad dinámica'],
    ], [24, 76]),
  ]
  await guardar('INF-02_Informe_final.docx', hijos)
}

// =====================================================================================
// RES-01 Resumen del proyecto: las cuatro fases en pocas páginas
// =====================================================================================
async function res01() {
  reiniciar()
  const hijos = [
    ...portada('Resumen del proyecto', VERSION_FINAL),

    h1('1. El proyecto en breve'),
    p('SIGSU-SM es una aplicación web para registrar, priorizar, asignar, atender y medir las solicitudes de servicios de la universidad: mantenimiento, soporte informático, trámites, reservas de ambientes, limpieza y seguridad. Reemplaza los pedidos dispersos por correo, llamadas o formularios por un canal único, con un responsable, una fecha límite y un historial para cada solicitud.'),
    ...tablaN('Datos clave', ['Elemento', 'Detalle'], [
      ['Aplicación en línea', URL_APP],
      ['Repositorio', REPOSITORIO],
      ['Tecnologías', 'React (frontend), Spring Boot por capas (API REST), MySQL, Docker, GitHub Actions'],
      ['Usuarios', 'Solicitante (estudiante, docente o personal administrativo), técnico, supervisor y administrador'],
      ['Áreas que atienden', 'Infraestructura y Mantenimiento, Soporte Informático, Servicios Administrativos y Servicios Generales (13 categorías de servicio)'],
      ['Responsable', RESPONSABLE],
    ], [28, 72]),
    ...tablaN('El sistema en cifras', ['Indicador', 'Cantidad'], [
      ['Historias de usuario', String(historias.length)],
      ['Escenarios BDD (Dado/Cuando/Entonces)', String(escenarios)],
      ['Endpoints REST documentados', '63'],
      ['Tablas de la base de datos', '18'],
      ['Pruebas automatizadas', `${TOTAL_PRUEBAS} (${PRUEBAS_BACKEND} de backend y ${PRUEBAS_FRONTEND} de frontend)`],
      ['Alertas de monitoreo', String(alertas.length)],
      ['Usos de IA registrados', String(usosIA.length)],
    ], [60, 40]),

    h1('2. Las cuatro fases'),
    ...tablaN('Qué se hizo en cada fase', ['Fase', 'Objetivo', 'Qué se hizo', 'Producto'], [
      ['I. Análisis, especificación y prototipo', 'Definir qué se construye', 'Problema, objetivos, actores, alcance y requerimientos; épicas, historias, criterios y escenarios BDD; arquitectura; wireframes, mockups y prototipo', 'Diseño y especificación'],
      ['II. Construcción full stack', 'Tener un MVP de punta a punta', 'Frontend en React, API REST en Spring Boot por capas, MySQL con migraciones; flujo completo de los 6 estados; dashboard con los 9 indicadores; administración', 'MVP funcional (semana 10)'],
      ['III. APIs, nube, DevOps y seguridad', 'Llevar el sistema a producción de forma segura', 'Docker y 3 ambientes; CI/CD con GitHub Actions; despliegue en Vercel, Render y Aiven; API documentada; CSRF, límite de intentos, cabeceras y revisión OWASP', 'Release candidate'],
      ['IV. Calidad, rendimiento, observabilidad y entrega', 'Asegurar la calidad y entregar', 'Pruebas unitarias, de integración, de aceptación, de seguridad (SAST y DAST), de carga y de estrés; logs, métricas, trazas y alertas; manuales e informes', 'Release final (semana 16)'],
    ], [20, 18, 44, 18]),

    h2('2.1. Fase I: análisis, especificación y prototipo'),
    ...lista([
      'Se identificó el problema y sus 7 consecuencias, y se definió un objetivo general y 7 específicos.',
      `Se especificó con ${epicas.length} épicas, ${historias.length} historias priorizadas con MoSCoW, criterios de aceptación y ${escenarios} escenarios BDD en Gherkin.`,
      'Se propuso la arquitectura: React, API REST con Spring Boot y MySQL, como pide el enunciado, en un monolito modular por dominio.',
      'Se diseñaron wireframes, mockups y un prototipo navegable, responsive para celular.',
    ]),
    h2('2.2. Fase II: construcción full stack'),
    ...lista([
      'Los cinco módulos del enunciado: autenticación, registro de solicitudes, gestión, dashboard y administración.',
      'La solicitud tiene los 11 datos pedidos y recorre los 6 estados: Registrada, En evaluación, Asignada, En atención, Resuelta y Cerrada.',
      'Integración React → API REST → Spring Boot → MySQL demostrada con el flujo: iniciar sesión, registrar, guardar, consultar y cambiar de estado.',
      'Presentación parcial e informe de la semana 10.',
    ]),
    h2('2.3. Fase III: APIs, nube, DevOps y seguridad'),
    ...lista([
      `Sistema publicado en ${URL_APP}, con despliegue automático cuando un cambio aprobado llega a la rama main.`,
      'Git con ramas y Pull Requests; cada Pull Request compila, prueba y analiza la seguridad antes de integrarse.',
      'API documentada con OpenAPI (Swagger) y comparada con GraphQL, gRPC, webhooks y API Gateway.',
      'Seguridad: JWT en cookie HttpOnly, token CSRF, autorización por rol, límite de intentos por IP, bloqueo tras 3 intentos con correo de advertencia, aviso de cambio de contraseña y secretos solo en variables de entorno.',
    ]),
    h2('2.4. Fase IV: calidad, rendimiento, observabilidad y entrega'),
    ...lista([
      `${TOTAL_PRUEBAS} pruebas automatizadas, trazadas a las historias y escenarios que verifican.`,
      'Seguridad: Semgrep sin hallazgos y OWASP ZAP sin fallas.',
      'Rendimiento: con 30 usuarios simultáneos, el 95 % de las respuestas tarda 284 ms (el requisito es 500 ms); con 200 usuarios no hay errores.',
      'Observabilidad: logs con identificador de traza, métricas y trazas con OpenTelemetry, y 5 alertas en Prometheus.',
      'Entrega: informe final, informe de pruebas, manual de usuario y manual técnico.',
    ]),

    h1('3. Funciones que automatizan la atención'),
    ...tablaN('Qué hace el sistema solo y qué decide una persona', ['Función', 'Qué hace', 'Quién decide'], [
      ['Prioridad sugerida', 'Propone la prioridad según la categoría; si el problema impide usar el ambiente, la sube un nivel (una categoría Alta pasa a Urgente, 2 horas, y se asigna de inmediato a un técnico)', 'El supervisor la confirma o la cambia'],
      ['Fecha límite', 'Se calcula sola según la prioridad', 'Automático'],
      ['Detección de duplicados', 'Avisa si ya hay una solicitud abierta parecida en el mismo ambiente', 'El solicitante decide seguir la existente o registrar otra'],
      ['Técnico sugerido', 'Propone al técnico del área con menos solicitudes pendientes', 'El supervisor asigna'],
      ['Alertas de vencimiento', 'Avisa en la aplicación y por correo cuando una solicitud está por vencer o venció', 'Automático, cada pocos minutos'],
      ['Cierre automático', 'Cierra las solicitudes resueltas sin respuesta a los 3 días hábiles', 'Automático'],
      ['Asistente con IA', 'Responde consultas sobre solicitudes, plazos y estados, solo con los datos que el usuario puede ver', 'No cambia datos; orienta'],
    ], [22, 50, 28]),
    p('La asignación no es automática a propósito: el supervisor confirma la prioridad y el técnico, porque conoce el contexto del área. El sistema le facilita la decisión con sugerencias y datos de carga.'),

    h1('4. Cómo probarlo'),
    ...lista([
      `Abrir ${URL_APP}. Si nadie lo usó en los últimos 15 minutos, la primera carga tarda cerca de un minuto.`,
      'Ingresar como solicitante y registrar una solicitud: categoría, ubicación (por ejemplo, FISI – Pabellón antiguo › Piso 2 › Aula 204 AP) y descripción.',
      'Ingresar como supervisor, evaluarla y asignarla al técnico sugerido.',
      'Ingresar como técnico, iniciar la atención y registrar la solución.',
      'Volver como solicitante y confirmar la solución con una calificación.',
      'Revisar el dashboard del supervisor y el seguimiento de la solicitud.',
    ], true),

    h1('5. Documentos entregados'),
    ...tablaN('Dónde está cada cosa', ['Documento', 'Contenido'], [
      ['INF-02 Informe final', 'El proyecto completo, Fases I a IV, en 21 secciones'],
      ['INF-01 Informe parcial', 'Fases I y II, presentado en la semana 10'],
      ['PRU-01 Informe de pruebas', 'Estrategia, resultados, trazabilidad, carga, estrés y seguridad'],
      ['MAN-01 Manual de usuario', 'Uso del sistema por rol'],
      ['MAN-02 Manual técnico', 'Instalación, configuración, despliegue, API y mantenimiento'],
      ['ESP-01 a ESP-08 y PRY-01 a PRY-06', 'Especificación funcional y documentos de la Fase I'],
    ], [34, 66]),

    h1('6. Pendientes'),
    ...lista([
      'Pruebas con usuarios reales: el guion está preparado en PRU-01.',
      'Autenticar un dominio propio en el servicio de correo, para que los avisos no lleguen a la carpeta de spam.',
    ]),
  ]
  await guardar('RES-01_Resumen_del_proyecto.docx', hijos)
}

console.log('Documentos finales')
await pru01()
await man01()
await man02()
await inf02()
await res01()
console.log('Listo.')

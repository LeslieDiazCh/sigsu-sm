// Informe parcial de la semana 10 (Fases I y II) en specs/documentos/INF-01_Informe_parcial_semana_10.docx.
// Requiere los diagramas (npm run diagramas) y las capturas (npm run capturas). Uso: npm run informe
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { AlignmentType, HeadingLevel, Paragraph } from 'docx'
import { campo, guardarDocx, h1, h2, imagen, lista, p, pieFigura, t, tabla, PROYECTO } from './formato.mjs'
import { epicas, historias } from './datos-historias.mjs'
import { codigosHttp, transiciones } from './datos-specs.mjs'
import {
  actores, componentes, HERRAMIENTA, incluye, noIncluye, objetivosEspecificos, problemas, reglasIA, RESPONSABLE, restricciones,
  rf, riesgos, rnf, supuestos, usosIA,
} from './generar-proyecto.mjs'

const AQUI = dirname(fileURLToPath(import.meta.url))
const DG = (n) => join(AQUI, 'diagramas', `${n}.png`)
const CAP = (n) => join(AQUI, 'capturas', `${n}.png`)

let numFigura = 0
let numTabla = 0
/** Figura numerada: imagen + pie. */
function figura(ruta, ancho, titulo) {
  if (!existsSync(ruta)) throw new Error(`Falta la imagen ${ruta}`)
  numFigura++
  return [imagen(ruta, ancho, { despues: 40, keepNext: true }), pieFigura(`Figura ${numFigura}. ${titulo}`)]
}
/** Tabla numerada: título encima + tabla. */
function tablaN(titulo, ...args) {
  numTabla++
  return [
    new Paragraph({ spacing: { before: 160, after: 80 }, keepNext: true, children: [t(`Tabla ${numTabla}. ${titulo}`, { bold: true, size: 19 })] }),
    tabla(...args),
  ]
}
const h3 = (texto) => new Paragraph({ spacing: { before: 200, after: 80 }, keepNext: true, children: [t(texto, { bold: true })] })

const FECHA = '24/10/2026'
const deEpica = (id) => historias.filter((h) => h.epica === id)
const historia = (id) => historias.find((h) => h.id === id)

// -------------------------------------------------------------------------------------- Portada
const portada = [
  new Paragraph({ spacing: { before: 2400, after: 120 }, alignment: AlignmentType.CENTER, children: [t('Universidad Nacional Mayor de San Marcos', { size: 26, bold: true })] }),
  new Paragraph({ spacing: { after: 1200 }, alignment: AlignmentType.CENTER, children: [t('Taller de construcción de software web', { size: 24 })] }),
  new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, children: [t('Informe parcial · Semana 10')] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [t('Fase I: análisis, especificación y prototipo', { size: 24 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 1200 }, children: [t('Fase II: construcción full stack', { size: 24 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [t('Sistema Web Inteligente para la Gestión Integral de Servicios Universitarios', { bold: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 1600 }, children: [t(PROYECTO)] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [t(`Integrante: ${RESPONSABLE}`)] }),
  new Paragraph({ alignment: AlignmentType.CENTER, pageBreakBefore: false, children: [t(`Lima, ${FECHA}`)] }),
  new Paragraph({ pageBreakBefore: true, children: [] }),
]

// -------------------------------------------------------------------------------------- Contenido
const contenido = [
  'Problema', 'Justificación', 'Objetivos', 'Usuarios y actores', 'Alcance', 'Requerimientos', 'Épicas e historias de usuario',
  'Criterios de aceptación y escenarios BDD', 'Arquitectura', 'Wireframes y mockups', 'Prototipo y evidencia del primer desarrollo',
  'Construcción del frontend con React', 'Construcción del backend con Spring Boot', 'Persistencia en MySQL',
  'Integración y flujo de demostración', 'Seguridad implementada', 'Gestión de versiones con Git', 'Pruebas realizadas',
  'Avance y próximos pasos', 'Uso responsable de inteligencia artificial',
]
const indice = [h1('Contenido'), ...lista(contenido, true), new Paragraph({ pageBreakBefore: true, children: [] })]

// -------------------------------------------------------------------------------------- Fase I
const faseI = [
  h1('1. Problema'),
  p('En la universidad, las solicitudes de mantenimiento, soporte informático, trámites y reservas de ambientes llegan por correo, formularios, llamadas telefónicas o sistemas independientes. Esta dispersión provoca pedidos perdidos o duplicados, falta de seguimiento y de trazabilidad, desconocimiento del responsable, poca información sobre los tiempos de atención y ausencia de indicadores para medir la calidad del servicio y tomar decisiones.'),
  ...tablaN('Problemas identificados y respuesta del sistema', ['Problema', 'Consecuencia actual', 'Respuesta de SIGSU-SM'], problemas, [26, 34, 40]),

  h1('2. Justificación'),
  campo('Institucional', 'Un canal único con responsables y plazos reduce pedidos perdidos o repetidos y mejora la percepción del servicio por parte de estudiantes, docentes y personal administrativo.'),
  campo('Operativa', 'Los supervisores reparten la carga de trabajo con datos, detectan vencimientos a tiempo y miden el desempeño de cada área.'),
  campo('Tecnológica', 'Una aplicación web moderna funciona en cualquier dispositivo sin instalación y se integra con el correo institucional.'),
  campo('Académica', 'El proyecto recorre el ciclo completo de construcción de software web: especificar, diseñar, construir, integrar, probar, asegurar, desplegar, monitorear y mejorar.'),

  h1('3. Objetivos'),
  h2('3.1. Objetivo general'),
  p('Desarrollar una aplicación web full stack que permita registrar, gestionar, priorizar, atender y monitorear las solicitudes de servicios universitarios, garantizando usabilidad, seguridad, calidad, rendimiento y disponibilidad.'),
  h2('3.2. Objetivos específicos'),
  ...lista(objetivosEspecificos, true),

  h1('4. Usuarios y actores'),
  ...figura(DG('dg-01-contexto'), 600, 'Diagrama de contexto del sistema'),
  ...tablaN('Actores del sistema', ['Actor', 'Tipo', 'Descripción', 'Necesidad principal', 'Uso y dispositivo'], actores, [15, 13, 27, 27, 18]),
  p('Los estudiantes, docentes y personal administrativo comparten el rol Solicitante; el tipo de solicitante se registra en la cuenta y permite filtrar los indicadores.', { parrafo: { spacing: { before: 120 } } }),

  h1('5. Alcance'),
  h2('5.1. Incluye'),
  ...lista(incluye),
  h2('5.2. No incluye'),
  ...lista(noIncluye),
  h2('5.3. Supuestos y restricciones'),
  ...lista([...supuestos, ...restricciones]),

  h1('6. Requerimientos'),
  h2('6.1. Requerimientos funcionales'),
  ...tablaN('Requerimientos funcionales', ['ID', 'Requerimiento', 'Historias'], rf, [10, 68, 22]),
  h2('6.2. Requerimientos no funcionales'),
  ...tablaN('Requerimientos no funcionales', ['ID', 'Atributo', 'Requerimiento'], rnf, [10, 17, 73]),
  h2('6.3. Casos de uso por rol'),
  ...figura(DG('dg-10-casos-uso'), 330, 'Casos de uso por rol'),

  h1('7. Épicas e historias de usuario'),
  p(`La especificación se organiza en ${epicas.length} épicas y ${historias.length} historias de usuario priorizadas con MoSCoW y estimadas en puntos de historia (serie de Fibonacci). El detalle completo está en los documentos ESP-01 a ESP-08.`),
  ...tablaN('Épicas', ['Épica', 'Módulo del enunciado', 'Valor para el usuario', 'HU'],
    epicas.map((e) => [`${e.id} ${e.nombre}`, e.modulo, e.valor, String(deEpica(e.id).length)]), [24, 24, 44, 8]),
  ...figura(DG('gr-01-historias-prioridad'), 600, 'Historias de usuario por épica y prioridad'),
  ...tablaN('Historias de usuario', ['ID', 'Historia', 'Prioridad', 'Puntos'],
    historias.map((h) => [h.id, `Como ${h.rol}, quiero ${h.quiero}, para ${h.para}.`, h.prioridad, String(h.puntos)]), [9, 69, 12, 10]),

  h1('8. Criterios de aceptación y escenarios BDD'),
  p('Cada historia tiene criterios de aceptación verificables y escenarios en formato Dado/Cuando/Entonces, escritos en Gherkin en specs/features. Se muestran las historias del flujo principal.'),
]
for (const id of ['HU-01', 'HU-07', 'HU-14', 'HU-20']) {
  const h = historia(id)
  if (!h) continue
  faseI.push(h2(`${h.id}. ${h.quiero.charAt(0).toUpperCase()}${h.quiero.slice(1)}`))
  faseI.push(p([t('Como ', {}), t(h.rol, { bold: true }), t(', quiero '), t(h.quiero, { bold: true }), t(', para '), t(h.para), t('.')]))
  faseI.push(h3('Criterios de aceptación'))
  faseI.push(...lista(h.criterios))
  faseI.push(h3('Escenarios'))
  for (const e of h.escenarios.slice(0, 2)) {
    faseI.push(p([t(`Escenario: ${e.t}`, { bold: true })], { parrafo: { spacing: { before: 80, after: 40 } } }))
    for (const [k, v] of e.p) faseI.push(p([t(`${k} `, { bold: true }), t(v)], { parrafo: { indent: { left: 360 }, spacing: { after: 20 } } }))
  }
}

faseI.push(
  h1('9. Arquitectura'),
  h2('9.1. Arquitectura de la solución'),
  p('La solución sigue la arquitectura esperada por el enunciado: el usuario accede desde el navegador a una aplicación React, que consume por HTTPS una API REST construida con Spring Boot, la cual persiste la información en MySQL. Alrededor se ubican Git, Docker, CI/CD, la nube y la observabilidad.'),
  ...figura(DG('dg-02-arquitectura'), 400, 'Arquitectura de la solución'),
  ...tablaN('Componentes y tecnologías', ['Componente', 'Tecnología', 'Responsabilidad'], componentes, [18, 47, 35]),
  h2('9.2. Módulos del backend'),
  p('El backend es un monolito modular: un solo desplegable dividido en módulos por dominio. Cada módulo tiene sus capas y se comunica con los demás por servicios y eventos.'),
  ...figura(DG('dg-04-modulos'), 600, 'Módulos del backend y sus dependencias'),
  h2('9.3. Decisiones de arquitectura'),
  ...tablaN('Decisiones principales', ['Decisión', 'Elección', 'Motivo'], [
    ['Estilo', 'Monolito modular por dominio', 'Simple de desplegar en 16 semanas y ordenado para crecer.'],
    ['Reglas de negocio', 'Solo en el backend (MaquinaEstados)', 'Nadie puede saltarse pasos llamando directo a la API.'],
    ['Sesión', 'JWT en cookie HttpOnly', 'El token no es accesible desde JavaScript (mitiga XSS).'],
    ['Errores', 'Problem Details (RFC 9457) con traceId', 'Mensajes claros para el usuario y trazabilidad técnica.'],
    ['Base de datos', 'MySQL con migraciones Flyway', 'Esquema versionado y reproducible en cada ambiente.'],
    ['Notificaciones', 'Eventos de dominio asíncronos', 'El registro no espera al correo; se agregan canales sin tocar el flujo.'],
  ], [18, 34, 48]),

  h1('10. Wireframes y mockups'),
  p('Los wireframes definen la estructura de cada vista sin color; los mockups muestran el diseño final con la identidad visual del sistema: panel de acceso con la fotografía del campus, tarjetas blancas, menú lateral de vidrio y la paleta violeta.'),
  ...figura(CAP('wf-04-registrar-paso1'), 520, 'Wireframe: registrar solicitud'),
  ...figura(CAP('mk-01-login'), 520, 'Mockup: inicio de sesión'),
  ...figura(CAP('mk-03-inicio-solicitante'), 520, 'Mockup: inicio del solicitante'),
  ...figura(CAP('mk-11-dashboard'), 520, 'Mockup: dashboard del supervisor'),
  ...figura(CAP('mk-16-inicio-movil'), 220, 'Mockup: inicio en celular (diseño responsive)'),

  h1('11. Prototipo y evidencia del primer desarrollo'),
  p('El prototipo es la propia aplicación en ejecución: las vistas navegan entre sí, los formularios validan y la información se guarda en MySQL a través de la API REST.'),
  ...tablaN('Datos del prototipo', ['Elemento', 'Detalle'], [
    ['Frontend', 'React 19 con Vite, 54 archivos de componentes y utilidades, 40 rutas'],
    ['Backend', 'Spring Boot 4.1 con Java 21, 106 clases y 62 endpoints'],
    ['Base de datos', 'MySQL 8.4 con 17 tablas creadas por 2 migraciones Flyway'],
    ['Correo', 'Mailpit como buzón de prueba'],
    ['Ejecución local', 'docker compose up -d; backend con ./mvnw spring-boot:run; frontend con npm run dev'],
  ], [22, 78]),
  ...figura(CAP('mk-ev-02-registrada'), 520, 'Evidencia: solicitud registrada con su código'),
  ...figura(CAP('mk-ev-06-cerrada'), 520, 'Evidencia: solicitud cerrada con su línea de tiempo completa'),
)

// -------------------------------------------------------------------------------------- Fase II
const faseII = [
  h1('12. Construcción del frontend con React'),
  p('El frontend es una aplicación de una sola página (SPA) organizada por funcionalidades. Cada vista es un componente que obtiene sus datos de la API mediante un cliente fetch único y reutiliza los componentes de la carpeta components/ui.'),
  ...figura(DG('dg-05-frontend'), 470, 'Estructura del frontend'),
  ...tablaN('Conceptos de React aplicados', ['Concepto', 'Dónde se aplica', 'Ejemplo en el código'], [
    ['Componentes', '54 archivos JSX/JS en app, features, components y hooks', 'NuevaSolicitud, DetalleSolicitud, Dashboard'],
    ['Props', 'Configuración de componentes reutilizables', '<Boton variante="exito" icono={CircleCheckBig}>'],
    ['State', 'Formularios, filtros, modales y datos cargados', 'useState en el formulario de 3 pasos de registro'],
    ['Eventos', 'Envío de formularios, clics, cambios de campo', 'onSubmit, onChange, onBlur con validación al salir del campo'],
    ['Listas', 'Tablas y tarjetas generadas desde arreglos', 'solicitudes.map(...) con key por código'],
    ['Renderizado condicional', 'Acciones según rol y estado', 'Botón "Sí, está solucionado" solo si la solicitud está Resuelta'],
    ['Componentes reutilizables', 'components/ui', 'Campo, Modal, Toast, Insignias, LineaTiempo, Navegacion'],
    ['Context', 'Sesión del usuario y avisos', 'SesionProvider y ToastProvider'],
    ['Hooks propios', 'Carga de datos con cancelación', 'useCarga (AbortController) y useCatalogos'],
    ['Enrutamiento', 'React Router con guardas por rol', 'SoloRoles redirige a 403 si el rol no corresponde'],
  ], [22, 38, 40]),
  ...figura(DG('gr-04-hooks-react'), 500, 'Uso de hooks de React en el frontend'),
  h2('12.1. Manejo de estado y almacenamiento'),
  ...tablaN('Dónde vive cada dato en el navegador', ['Mecanismo', 'Uso en SIGSU-SM', 'Motivo'], [
    ['Cookie HttpOnly', 'Token de sesión (JWT)', 'JavaScript no puede leerla; se envía sola con credentials: include.'],
    ['sessionStorage', 'Borrador del formulario de registro de solicitud', 'No se pierde lo escrito al recargar; se borra al cerrar la pestaña.'],
    ['Context de React', 'Usuario autenticado y notificaciones emergentes', 'Disponible en toda la aplicación sin pasar props.'],
    ['Estado local', 'Formularios, filtros y modales', 'Cada vista controla su propia interacción.'],
  ], [20, 40, 40]),
  h2('12.2. Validaciones en el cliente'),
  p('Los formularios validan antes de enviar: campos obligatorios, formato del correo institucional, longitud mínima y máxima, coincidencia de contraseñas y tipo y tamaño de los archivos. El mensaje aparece junto al campo y se vuelve a validar en el servidor, que es la fuente de verdad.'),

  h1('13. Construcción del backend con Spring Boot'),
  p('El backend aplica una arquitectura por capas dentro de cada módulo: los controladores reciben y validan DTO, los servicios aplican las reglas y las transacciones, el dominio concentra las entidades y la máquina de estados, y los repositorios acceden a MySQL.'),
  ...figura(DG('dg-03-capas'), 470, 'Capas del backend'),
  ...tablaN('Capas y responsabilidades', ['Capa', 'Contenido', 'Regla'], [
    ['api', 'Controladores REST y DTO de entrada y salida (record)', 'No contiene lógica de negocio; las entidades nunca salen por la API.'],
    ['aplicacion', 'Servicios con reglas de negocio y transacciones', 'Un módulo usa solo los servicios públicos de otro.'],
    ['dominio', 'Entidades JPA, máquina de estados y eventos', 'Reglas independientes de la tecnología.'],
    ['datos', 'Repositorios Spring Data JPA', 'Solo los usa la capa de aplicación de su módulo.'],
  ], [15, 40, 45]),
  h2('13.1. DTO y validaciones'),
  p('Cada petición se recibe en un DTO inmutable (record de Java) con anotaciones de Bean Validation. Por ejemplo, el registro de una solicitud exige la categoría y la ubicación (@NotNull) y una descripción de 20 a 1000 caracteres (@NotBlank, @Size). Si la validación falla, la API responde 400 con el mensaje de cada campo.'),
  h2('13.2. Modelo de dominio'),
  ...figura(DG('dg-12-clases'), 470, 'Diagrama de clases del dominio'),
  h2('13.3. API REST'),
  ...figura(DG('gr-02-endpoints-modulo'), 470, 'Endpoints por módulo'),
  ...figura(DG('gr-03-endpoints-metodo'), 420, 'Endpoints por método HTTP'),
  ...tablaN('Recursos principales de la API (prefijo /api/v1)', ['Recurso', 'Endpoints'], [
    ['Autenticación', 'POST /auth/login, /auth/logout, /auth/registro, /auth/verificar-correo, /auth/recuperar, /auth/restablecer'],
    ['Perfil', 'GET y PATCH /perfil; PUT /perfil/contrasena'],
    ['Solicitudes', 'GET y POST /solicitudes; GET /solicitudes/{codigo}; GET /solicitudes/resumen; GET /solicitudes/posibles-duplicados'],
    ['Transiciones', 'POST /solicitudes/{codigo}/transiciones; PATCH /solicitudes/{codigo}/prioridad y /tecnico'],
    ['Conversación', 'POST /solicitudes/{codigo}/comentarios y /evidencias; GET /evidencias/{id}; POST y DELETE /seguidores'],
    ['Indicadores', 'GET /indicadores; GET /gestion/tecnicos'],
    ['Notificaciones', 'GET /notificaciones; PATCH /notificaciones/{id}/leida; POST /notificaciones/leer-todas'],
    ['Administración', '/admin/usuarios, /roles, /categorias, /prioridades, /estados, /areas, /ubicaciones, /configuracion, /auditoria'],
  ], [20, 80]),
  ...tablaN('Códigos HTTP utilizados', ['Código', 'Significado'], codigosHttp, [14, 86]),
  p('La API está documentada con OpenAPI y se puede probar desde /swagger-ui.html.', { parrafo: { spacing: { before: 120 } } }),

  h1('14. Persistencia en MySQL'),
  p('El esquema se crea con migraciones Flyway versionadas (V1 esquema, V2 catálogos iniciales). Las entidades se mapean con JPA/Hibernate y los repositorios de Spring Data ofrecen las operaciones CRUD.'),
  ...figura(DG('dg-06-entidad-relacion'), 600, 'Modelo entidad-relación'),
  ...tablaN('Operaciones CRUD por recurso', ['Operación', 'Método HTTP', 'Ejemplo'], [
    ['Crear', 'POST', 'Registrar una solicitud; crear una categoría o un usuario'],
    ['Leer', 'GET', 'Listar Mis solicitudes con filtros y paginación; ver el detalle'],
    ['Actualizar', 'PUT / PATCH', 'Cambiar la prioridad o el técnico; editar un catálogo; actualizar el perfil'],
    ['Eliminar', 'DELETE / desactivar', 'Dejar de seguir una solicitud; los catálogos se desactivan para conservar el historial'],
  ], [16, 18, 66]),
  ...tablaN('Integridad y concurrencia', ['Mecanismo', 'Aplicación'], [
    ['Claves foráneas', '21 relaciones entre las 17 tablas (solicitud, usuario, categoría, ubicación, prioridad, historial…)'],
    ['Bloqueo optimista', '@Version en la solicitud: dos personas no sobrescriben el mismo cambio (respuesta 409)'],
    ['Bloqueo pesimista', 'Generación del código SOL-AAAA-NNNNNN sin repetidos'],
    ['Transacciones', '@Transactional: el cambio de estado y su historial se guardan juntos o no se guarda nada'],
  ], [24, 76]),

  h1('15. Integración y flujo de demostración'),
  p('El flujo pedido por el enunciado recorre todas las capas: iniciar sesión, registrar la solicitud, guardarla en MySQL, consultarla y modificar su estado.'),
  ...figura(DG('dg-08-flujo-demo'), 600, 'Secuencia del flujo de demostración'),
  h2('15.1. Estados de la solicitud'),
  p('Los seis estados del enunciado se recorren en orden. Cada transición tiene un único rol autorizado y queda registrada con usuario, fecha y motivo.'),
  ...figura(DG('dg-07-estados'), 380, 'Diagrama de estados de la solicitud'),
  ...tablaN('Transiciones permitidas', ['Desde', 'Hacia', 'Acción', 'Rol', 'Condición'], transiciones, [16, 16, 15, 20, 33]),
  h2('15.2. Evidencia del recorrido'),
  ...figura(CAP('mk-ev-03-evaluar'), 520, 'El supervisor evalúa, prioriza y asigna'),
  ...figura(CAP('mk-ev-05-resuelta'), 520, 'El solicitante ve la solución y la confirma'),

  h1('16. Seguridad implementada'),
  ...figura(DG('dg-09-autenticacion'), 520, 'Autenticación y autorización en cada petición'),
  ...lista([
    'JWT firmado con HS256, de 8 horas, en una cookie HttpOnly y SameSite=Strict.',
    'Contraseñas cifradas con BCrypt; bloqueo de 15 minutos tras 3 intentos fallidos; mensajes que no revelan si el correo existe.',
    'Verificación de correo obligatoria y tokens de un solo uso guardados como hash.',
    'Autorización por rol en las rutas y por propiedad en los servicios: una solicitud ajena responde 404.',
    'Validación en el cliente y en el servidor con Bean Validation.',
    'Evidencias validadas por su contenido real y servidas solo a quien puede verlas.',
    'Secretos en variables de entorno (.env, con plantilla .env.example); ningún valor sensible en el código.',
  ]),

  h1('17. Gestión de versiones con Git'),
  p('El código está en un repositorio de GitHub con una rama principal (main), una rama de integración (develop) y ramas por funcionalidad (feature/...). Cada rama se integra a develop mediante un pull request, y develop se integra a main en cada entrega.'),
  ...figura(DG('dg-11-ramas'), 560, 'Estrategia de ramas'),
  ...tablaN('Ramas del repositorio', ['Rama', 'Propósito'], [
    ['main', 'Versiones entregadas y estables'],
    ['develop', 'Integración de las funcionalidades terminadas'],
    ['feature/pulir-vistas-acceso', 'Pantallas de acceso con fotografía del campus, logo y registro en dos pasos'],
    ['feature/pulir-vistas-roles', 'Ajustes de las vistas de cada rol'],
  ], [35, 65]),

  h1('18. Pruebas realizadas'),
  ...tablaN('Pruebas del MVP', ['Prueba', 'Tipo', 'Qué verifica', 'Resultado'], [
    ['Flujo de 6 estados por la API', 'Prueba de API', 'Registro, evaluación, asignación, atención, solución y confirmación con cuatro cuentas', 'Aprobada'],
    ['Registro con datos incompletos', 'Aceptación', 'Respuesta 400 con el mensaje junto al campo y sin registrar', 'Aprobada'],
    ['Registro correcto', 'Aceptación', 'Código único y estado Registrada', 'Aprobada'],
    ['Acción con rol incorrecto', 'Seguridad', 'Respuesta 403 cuando el solicitante intenta evaluar', 'Aprobada'],
    ['Transición fuera de orden', 'Regla de negocio', 'Respuesta 409 al resolver una solicitud que no está En atención', 'Aprobada'],
    ['Solicitud ajena', 'Seguridad', 'Respuesta 404 cuando otro solicitante consulta el código', 'Aprobada'],
    ['Acceso a administración', 'Seguridad', 'Respuesta 403 para un solicitante en /admin', 'Aprobada'],
    ['Comentario interno', 'Seguridad', 'El solicitante no ve los comentarios internos', 'Aprobada'],
    ['Flujo completo en el navegador', 'Extremo a extremo', 'Cuatro roles en el navegador, sin errores de JavaScript', 'Aprobada'],
    ['Administración en el navegador', 'Extremo a extremo', 'Contraseña temporal obligatoria, bloqueo de desactivación con solicitudes abiertas', 'Aprobada'],
  ], [26, 16, 46, 12]),

  h1('19. Avance y próximos pasos'),
  ...tablaN('Avance por módulo del enunciado', ['Módulo', 'Estado', 'Historias'], [
    ['1. Autenticación', 'Implementado', 'HU-01 a HU-06'],
    ['2. Registro de solicitudes', 'Implementado', 'HU-07 a HU-12'],
    ['3. Gestión de solicitudes', 'Implementado', 'HU-13 a HU-26'],
    ['4. Dashboard', 'Implementado', 'HU-27 a HU-30'],
    ['5. Administración', 'Implementado', 'HU-31 a HU-39'],
  ], [40, 25, 35]),
  ...tablaN('Próximas fases', ['Fase', 'Semanas', 'Trabajo'], [
    ['III. APIs, nube, DevOps y seguridad', '11 a 13', 'Pruebas automatizadas desde los escenarios BDD, Docker de la aplicación, CI/CD con GitHub Actions, despliegue en la nube y revisión OWASP'],
    ['IV. Calidad, observabilidad y entrega', '14 a 16', 'Pruebas de carga y seguridad, trazas con OpenTelemetry, alertas, manuales y sustentación'],
  ], [32, 12, 56]),
  ...tablaN('Riesgos y respuesta', ['Riesgo', 'Probabilidad', 'Impacto', 'Respuesta'], riesgos, [32, 13, 11, 44]),

  h1('20. Uso responsable de inteligencia artificial'),
  ...lista(reglasIA),
  ...tablaN('Registro resumido de uso de IA', ['ID', 'Uso', '¿Se utilizó?', 'Validación'],
    usosIA.map(([id, prompt, , usado, validacion]) => [id, prompt, usado, validacion]), [8, 47, 12, 33]),
  p(`Herramienta: ${HERRAMIENTA}. Responsable: ${RESPONSABLE}. El registro completo está en el documento PRY-06.`, { parrafo: { spacing: { before: 120 } } }),
]

await guardarDocx(join(AQUI, '..', 'documentos', 'INF-01_Informe_parcial_semana_10.docx'), [...portada, ...indice, ...faseI, ...faseII])
console.log(`Listo: ${numFigura} figuras y ${numTabla} tablas.`)

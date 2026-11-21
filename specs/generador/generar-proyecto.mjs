// Genera la documentación del proyecto (Fase I) en specs/documentos/PRY-*.docx.
// Las figuras salen de figuras.py y las capturas de capturas.mjs. Uso: npm run generar
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ANCHO, ANCHO_H, campo, espacio, guardarDocx, h1, h2, imagen, lista, p, pieFigura, portada, t, tabla } from './formato.mjs'
import { epicas, historias } from './datos-historias.mjs'
import { vistas } from './datos-specs.mjs'

const AQUI = dirname(fileURLToPath(import.meta.url))
const DOCS = join(AQUI, '..', 'documentos')
const FIG = (n) => join(AQUI, 'figuras', n)
const CAP = (n) => join(AQUI, 'capturas', n)
const guardar = (nombre, hijos, horizontal) => guardarDocx(join(DOCS, nombre), hijos, horizontal)

// =====================================================================================
// PRY-01 Documento del proyecto
// =====================================================================================
export const problemas = [
  ['Pérdida o duplicación de solicitudes', 'Pedidos por correo, llamadas o formularios sueltos se olvidan o se repiten.', 'Canal único de registro, código SOL-AAAA-NNNNNN y aviso de posible duplicado.'],
  ['Falta de seguimiento', 'El solicitante no sabe en qué va su pedido y debe preguntar varias veces.', 'Estado siempre visible, línea de tiempo y notificaciones en cada cambio.'],
  ['Ausencia de trazabilidad', 'No queda registro de quién hizo qué ni cuándo.', 'Historial de cada transición con usuario, fecha, hora y motivo; auditoría administrativa.'],
  ['Dificultad para conocer quién es responsable', 'No se sabe qué área ni qué persona atiende.', 'Cada categoría pertenece a un área y cada solicitud tiene un técnico con nombre.'],
  ['Poca información sobre tiempos de atención', 'No hay plazos ni fechas comprometidas.', 'Plazo por prioridad, fecha límite, avisos de vencimiento y tiempo de atención medido.'],
  ['Dificultad para medir la calidad del servicio', 'No se recoge la opinión de quien tuvo el problema.', 'Confirmación de la solución, calificación de 1 a 5 y conteo de reaperturas.'],
  ['Falta de indicadores para la toma de decisiones', 'Las decisiones se toman sin datos.', 'Dashboard con los 9 indicadores del enunciado y carga del equipo.'],
]

export const objetivosEspecificos = [
  'Implementar el acceso seguro con correo institucional, verificación de correo, recuperación de contraseña y cuatro roles con permisos distintos.',
  'Permitir registrar solicitudes y consultas con los 11 datos del enunciado, ubicación exacta, evidencias y un código único.',
  'Gestionar el ciclo de los 6 estados con un responsable por cada paso y trazabilidad completa.',
  'Mantener informadas a las personas mediante comentarios, notificaciones en la aplicación y por correo, y avisos de vencimiento.',
  'Ofrecer un dashboard con los 9 indicadores de atención para supervisar el servicio.',
  'Administrar usuarios, roles, categorías, prioridades, estados, áreas y ubicaciones sin modificar el código.',
  'Construir, probar, asegurar, desplegar y monitorear la aplicación con prácticas de ingeniería de software (especificación, Git, Docker, CI/CD, pruebas automatizadas, OWASP y observabilidad).',
]

export const actores = [
  ['Solicitante', 'Humano', 'Estudiante, docente o personal administrativo de la universidad.', 'Registrar un problema rápido y saber en qué va.', 'Ocasional; principalmente celular'],
  ['Técnico', 'Humano', 'Personal que atiende las solicitudes de su área.', 'Saber qué atender primero y dejar constancia de la solución.', 'Diario; celular y computadora'],
  ['Supervisor', 'Humano', 'Responsable de una o más áreas.', 'Evaluar, priorizar, asignar y medir el servicio.', 'Diario; computadora'],
  ['Administrador', 'Humano', 'Responsable de la configuración del sistema.', 'Mantener usuarios y catálogos, y revisar la auditoría.', 'Semanal; computadora'],
  ['Servidor de correo', 'Sistema externo', 'Entrega los correos de verificación, recuperación y avisos.', 'Recibir mensajes con formato y enlaces correctos.', 'Por evento'],
  ['Tareas programadas', 'Sistema interno', 'Proceso que cierra las solicitudes resueltas sin respuesta y avisa vencimientos.', 'Ejecutarse periódicamente sin intervención.', 'Cada 5 a 10 minutos'],
]

export const personas = [
  ['Valeria, estudiante de Sistemas (20 años)', 'Usa casi siempre el celular y tiene poco tiempo entre clases.', 'Reportar que el proyector del aula no enciende y enterarse cuando lo arreglen.', 'Formularios largos, no saber si alguien leyó su pedido.'],
  ['Luis, técnico de mantenimiento (38 años)', 'Recorre los pabellones durante el día con el celular.', 'Ver qué vence primero y registrar la solución en el lugar.', 'Pedidos sin ubicación exacta, llamadas para preguntar el avance.'],
  ['Carmen, supervisora de infraestructura (45 años)', 'Trabaja en computadora y responde a la dirección.', 'Repartir el trabajo con justicia y mostrar tiempos de atención.', 'No saber cuántas solicitudes están vencidas ni quién está sobrecargado.'],
]

export const incluye = [
  'Autenticación con correo institucional, verificación de correo, recuperación de contraseña, sesión con JWT y cuatro roles.',
  'Registro de solicitudes y consultas con categoría, ubicación en cascada, descripción, evidencias y código único.',
  'Flujo de los 6 estados del enunciado con evaluación, asignación, atención, solución, confirmación y cierre.',
  'Comentarios públicos e internos, notificaciones en la aplicación y por correo, y avisos de vencimiento.',
  'Dashboard con los 9 indicadores, seguimiento con filtros y exportación a CSV.',
  'Administración de usuarios, roles, categorías, prioridades, estados, áreas, ubicaciones, configuración y auditoría.',
  'Interfaz web responsive para computadora, tablet y celular.',
  'Pruebas automatizadas, contenedores Docker, pipeline CI/CD, despliegue en la nube y observabilidad (Fases III y IV).',
]

export const noIncluye = [
  'Integración con los sistemas académicos o de matrícula de la universidad.',
  'Aplicación móvil nativa (la aplicación web se adapta al celular).',
  'Pagos en línea o trámites con costo.',
  'Calendario de reservas con disponibilidad en tiempo real (la reserva se atiende como una solicitud).',
  'Asistente conversacional con inteligencia artificial (la arquitectura queda preparada para una fase posterior).',
  'Inventario de equipos y gestión de repuestos.',
]

export const supuestos = [
  'La universidad dispone de correos institucionales con dominio @unmsm.edu.pe para todos los usuarios.',
  'Cada categoría de servicio tiene un área responsable con al menos un supervisor y un técnico.',
  'Los usuarios cuentan con un navegador actualizado en computadora o celular.',
]

export const restricciones = [
  'Tecnologías fijadas por el enunciado: React, Spring Boot, MySQL y API REST.',
  'Duración de 16 semanas, con presentación parcial en la semana 10 y final en la semana 16.',
  'Uso de herramientas y servicios gratuitos o con licencia académica.',
]

export const rf = [
  ['RF-01', 'Iniciar sesión con correo institucional y contraseña, con bloqueo tras 3 intentos fallidos.', 'HU-01'],
  ['RF-02', 'Crear cuenta de solicitante y verificar el correo antes del primer ingreso.', 'HU-02, HU-03'],
  ['RF-03', 'Recuperar y cambiar la contraseña; obligar el cambio de una contraseña temporal.', 'HU-04, HU-06'],
  ['RF-04', 'Consultar el perfil y actualizar los datos de contacto.', 'HU-05'],
  ['RF-05', 'Registrar solicitudes y consultas con los 11 datos del enunciado y código único.', 'HU-07, HU-08'],
  ['RF-06', 'Adjuntar evidencias JPG, PNG o PDF.', 'HU-09'],
  ['RF-07', 'Avisar posibles duplicados y permitir seguir una solicitud existente.', 'HU-10'],
  ['RF-08', 'Consultar las propias solicitudes con filtros y ver el detalle con su línea de tiempo.', 'HU-11, HU-12'],
  ['RF-09', 'Evaluar, priorizar y asignar solicitudes a técnicos del área.', 'HU-13, HU-14'],
  ['RF-10', 'Cerrar solicitudes duplicadas o improcedentes con motivo.', 'HU-15'],
  ['RF-11', 'Atender solicitudes: iniciar, devolver con motivo y registrar la solución.', 'HU-16 a HU-19'],
  ['RF-12', 'Confirmar o rechazar la solución y calificar la atención.', 'HU-20, HU-21'],
  ['RF-13', 'Reasignar técnico y cambiar prioridad con motivo.', 'HU-22'],
  ['RF-14', 'Cerrar automáticamente las solicitudes resueltas sin respuesta.', 'HU-23'],
  ['RF-15', 'Comentar las solicitudes con comentarios públicos e internos.', 'HU-24'],
  ['RF-16', 'Notificar los cambios en la aplicación y por correo, y avisar vencimientos.', 'HU-25, HU-26'],
  ['RF-17', 'Mostrar el dashboard con los 9 indicadores del enunciado.', 'HU-27'],
  ['RF-18', 'Dar seguimiento con filtros combinables, exportar a CSV y ver la carga del equipo.', 'HU-28 a HU-30'],
  ['RF-19', 'Gestionar usuarios y consultar roles y permisos.', 'HU-31, HU-32'],
  ['RF-20', 'Gestionar categorías, prioridades, estados, áreas, ubicaciones y configuración.', 'HU-33 a HU-38'],
  ['RF-21', 'Registrar y consultar la auditoría de acciones e ingresos.', 'HU-39'],
  ['RF-22', 'Responder consultas con un asistente que usa solo los datos visibles para el usuario.', 'HU-40'],
]

export const rnf = [
  ['RNF-01', 'Seguridad', 'Contraseñas con BCrypt; JWT en cookie HttpOnly, Secure y SameSite; autorización por rol y por propiedad en cada endpoint; validación en cliente y servidor; secretos solo en variables de entorno; prácticas OWASP Top 10.'],
  ['RNF-02', 'Usabilidad', 'Registrar una solicitud en tres pasos y menos de un minuto; mensajes de error que indican qué pasó y cómo resolverlo; estados de carga, vacío y error en todas las vistas.'],
  ['RNF-03', 'Accesibilidad', 'Contraste AA, uso completo con teclado, foco visible, etiquetas asociadas y significado que no depende solo del color.'],
  ['RNF-04', 'Compatibilidad', 'Funciona en las dos últimas versiones de Chrome, Edge, Firefox y Safari, en pantallas desde 360 px de ancho.'],
  ['RNF-05', 'Rendimiento', 'El 95 % de las consultas de la API responde en menos de 500 ms con 100 usuarios concurrentes.'],
  ['RNF-06', 'Disponibilidad', 'Disponibilidad del 99 % durante el periodo académico en el ambiente de producción.'],
  ['RNF-07', 'Mantenibilidad', 'Monolito modular por dominio con capas; esquema de base de datos versionado con migraciones; código revisado en pull requests.'],
  ['RNF-08', 'Trazabilidad', 'Toda transición y acción administrativa queda registrada con usuario, fecha y hora.'],
  ['RNF-09', 'Observabilidad', 'Logs con identificador de correlación, métricas de la aplicación y trazas; alertas ante errores y vencimientos.'],
  ['RNF-10', 'Portabilidad', 'Ejecución en contenedores Docker con configuración por variables de entorno para desarrollo, prueba y producción.'],
]

export const componentes = [
  ['Frontend', 'React 19, Vite, React Router, CSS propio', 'Interfaz web responsive por rol'],
  ['API REST', 'Spring Boot 4.1, Spring Security, Bean Validation', 'Reglas de negocio, seguridad y servicios'],
  ['Base de datos', 'MySQL 8 con Flyway', 'Persistencia y relaciones'],
  ['Correo', 'Mailpit en desarrollo; API de Brevo en producción', 'Verificación, recuperación y avisos'],
  ['Archivos', 'Tabla de la base de datos MySQL', 'Evidencias'],
  ['DevOps', 'Git con ramas, Docker, GitHub Actions, proveedor cloud', 'Integración y despliegue continuos'],
  ['Observabilidad', 'Actuator, Micrometer, Prometheus, OpenTelemetry', 'Logs, métricas y trazas'],
]

export const riesgos = [
  ['Retraso por la curva de aprendizaje de Spring Boot 4 y React 19', 'Media', 'Alto', 'Arquitectura modular con convenciones únicas; construcción por fases con entregables funcionales.'],
  ['Errores de seguridad en autenticación y permisos', 'Media', 'Alto', 'Autorización en el servidor por rol y por propiedad; pruebas de los escenarios de acceso; revisión OWASP.'],
  ['Pérdida de datos o cambios de esquema incompatibles', 'Baja', 'Alto', 'Migraciones versionadas con Flyway y respaldos de la base de datos.'],
  ['Código generado con IA sin revisar', 'Media', 'Medio', 'Revisión humana, pruebas de cada flujo y registro de uso de IA.'],
  ['Alcance mayor al tiempo disponible', 'Media', 'Medio', 'Priorización MoSCoW: el MVP primero, lo deseable al final.'],
  ['Falta de disponibilidad del servicio de correo', 'Baja', 'Bajo', 'Envío asíncrono que no bloquea la operación; las notificaciones en la aplicación siguen funcionando.'],
]

export const reglasIA = [
  'La IA propone; la responsable del proyecto analiza, valida, prueba y decide qué se usa.',
  'Todo código generado se compila, se prueba con los escenarios de su historia y se revisa antes de integrarse.',
  'No se comparten con la IA contraseñas, claves ni datos personales reales.',
  'Cada uso significativo se anota en el registro de uso de IA con su validación y sus modificaciones.',
  'Las decisiones de arquitectura, diseño y alcance las aprueba la responsable del proyecto, no la herramienta.',
]

async function pry01() {
  const total = historias.length
  const hijos = [
    ...portada('Documento del proyecto'),
    h1('1. Datos generales'),
    tabla(['Elemento', 'Detalle'], [
      ['Proyecto', 'Sistema Web Inteligente para la Gestión Integral de Servicios Universitarios'],
      ['Nombre del sistema', 'SIGSU-SM · Sistema Integral de Gestión de Servicios Universitarios – San Marcos'],
      ['Curso', 'Taller de construcción de software web'],
      ['Integrante', RESPONSABLE],
      ['Universidad', 'Universidad Nacional Mayor de San Marcos'],
      ['Duración', '16 semanas'],
      ['Entregas', 'Semana 10: presentación parcial (MVP). Semana 16: sustentación final.'],
    ], [28, 72]),
    h1('2. Problema'),
    p('En la universidad, las solicitudes de mantenimiento, soporte informático, trámites y reservas de ambientes se atienden por correo, formularios, llamadas telefónicas o sistemas independientes. Esta dispersión impide saber cuántas solicitudes existen, quién las atiende, cuánto tardan y si quedaron resueltas.'),
    tabla(['Problema', 'Consecuencia actual', 'Respuesta de SIGSU-SM'], problemas, [26, 34, 40]),
    h1('3. Justificación'),
    campo('Institucional', 'Un canal único con responsables y plazos reduce pedidos perdidos o repetidos y mejora la percepción del servicio por parte de estudiantes, docentes y personal administrativo.'),
    campo('Operativa', 'Los supervisores pueden repartir la carga de trabajo con datos, detectar vencimientos a tiempo y medir el desempeño de cada área.'),
    campo('Tecnológica', 'Una aplicación web moderna funciona en cualquier dispositivo sin instalación y se integra con el correo institucional.'),
    campo('Académica', 'El proyecto recorre el ciclo completo de construcción de software web: especificar, diseñar, construir, integrar, probar, asegurar, desplegar, monitorear y mejorar.'),
    h1('4. Objetivos'),
    h2('4.1. Objetivo general'),
    p('Desarrollar una aplicación web full stack que permita registrar, gestionar, priorizar, atender y monitorear las solicitudes de servicios universitarios, garantizando usabilidad, seguridad, calidad, rendimiento y disponibilidad.'),
    h2('4.2. Objetivos específicos'),
    ...lista(objetivosEspecificos, true),
    h1('5. Usuarios y actores'),
    imagen(FIG('fig-contexto.png'), 560, { despues: 60 }),
    pieFigura('Figura 1. Contexto del sistema'),
    tabla(['Actor', 'Tipo', 'Descripción', 'Necesidad principal', 'Uso y dispositivo'], actores, [15, 13, 27, 27, 18]),
    h2('5.1. Personas'),
    tabla(['Persona', 'Contexto', 'Objetivo', 'Dificultades actuales'], personas, [22, 26, 26, 26]),
    h1('6. Alcance'),
    h2('6.1. Incluye'),
    ...lista(incluye),
    h2('6.2. No incluye'),
    ...lista(noIncluye),
    h2('6.3. Supuestos'),
    ...lista(supuestos),
    h2('6.4. Restricciones'),
    ...lista(restricciones),
    h1('7. Requerimientos'),
    h2('7.1. Requerimientos funcionales'),
    tabla(['ID', 'Requerimiento', 'Historias'], rf, [10, 68, 22]),
    h2('7.2. Requerimientos no funcionales'),
    tabla(['ID', 'Atributo', 'Requerimiento'], rnf, [10, 17, 73]),
    h1('8. Arquitectura preliminar'),
    imagen(FIG('fig-arquitectura-preliminar.png'), 420, { despues: 60 }),
    pieFigura('Figura 2. Arquitectura preliminar'),
    tabla(['Componente', 'Tecnología', 'Responsabilidad'], componentes, [18, 47, 35]),
    h1('9. Especificación funcional'),
    p(`La especificación se organiza en ${epicas.length} épicas y ${total} historias de usuario, con sus criterios de aceptación, tareas, especificaciones y escenarios BDD (documentos ESP-01 a ESP-08).`),
    tabla(['Épica', 'Módulo del enunciado', 'Historias'], epicas.map((e) => [`${e.id} ${e.nombre}`, e.modulo, String(historias.filter((h) => h.epica === e.id).length)]), [40, 40, 20]),
    h1('10. Plan de trabajo'),
    imagen(FIG('fig-plan-trabajo.png'), 600, { despues: 60 }),
    pieFigura('Figura 3. Plan de trabajo por fases'),
    tabla(['Fase', 'Semanas', 'Producto'], [
      ['I. Análisis, especificación y prototipo', '1 a 4', 'Diseño y especificación'],
      ['II. Construcción full stack', '5 a 10', 'MVP funcional (presentación parcial en la semana 10)'],
      ['III. APIs, nube, DevOps y seguridad', '11 a 13', 'Release candidate'],
      ['IV. Calidad, rendimiento, observabilidad y entrega', '14 a 16', 'Versión final (sustentación en la semana 16)'],
    ], [45, 15, 40]),
    h1('11. Riesgos'),
    tabla(['Riesgo', 'Probabilidad', 'Impacto', 'Respuesta'], riesgos, [32, 13, 11, 44]),
    h1('12. Uso responsable de inteligencia artificial'),
    ...lista(reglasIA),
  ]
  await guardar('PRY-01_Documento_del_proyecto.docx', hijos)
}

// =====================================================================================
// PRY-02 Arquitectura de la solución
// =====================================================================================
async function pry02() {
  const hijos = [
    ...portada('Arquitectura de la solución'),
    h1('1. Principios'),
    ...lista([
      'Las reglas de negocio (estados, transiciones, plazos y permisos) viven solo en el backend; el frontend las muestra y orienta.',
      'Monolito modular: un solo backend desplegable, dividido en módulos por dominio, cada uno con sus capas.',
      'Los módulos se comunican por servicios y eventos de dominio, no por tablas compartidas.',
      'Puntos de extensión explícitos para correo, almacenamiento de archivos, canales de notificación y el futuro asistente.',
      'Configuración por variables de entorno, sin valores sensibles en el código.',
    ]),
    h1('2. Vista general'),
    imagen(FIG('fig-arquitectura-preliminar.png'), 420, { despues: 60 }),
    pieFigura('Figura 1. Vista general de la solución'),
    h1('3. Módulos del backend'),
    imagen(FIG('fig-modulos-backend.png'), 600, { despues: 60 }),
    pieFigura('Figura 2. Módulos y capas del backend'),
    tabla(['Módulo', 'Responsabilidad'], [
      ['auth', 'Inicio de sesión, registro, verificación de correo y recuperación de contraseña.'],
      ['usuarios', 'Perfil y gestión de usuarios por el administrador.'],
      ['catalogos', 'Categorías, prioridades, estados, áreas, ubicaciones y configuración.'],
      ['solicitudes', 'Registro, consulta, máquina de estados, comentarios, evidencias, seguidores y tareas programadas.'],
      ['notificaciones', 'Escucha los eventos y entrega avisos por la aplicación y por correo.'],
      ['indicadores', 'Cálculo de los indicadores del dashboard.'],
      ['auditoria', 'Registro y consulta de acciones administrativas y de acceso.'],
      ['comun', 'Seguridad, manejo de errores, identificador de correlación, archivos, correo y utilidades.'],
    ], [20, 80]),
    h2('3.1. Capas de cada módulo'),
    tabla(['Capa', 'Contenido', 'Regla'], [
      ['api', 'Controladores REST y DTO de entrada y salida', 'No contiene lógica de negocio; las entidades nunca salen por la API.'],
      ['aplicacion', 'Servicios con las reglas de negocio y las transacciones', 'Un módulo usa solo los servicios públicos de otro.'],
      ['dominio', 'Entidades JPA, máquina de estados y eventos', 'Concentra las reglas que no dependen de la tecnología.'],
      ['datos', 'Repositorios Spring Data', 'Solo los usa la capa de aplicación de su propio módulo.'],
    ], [15, 40, 45]),
    h1('4. Frontend'),
    tabla(['Carpeta', 'Contenido'], [
      ['app', 'Enrutador, sesión, protección de rutas por rol y layouts (acceso y aplicación).'],
      ['api', 'Cliente fetch único que revisa la respuesta, maneja errores y la sesión vencida.'],
      ['features', 'Vistas por funcionalidad: auth, solicitudes, gestion, admin, perfil, notificaciones.'],
      ['components/ui', 'Componentes reutilizables: botones, campos, insignias, tablas, línea de tiempo, modal.'],
      ['styles', 'Tokens de diseño (colores, tipografía, sombras, vidrio) y estilos por área.'],
    ], [22, 78]),
    h1('5. Modelo de datos'),
    tabla(['Tabla', 'Contenido', 'Relaciones'], [
      ['usuario', 'Cuenta, rol, tipo de solicitante, estado, intentos y bloqueo', 'usuario_area con area'],
      ['area', 'Áreas responsables', 'categoria, usuario_area'],
      ['categoria', 'Tipo de servicio o consulta, icono, prioridad por defecto', 'area, prioridad'],
      ['prioridad', 'Nombre, color, plazo en horas, orden', 'categoria, solicitud'],
      ['estado_config', 'Presentación de los 6 estados', 'Referencia por código'],
      ['ubicacion', 'Árbol sede, edificio, piso y ambiente', 'Autorreferencia (padre)'],
      ['solicitud', 'Los 11 datos del enunciado, fechas, cierre, calificación, versión', 'usuario (solicitante y técnico), categoria, ubicacion, prioridad'],
      ['historial_estado', 'Cada transición con usuario, fecha y motivo', 'solicitud, usuario'],
      ['comentario', 'Comentarios públicos e internos', 'solicitud, usuario'],
      ['evidencia', 'Archivos adjuntos', 'solicitud, usuario'],
      ['seguidor', 'Usuarios que siguen una solicitud', 'solicitud, usuario'],
      ['notificacion', 'Avisos en la aplicación', 'usuario'],
      ['auditoria', 'Acciones administrativas y de acceso', 'usuario'],
      ['token_usuario', 'Tokens de verificación y recuperación (hash)', 'usuario'],
      ['secuencia_codigo', 'Correlativo anual del código', 'Ninguna'],
      ['configuracion', 'Parámetros generales', 'Ninguna'],
    ], [20, 45, 35]),
    h1('6. API REST'),
    tabla(['Recurso', 'Endpoints principales'], [
      ['Autenticación', 'POST /auth/login, /auth/logout, /auth/registro, /auth/verificar-correo, /auth/recuperar, /auth/restablecer'],
      ['Perfil', 'GET y PATCH /perfil; PUT /perfil/contrasena'],
      ['Solicitudes', 'GET y POST /solicitudes; GET /solicitudes/{codigo}; GET /solicitudes/posibles-duplicados; GET /solicitudes/resumen'],
      ['Transiciones', 'POST /solicitudes/{codigo}/transiciones; PATCH /solicitudes/{codigo}/prioridad; PATCH /solicitudes/{codigo}/tecnico'],
      ['Conversación', 'POST /solicitudes/{codigo}/comentarios; POST /solicitudes/{codigo}/evidencias; GET /evidencias/{id}; POST y DELETE /solicitudes/{codigo}/seguidores'],
      ['Indicadores', 'GET /indicadores; GET /gestion/tecnicos'],
      ['Notificaciones', 'GET /notificaciones; PATCH /notificaciones/{id}/leida; POST /notificaciones/leer-todas'],
      ['Catálogos', 'GET /categorias, /prioridades, /estados, /areas, /ubicaciones'],
      ['Administración', '/admin/usuarios, /admin/roles, /admin/categorias, /admin/prioridades, /admin/estados, /admin/areas, /admin/ubicaciones, /admin/configuracion, /admin/auditoria'],
    ], [20, 80]),
    p('Prefijo /api/v1. Errores en formato Problem Details (RFC 9457) con mensaje para el usuario, errores por campo e identificador de correlación. Documentación interactiva en /swagger-ui.html.', { parrafo: { spacing: { before: 120 } } }),
    h1('7. Seguridad'),
    ...lista([
      'JWT firmado con HS256, de 8 horas, en una cookie HttpOnly, Secure y SameSite=Strict.',
      'Contraseñas cifradas con BCrypt; bloqueo de 15 minutos tras 3 intentos fallidos; mensaje de error que no revela si el correo existe.',
      'Verificación de correo obligatoria y tokens de un solo uso guardados como hash.',
      'Autorización por rol en las rutas y por propiedad en los servicios; una solicitud ajena responde 404.',
      'Validación de datos en el servidor con Bean Validation y reglas de negocio.',
      'Evidencias validadas por su contenido real, guardadas con nombre aleatorio y servidas solo a quien puede verlas.',
      'Secretos en variables de entorno; CORS limitado al origen del frontend; errores sin trazas internas.',
    ]),
    h1('8. Puntos de extensión'),
    tabla(['Necesidad futura', 'Lo que la arquitectura deja listo'], [
      ['Asistente conversacional', 'Módulo reservado y endpoint en el backend que usa los mismos servicios con el rol del usuario; la clave del proveedor queda en el servidor.'],
      ['Nuevos canales de aviso', 'Interfaz CanalNotificacion; hoy existen el canal de la aplicación y el de correo.'],
      ['Correo real', 'Interfaz EmailSender: Mailpit en desarrollo y SMTP del proveedor en producción.'],
      ['Archivos en la nube', 'Interfaz AlmacenamientoArchivos: disco local hoy, almacenamiento de objetos mañana.'],
      ['Modo oscuro', 'Todos los colores son variables en un único archivo de tokens.'],
      ['Escalar', 'Backend sin estado (JWT): varias instancias detrás de un balanceador.'],
    ], [26, 74]),
    h1('9. Ambientes'),
    tabla(['Ambiente', 'Ejecución', 'Base de datos', 'Correo'], [
      ['Desarrollo', 'docker compose (MySQL y Mailpit), backend con Maven y frontend con Vite', 'MySQL en contenedor', 'Mailpit'],
      ['Prueba', 'Pipeline de integración continua', 'Testcontainers', 'Simulado'],
      ['Producción', 'Imágenes Docker en la nube', 'MySQL administrado', 'SMTP real'],
    ], [16, 44, 20, 20]),
  ]
  await guardar('PRY-02_Arquitectura_de_la_solucion.docx', hijos)
}

// =====================================================================================
// PRY-03 Especificación de vistas
// =====================================================================================
const vistasDetalle = [
  ['C-01', 'Iniciar sesión', 'Todos', 'Entrar al espacio del propio rol.', 'Correo, contraseña con mostrar u ocultar, enlaces a recuperar y crear cuenta.'],
  ['C-02', 'Crear cuenta', 'Público', 'Registrarse como solicitante.', 'Tipo, nombres, apellidos, dependencia, correo institucional, contraseña y confirmación.'],
  ['C-03', 'Recuperar contraseña', 'Público', 'Recuperar el acceso.', 'Pedido del enlace y creación de la nueva contraseña.'],
  ['C-04', 'Mi perfil', 'Todos', 'Ver datos, actualizar el teléfono y cambiar la contraseña.', 'Datos de solo lectura, teléfono o anexo, cambio de contraseña.'],
  ['C-05', 'Notificaciones', 'Todos', 'Enterarse de los cambios.', 'Campana con contador y panel con las no leídas primero.'],
  ['C-06', 'Páginas de error', 'Todos', 'Orientar ante un error.', '403, 404, sesión vencida y sin conexión, con acción para volver.'],
  ['S-01', 'Inicio', 'Solicitante', 'Ver el estado de sus solicitudes de un vistazo.', 'Banner de bienvenida, contadores de color y actividad reciente.'],
  ['S-02', 'Registrar solicitud', 'Solicitante', 'Registrar un problema en tres pasos.', 'Categorías en tarjetas, ubicación en cascada, descripción, evidencias, aviso de duplicado y revisión.'],
  ['S-03', 'Solicitud registrada', 'Solicitante', 'Confirmar el registro.', 'Código con botón copiar, estado y qué sigue.'],
  ['S-04', 'Mis solicitudes', 'Solicitante', 'Consultar la lista.', 'Pestañas por grupo de estado, filtros, búsqueda y paginación.'],
  ['S-05', 'Detalle de solicitud', 'Solicitante', 'Ver el avance y confirmar la solución.', 'Ficha, línea de tiempo vertical, evidencias, conversación y bloque de confirmación.'],
  ['T-01', 'Mi bandeja', 'Técnico', 'Saber qué atender primero.', 'Contadores y lista agrupada por urgencia con acción rápida.'],
  ['T-02', 'Atender solicitud', 'Técnico', 'Iniciar, devolver o resolver.', 'Detalle con indicaciones, comentarios internos y acciones del técnico.'],
  ['T-03', 'Historial de atenciones', 'Técnico', 'Conocer su desempeño.', 'Solicitudes resueltas con tiempo de atención y calificación.'],
  ['U-01', 'Dashboard', 'Supervisor', 'Medir el servicio.', 'Filtros de periodo, 9 indicadores, gráficos y tabla por responsable.'],
  ['U-02', 'Por evaluar', 'Supervisor', 'Atender las nuevas en orden de llegada.', 'Lista de Registradas y En evaluación con acción Evaluar.'],
  ['U-03', 'Evaluar y asignar', 'Supervisor', 'Priorizar y asignar.', 'Categoría, prioridad, técnicos con carga y sugerido, indicaciones y cierres.'],
  ['U-04', 'Seguimiento', 'Supervisor', 'Vigilar el avance.', 'Franja de los 6 estados, filtros en la URL, tabla y exportación a CSV.'],
  ['U-05', 'Detalle de gestión', 'Supervisor', 'Gestionar una solicitud en curso.', 'Detalle con reasignar técnico y cambiar prioridad.'],
  ['U-06', 'Equipo', 'Supervisor', 'Ver la carga de los técnicos.', 'Técnicos por área con solicitudes en curso y vencidas.'],
  ['A-01', 'Usuarios', 'Administrador', 'Buscar y gestionar cuentas.', 'Tabla con filtros de rol, estado y área.'],
  ['A-02', 'Crear o editar usuario', 'Administrador', 'Mantener una cuenta.', 'Datos, rol, áreas, activar o desactivar y contraseña temporal.'],
  ['A-03', 'Categorías', 'Administrador', 'Mantener las categorías.', 'Tabla con icono, tipo, área y prioridad; formulario con selector de icono.'],
  ['A-04', 'Prioridades y plazos', 'Administrador', 'Definir plazos.', 'Tabla con color y plazo; formulario.'],
  ['A-05', 'Estados', 'Administrador', 'Ajustar la presentación de los estados.', 'Tabla editable y lista de transiciones permitidas.'],
  ['A-06', 'Áreas', 'Administrador', 'Mantener las áreas responsables.', 'Tabla con categorías activas y acceso al personal.'],
  ['A-07', 'Ubicaciones', 'Administrador', 'Mantener el árbol de ubicaciones.', 'Árbol expandible con agregar, renombrar y desactivar.'],
  ['A-08', 'Configuración', 'Administrador', 'Ajustar parámetros.', 'Un formulario por parámetro con su rango.'],
  ['A-09', 'Auditoría', 'Administrador', 'Revisar acciones e ingresos.', 'Tabla filtrable por acción y fechas.'],
  ['A-10', 'Roles y permisos', 'Administrador', 'Consultar los permisos.', 'Tarjetas por rol y matriz de permisos.'],
]

async function pry03() {
  const hijos = [
    ...portada('Especificación de vistas'),
    h1('1. Organización'),
    p('La aplicación tiene 30 vistas agrupadas por rol. Todas comparten el mismo marco: menú lateral de vidrio con las opciones del rol, barra superior con notificaciones y perfil, y contenido en tarjetas blancas. En pantallas pequeñas el menú se convierte en un panel desplegable y las tablas en tarjetas.'),
    tabla(['Código', 'Grupo'], [['C', 'Comunes a todos los roles'], ['S', 'Solicitante'], ['T', 'Técnico'], ['U', 'Supervisor'], ['A', 'Administrador']], [20, 80]),
    h1('2. Navegación por rol'),
    tabla(['Rol', 'Inicio tras ingresar', 'Menú', 'Solicitudes que ve'], [
      ['Solicitante', 'S-01 Inicio', 'Inicio · Registrar solicitud · Mis solicitudes · Mi perfil', 'Las suyas y las que sigue'],
      ['Técnico', 'T-01 Mi bandeja', 'Mi bandeja · Historial de atenciones · Mi perfil', 'Las asignadas a él'],
      ['Supervisor', 'U-02 Por evaluar', 'Por evaluar (con contador) · Seguimiento · Dashboard · Equipo · Mi perfil', 'Las de sus áreas'],
      ['Administrador', 'A-01 Usuarios', 'Usuarios · Roles · Categorías · Prioridades · Estados · Áreas · Ubicaciones · Configuración · Auditoría · Solicitudes · Dashboard', 'Todas, solo lectura'],
    ], [15, 18, 45, 22]),
    h1('3. Decisiones de diseño'),
    tabla(['Decisión', 'Opción adoptada', 'Motivo'], [
      ['D1. Estructura', 'Un mismo marco con menú lateral para todos los roles; el menú cambia según el rol.', 'Coherencia visual y menor costo de mantenimiento; en celular el menú se oculta.'],
      ['D2. Quién registra', 'Rol Solicitante con tipo: estudiante, docente o personal administrativo.', 'El enunciado menciona a los tres como solicitantes.'],
      ['D3. Bandeja del técnico', 'Lista ordenada por fecha límite y agrupada por urgencia.', 'Responde qué atender primero, funciona en celular y con teclado.'],
      ['D4. Asignación', 'Manual asistida: técnicos del área con su carga y uno sugerido.', 'Conserva la función del supervisor y agiliza la decisión.'],
      ['D5. Cierre', 'Lo confirma el solicitante; sin respuesta se cierra a los 3 días hábiles.', 'Mide la calidad con la opinión de quien tuvo el problema.'],
      ['D6. Prioridad', 'La sugiere el sistema y la confirma el supervisor.', 'Toda solicitud tiene prioridad y fecha límite desde que se registra.'],
      ['D7. Seguimiento', 'Franja con los 6 estados sobre la tabla, en lugar de un tablero kanban.', 'Mantiene la estética de columnas y evita arrastrar tarjetas, poco accesible.'],
    ], [20, 42, 38]),
    h1('4. Lenguaje visual'),
    tabla(['Elemento', 'Definición'], [
      ['Fondo', 'Degradado lavanda muy suave con brillos difusos.'],
      ['Menú lateral', 'Panel de vidrio translúcido con desenfoque; el ítem activo es una píldora violeta con flecha.'],
      ['Contenido', 'Tarjetas blancas nítidas con esquinas redondeadas y sombra amplia y suave.'],
      ['Tipografía', 'Plus Jakarta Sans; títulos en negrita y textos secundarios en gris lavanda.'],
      ['Color de marca', 'Violeta #6D5DFC; tarjetas de resumen con degradados violeta, azul, ámbar, rosa y menta.'],
      ['Estados', 'Cada estado tiene color, icono y nombre; nunca solo color.'],
      ['Línea de tiempo', 'Vertical, con un nodo de color por estado y en gris los pasos que faltan.'],
      ['Acceso', 'Fotografía del campus de San Marcos bajo un velo índigo, titular, panel violeta inclinado y formulario en tarjeta de vidrio.'],
      ['Ilustraciones', 'Composiciones isométricas de cubos y esferas en tonos pastel en el inicio y en las confirmaciones.'],
    ], [22, 78]),
    h1('5. Catálogo de vistas'),
    tabla(['Código', 'Vista', 'Rol', 'Objetivo', 'Contenido principal'], vistasDetalle, [8, 17, 13, 24, 38], ANCHO),
    h1('6. Estados de la interfaz'),
    tabla(['Estado', 'Comportamiento'], [
      ['Cargando', 'Esqueletos con la forma del contenido o botón con texto de progreso.'],
      ['Vacío', 'Mensaje que explica la situación y la acción sugerida.'],
      ['Error', 'Qué ocurrió, por qué y la opción de reintentar.'],
      ['Procesando', 'Botón deshabilitado para evitar envíos duplicados.'],
      ['Éxito', 'Aviso breve y resultado visible, por ejemplo el código generado.'],
    ], [20, 80]),
  ]
  await guardar('PRY-03_Especificacion_de_vistas.docx', hijos)
}

// =====================================================================================
// PRY-04 Wireframes y mockups
// =====================================================================================
const pantallas = [
  ['01-login', 'C-01 Iniciar sesión'],
  ['02-registro', 'C-02 Crear cuenta'],
  ['03-inicio-solicitante', 'S-01 Inicio del solicitante'],
  ['04-registrar-paso1', 'S-02 Registrar solicitud · Paso 1'],
  ['05-registrar-paso2', 'S-02 Registrar solicitud · Paso 2'],
  ['06-mis-solicitudes', 'S-04 Mis solicitudes'],
  ['07-detalle-solicitud', 'S-05 Detalle de solicitud'],
  ['08-bandeja-tecnico', 'T-01 Mi bandeja'],
  ['09-por-evaluar', 'U-02 Por evaluar'],
  ['10-evaluar-asignar', 'U-03 Evaluar y asignar'],
  ['11-dashboard', 'U-01 Dashboard'],
  ['12-seguimiento', 'U-04 Seguimiento'],
  ['13-admin-usuarios', 'A-01 Usuarios'],
  ['14-admin-categorias', 'A-03 Categorías'],
]
const pantallasMovil = [
  ['15-login-movil', 'C-01 Iniciar sesión'],
  ['16-inicio-movil', 'S-01 Inicio'],
  ['17-registrar-movil', 'S-02 Registrar solicitud'],
]

async function pry04() {
  const hijos = [
    ...portada('Wireframes y mockups'),
    tabla(['Representación', 'Se enfoca en', 'Nivel de detalle'], [
      ['Wireframe', 'Estructura y distribución de los elementos', 'Bajo: escala de grises, sin imágenes'],
      ['Mockup', 'Apariencia visual final: colores, tipografía, iconos', 'Alto'],
      ['Prototipo', 'Funcionamiento e interacción', 'Aplicación funcional (PRY-05)'],
    ], [22, 48, 30], ANCHO_H),
  ]
  let n = 1
  for (const [archivo, titulo] of pantallas) {
    if (!existsSync(CAP(`mk-${archivo}.png`))) continue
    hijos.push(h1(`${n++}. ${titulo}`))
    hijos.push(tabla(['Wireframe', 'Mockup'], [[
      imagen(CAP(`wf-${archivo}.png`), 320, { despues: 40 }),
      imagen(CAP(`mk-${archivo}.png`), 320, { despues: 40 }),
    ]], [50, 50], ANCHO_H))
  }
  hijos.push(h1(`${n++}. Versión para celular`))
  hijos.push(
    tabla(
      pantallasMovil.map(([, titulo]) => titulo),
      [pantallasMovil.map(([archivo]) => imagen(CAP(`mk-${archivo}.png`), 170, { despues: 40 }))],
      [33, 33, 34],
      ANCHO_H,
    ),
  )
  hijos.push(espacio())
  hijos.push(
    tabla(
      pantallasMovil.map(([, titulo]) => `Wireframe · ${titulo}`),
      [pantallasMovil.map(([archivo]) => imagen(CAP(`wf-${archivo}.png`), 170, { despues: 40 }))],
      [33, 33, 34],
      ANCHO_H,
    ),
  )
  await guardar('PRY-04_Wireframes_y_mockups.docx', hijos, true)
}

// =====================================================================================
// PRY-05 Prototipo y evidencia del primer desarrollo
// =====================================================================================
async function pry05() {
  const pasos = [
    ['ev-01-revisar', 'Paso 1. El docente revisa los datos antes de registrar (S-02).'],
    ['ev-02-registrada', 'Paso 2. El sistema genera el código único y deja el estado Registrada (S-03).'],
    ['ev-03-evaluar', 'Paso 3. La supervisora confirma la prioridad y asigna al técnico (U-03).'],
    ['ev-04-en-atencion', 'Paso 4. El técnico inicia la atención (T-02).'],
    ['ev-05-resuelta', 'Paso 5. El docente ve la solución y la confirma (S-05).'],
    ['ev-06-cerrada', 'Paso 6. La solicitud queda Cerrada con su línea de tiempo completa.'],
  ]
  const hijos = [
    ...portada('Prototipo y evidencia del primer desarrollo'),
    h1('1. Prototipo funcional'),
    p('El prototipo es la propia aplicación web en ejecución: las vistas navegan entre sí, los formularios validan los datos y la información se guarda en MySQL a través de la API REST.'),
    tabla(['Elemento', 'Detalle'], [
      ['Frontend', 'React 19 con Vite, 47 componentes y 31 rutas'],
      ['Backend', 'Spring Boot 4.1 con Java 21, 116 clases y 63 endpoints'],
      ['Base de datos', 'MySQL 8.4 con 17 tablas creadas por 2 migraciones Flyway'],
      ['Correo', 'Mailpit como buzón de prueba'],
      ['Ejecución local', 'docker compose up -d; backend con ./mvnw spring-boot:run; frontend con npm run dev'],
      ['Direcciones', 'Aplicación: http://localhost:5173 · API: http://localhost:8080/api/v1 · Documentación: http://localhost:8080/swagger-ui.html'],
    ], [22, 78]),
    h1('2. Recorrido de punta a punta'),
    p('Flujo pedido por el enunciado: iniciar sesión, registrar la solicitud, guardarla en MySQL, consultarla y modificar su estado hasta cerrarla.'),
  ]
  for (const [archivo, texto] of pasos) {
    if (!existsSync(CAP(`mk-${archivo}.png`))) continue
    hijos.push(imagen(CAP(`mk-${archivo}.png`), 560, { despues: 40, keepNext: true }))
    hijos.push(pieFigura(texto))
  }
  hijos.push(
    h1('3. API documentada'),
    imagen(CAP('mk-ev-07-swagger.png'), 560, { despues: 40 }),
    pieFigura('Documentación interactiva de la API REST (OpenAPI)'),
    h1('4. Correos del sistema'),
    imagen(CAP('mk-ev-08-mailpit.png'), 560, { despues: 40 }),
    pieFigura('Correos de verificación y avisos recibidos en el buzón de prueba'),
    h1('5. Pruebas realizadas'),
    tabla(['Prueba', 'Tipo', 'Qué verifica', 'Resultado'], [
      ['Flujo de 6 estados por la API', 'Prueba de API', 'Registro, evaluación, asignación, atención, solución y confirmación con cuatro cuentas', 'Aprobada'],
      ['Escenario "Datos incompletos"', 'Aceptación', 'Respuesta 400 con el mensaje junto al campo y sin registrar', 'Aprobada'],
      ['Escenario "Registro correcto"', 'Aceptación', 'Código único y estado Registrada', 'Aprobada'],
      ['Acción con rol incorrecto', 'Seguridad', 'Respuesta 403 cuando el solicitante intenta evaluar', 'Aprobada'],
      ['Transición fuera de orden', 'Regla de negocio', 'Respuesta 409 al resolver una solicitud que no está En atención', 'Aprobada'],
      ['Solicitud ajena', 'Seguridad', 'Respuesta 404 cuando otro solicitante consulta el código', 'Aprobada'],
      ['Acceso a administración', 'Seguridad', 'Respuesta 403 para un solicitante en /admin', 'Aprobada'],
      ['Comentario interno', 'Seguridad', 'El solicitante no ve los comentarios internos', 'Aprobada'],
      ['Flujo completo por la interfaz', 'Extremo a extremo', 'Cuatro roles en el navegador, sin errores de JavaScript', 'Aprobada'],
      ['Administración por la interfaz', 'Extremo a extremo', 'Crear técnico, contraseña temporal obligatoria, bloqueo de desactivación con solicitudes abiertas y nueva ubicación visible', 'Aprobada'],
    ], [26, 16, 46, 12]),
    h1('6. Avance por módulo del enunciado'),
    tabla(['Módulo', 'Estado', 'Historias'], [
      ['1. Autenticación', 'Implementado', 'HU-01 a HU-06'],
      ['2. Registro de solicitudes', 'Implementado', 'HU-07 a HU-12'],
      ['3. Gestión de solicitudes', 'Implementado', 'HU-13 a HU-26'],
      ['4. Dashboard', 'Implementado', 'HU-27 a HU-30'],
      ['5. Administración', 'Implementado', 'HU-31 a HU-39'],
    ], [40, 25, 35]),
  )
  await guardar('PRY-05_Prototipo_y_evidencia.docx', hijos)
}

// =====================================================================================
// PRY-06 Registro de uso de IA
// =====================================================================================
export const RESPONSABLE = 'Leslie Díaz'
export const HERRAMIENTA = 'Claude Code (Claude Opus 5.5)'
export const usosIA = [
  ['IA-01', 'Leer el enunciado y el material del curso y resumir las reglas que debe cumplir el proyecto', 'Skill del proyecto con requisitos, reglas de especificación, UI/UX, JavaScript e ingeniería', 'Sí', 'Contraste con el PDF del enunciado y los cuatro PDF del material', '2: se excluyó el material previo y se agregaron reglas de accesibilidad'],
  ['IA-02', 'Revisar la especificación de vistas por rol frente al enunciado', 'Observaciones: faltaba la vista de roles, las consultas y la verificación de correo', 'Parcialmente', 'Revisión de cada observación', '3: se aceptaron roles, consultas y verificación; se descartó el kanban completo'],
  ['IA-03', 'Proponer la arquitectura de la solución', 'Monolito modular por dominio, API REST, seguridad con JWT y fases de construcción', 'Sí', 'Comparación con la arquitectura sugerida en el enunciado', '1: protección CSRF por cookie SameSite en esta fase'],
  ['IA-04', 'Generar el backend de autenticación, solicitudes, notificaciones e indicadores', 'Código Java con controladores, servicios, DTO, entidades y migraciones', 'Sí', 'Compilación y prueba del flujo de 6 estados por la API', '3: booleanos con Jackson 3, respuestas 404 y aviso de registro'],
  ['IA-05', 'Generar el frontend con el diseño acordado', 'Componentes React, estilos, layouts y vistas por rol', 'Sí', 'Revisión visual de capturas en escritorio y celular', '4: tamaño de imágenes, menú, proxy de desarrollo y fechas'],
  ['IA-06', 'Automatizar la prueba del flujo completo en el navegador', 'Script que recorre los cuatro roles y toma capturas', 'Sí', 'Ejecución y revisión de los resultados', '3: selectores y tiempos de espera'],
  ['IA-07', 'Generar el módulo de administración', 'Vistas y servicios de usuarios, roles, catálogos, configuración y auditoría', 'Sí', 'Prueba en el navegador de las reglas de cada catálogo', '2: iconos en tablas y etiquetas del menú'],
  ['IA-08', 'Validar la paleta de los gráficos del dashboard', 'Reporte de contraste y separación de colores', 'Sí', 'Ejecución del validador de paleta', '1: valores visibles en las barras de baja intensidad'],
  ['IA-09', 'Redactar la especificación funcional (épicas, historias, criterios, tareas, specs y BDD)', 'Documentos ESP-01 a ESP-08 y escenarios en Gherkin', 'Sí', 'Revisión contra el enunciado y contra la aplicación construida', 'Ajuste de prioridades y de criterios a las vistas finales'],
  ['IA-10', 'Redactar la documentación del proyecto de la Fase I', 'Documentos PRY-01 a PRY-06', 'Sí', 'Revisión de contenido y formato', 'Formato limpio y capturas actualizadas'],
  ['IA-11', 'Generar las pruebas automatizadas del backend y del frontend a partir de los escenarios BDD', 'Pruebas unitarias, de integración y de API (JUnit, Testcontainers, MockMvc) y de componentes (Vitest, Testing Library)', 'Sí', 'Ejecución de las 64 pruebas y contraste de cada expectativa con la especificación', '4: códigos 404 en lugar de 403 para solicitudes ajenas, secreto JWT en Base64, imagen MySQL 8.4 y versión estable de Vitest'],
  ['IA-12', 'Diseñar e implementar el asistente (chatbot) con Gemini y un modo guiado de respaldo', 'Historia HU-40 con 4 escenarios, módulo asistente en el backend y panel de conversación en el frontend', 'Sí', 'Pruebas de API (incluida la de no revelar solicitudes ajenas) y prueba en el navegador', '1: los enlaces los genera el servidor, no el modelo'],
  ['IA-13', 'Configurar la observabilidad y ejecutar las pruebas de carga, estrés y seguridad dinámica', 'Trazas con OpenTelemetry, métricas y alertas en Prometheus, script de k6 y escaneo con OWASP ZAP', 'Sí', 'Ejecución real de cada herramienta y revisión de sus resultados', '2: arranque con MySQL recién iniciado y variable de trazas vacía, ambos detectados al probar'],
  ['IA-14', 'Diagnosticar las fallas del pipeline y del despliegue en Render a partir de los logs', 'Exclusión del informe de ZAP en Semgrep; salud del servicio sin depender del correo; envío de correo por la API HTTPS de Brevo', 'Sí', 'Pruebas del backend, prueba real del envío con la API y despliegue en línea verificado desde fuera', '2: variables de entorno con texto de ejemplo, corregidas por la responsable en el panel'],
  ['IA-15', 'Guardar las evidencias en la base de datos y cargar las ubicaciones reales de la FISI', 'Migraciones V3 y V4, almacenamiento en MySQL y orden natural de las ubicaciones', 'Sí', 'Dos pruebas nuevas de API (subir y descargar evidencia; ubicaciones) y revisión en el navegador', '3: números de aulas, reparto de laboratorios y pisos de las oficinas indicados por la responsable'],
  ['IA-16', 'Reorganizar la vista de detalle de la solicitud para que sea más limpia', 'Seguimiento arriba a la derecha, datos en una cuadrícula y descripción sin datos repetidos', 'Sí', 'Capturas en escritorio y celular de los cuatro roles', '1: el seguimiento se subió porque es lo más consultado'],
  ['IA-17', 'Redactar el informe final, el informe de pruebas y los manuales', 'Documentos INF-02, PRU-01, MAN-01 y MAN-02', 'Sí', 'Revisión de contenido contra el sistema en producción y contra el enunciado', 'Formato limpio, sin colores en el texto'],
  ['IA-18', 'Agregar correos de seguridad y el aviso de la regla de bloqueo en el inicio de sesión', 'Escenarios BDD nuevos en HU-01 y HU-06, servicio AvisosSeguridad y aviso en el formulario de acceso', 'Sí', 'Pruebas de API y de componente, y correo de bloqueo recibido en Mailpit', '1: el aviso no indica cuántos intentos quedan, para no revelar si el correo existe'],
  ['IA-19', 'Agregar la prioridad Urgente para lo que debe resolverse el mismo día', 'Migración V5, regla de prioridad sugerida en el servidor y en el formulario, y filtro de la bandeja leído del catálogo', 'Sí', 'Prueba de API con los dos casos (Alta a Urgente y Media a Alta) y migración aplicada sobre datos existentes', '1: electricidad e iluminación pasó a Alta, propuesto y aprobado por la responsable'],
  ['IA-20', 'Asignar de inmediato las urgencias y completar la solicitud desde un texto libre con IA', 'Historias HU-41 y HU-42 con 6 escenarios, migración V6 (Urgente de 2 h), asignación automática al técnico con menos carga, endpoint /asistente/clasificar con Gemini y palabras clave de respaldo, y botón Completar por mí', 'Sí', 'Pruebas de API, unitarias y de componente (69 backend y 37 frontend); se integró con la regla de Urgente de IA-19', '2: la asignación la decide una regla fija y no la IA; la propuesta de la IA se valida contra los catálogos y el usuario la confirma'],
  ['IA-21', 'Generar datos de demostración coherentes y actuales', 'Escenarios por categoría y tipo de ambiente, 12 semanas de historial y un lote del día con comentarios, urgencias y avisos', 'Sí', 'Consultas SQL de revisión: fechas nunca futuras, coherencia de categoría, descripción y ambiente, y proporción de urgencias', '1: se redujo la proporción de urgencias de 28 % a 16 %'],
]

async function pry06() {
  const hijos = [
    ...portada('Registro de uso de IA'),
    h1('1. Criterios de uso'),
    ...lista(reglasIA),
    h1('2. Registro'),
  ]
  for (const [id, prompt, resultado, usado, validacion, cambios] of usosIA) {
    hijos.push(h2(id))
    hijos.push(tabla(['Campo', 'Detalle'], [
      ['Herramienta', HERRAMIENTA],
      ['Prompt', prompt],
      ['Resultado generado', resultado],
      ['¿Se utilizó?', usado],
      ['Validación realizada', validacion],
      ['Modificaciones', cambios],
      ['Responsable', RESPONSABLE],
    ], [26, 74]))
  }
  await guardar('PRY-06_Registro_de_uso_de_IA.docx', hijos)
}

// Al importarse desde otro generador solo se comparten los datos
if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  console.log('Documentación del proyecto')
  await pry01()
  await pry02()
  await pry03()
  await pry04()
  await pry05()
  await pry06()
  console.log('Listo.')
}

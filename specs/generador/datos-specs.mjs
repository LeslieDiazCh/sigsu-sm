// División de historias, verificación INVEST, catálogo de vistas y especificaciones (specs) de SIGSU-SM.

export const vistas = {
  'C-01': 'Iniciar sesión', 'C-02': 'Crear cuenta', 'C-03': 'Recuperar contraseña', 'C-04': 'Mi perfil', 'C-05': 'Notificaciones', 'C-06': 'Páginas de error', 'C-07': 'Asistente',
  'S-01': 'Inicio del solicitante', 'S-02': 'Registrar solicitud', 'S-03': 'Solicitud registrada', 'S-04': 'Mis solicitudes', 'S-05': 'Detalle de solicitud',
  'T-01': 'Mi bandeja', 'T-02': 'Atender solicitud', 'T-03': 'Historial de atenciones',
  'U-01': 'Dashboard', 'U-02': 'Por evaluar', 'U-03': 'Evaluar y asignar', 'U-04': 'Seguimiento', 'U-05': 'Detalle de gestión', 'U-06': 'Equipo',
  'A-01': 'Usuarios', 'A-02': 'Crear o editar usuario', 'A-03': 'Categorías', 'A-04': 'Prioridades y plazos', 'A-05': 'Estados',
  'A-06': 'Áreas responsables', 'A-07': 'Ubicaciones', 'A-08': 'Configuración', 'A-09': 'Auditoría', 'A-10': 'Roles y permisos',
}

export const division = [
  {
    original: 'Como usuario, quiero acceder al sistema de forma segura para usar sus funciones.',
    tecnica: 'Por flujo de trabajo y por escenarios',
    resultado: ['HU-01', 'HU-02', 'HU-03', 'HU-04', 'HU-05', 'HU-06'],
    razon: 'Cada paso del acceso (ingresar, crear cuenta, verificar, recuperar, mantener el perfil) aporta valor por sí solo y se prueba por separado. Los escenarios de contraseña incorrecta, bloqueo y cuenta sin verificar se mantienen como criterios de HU-01 porque no tienen valor independiente.',
  },
  {
    original: 'Como estudiante, quiero registrar una solicitud para informar un problema.',
    tecnica: 'Por reglas de negocio',
    resultado: ['HU-07', 'HU-08', 'HU-09', 'HU-10'],
    razon: 'El registro básico (HU-07) se entrega primero; la consulta, las evidencias y el aviso de duplicado son reglas adicionales que se agregan sin rehacer el registro.',
  },
  {
    original: 'Como solicitante, quiero gestionar mis solicitudes.',
    tecnica: 'Por flujo de trabajo',
    resultado: ['HU-07', 'HU-11', 'HU-12', 'HU-20', 'HU-21'],
    razon: 'Sigue el recorrido del solicitante: registrar, consultar la lista, ver el avance y confirmar o rechazar la solución.',
  },
  {
    original: 'Como personal de la universidad, quiero gestionar y atender las solicitudes.',
    tecnica: 'Por roles y por flujo de estados',
    resultado: ['HU-13', 'HU-14', 'HU-15', 'HU-16', 'HU-17', 'HU-18', 'HU-19', 'HU-22', 'HU-23'],
    razon: 'Cada transición del flujo tiene un único rol responsable: el supervisor evalúa, asigna, cierra y reasigna; el técnico inicia, devuelve y resuelve; el sistema cierra lo resuelto sin respuesta.',
  },
  {
    original: 'Como usuario, quiero estar informado de mis solicitudes.',
    tecnica: 'Por canal y por evento',
    resultado: ['HU-24', 'HU-25', 'HU-26'],
    razon: 'La conversación, las notificaciones de cambios y los avisos de vencimiento se usan en momentos distintos y por personas distintas.',
  },
  {
    original: 'Como supervisor, quiero supervisar el servicio.',
    tecnica: 'Por necesidad y por rol',
    resultado: ['HU-27', 'HU-28', 'HU-29', 'HU-30'],
    razon: 'Medir (dashboard), vigilar (seguimiento) y decidir a quién asignar (equipo) son necesidades distintas; el historial del técnico aplica el mismo dato a otro rol.',
  },
  {
    original: 'Como administrador, quiero administrar el sistema.',
    tecnica: 'Por entidad (CRUD agrupado)',
    resultado: ['HU-31', 'HU-32', 'HU-33', 'HU-34', 'HU-35', 'HU-36', 'HU-37', 'HU-38', 'HU-39'],
    razon: 'Se divide por cada catálogo del enunciado. Crear, editar y desactivar una misma entidad quedan en una sola historia porque por separado no aportan valor al usuario.',
  },
]

export const divisionDescartada = [
  ['Crear las tablas de la base de datos', 'Es una tarea técnica sin valor visible para el usuario; figura en las tareas de cada historia.'],
  ['Programar la API REST', 'Es una tarea técnica; cada endpoint pertenece a la historia que lo necesita.'],
  ['Diseñar las pantallas en React', 'Es una tarea técnica; cada vista pertenece a su historia.'],
]

export const invest = [
  ['I', 'Independiente', 'Cada historia se entrega sin esperar a otra de su misma épica, salvo el orden natural del flujo (registrar antes de atender).'],
  ['N', 'Negociable', 'Las historias describen la necesidad; la solución técnica se decide en las tareas.'],
  ['V', 'Valiosa', 'Cada historia nombra a un rol del enunciado y el beneficio que obtiene.'],
  ['E', 'Estimable', 'Todas tienen puntos de historia en la escala 1, 2, 3, 5 y 8.'],
  ['S', 'Pequeña', 'La historia más grande (HU-07, 8 puntos) cabe en un sprint de dos semanas.'],
  ['T', 'Testeable', 'Cada historia tiene criterios de aceptación y al menos un escenario Dado-Cuando-Entonces.'],
]

// ------------------------------------------------------------------- Specs

export const roles = [
  ['Solicitante', 'Estudiantes, docentes y personal administrativo. Registran solicitudes y consultas, las siguen y confirman la solución.', 'Las suyas y las que sigue'],
  ['Técnico', 'Atiende las solicitudes asignadas en su área (un área).', 'Las asignadas a él'],
  ['Supervisor', 'Evalúa, prioriza, asigna y supervisa (una o más áreas).', 'Las de sus áreas'],
  ['Administrador', 'Gestiona usuarios, catálogos y configuración. No cambia estados de solicitudes.', 'Todas, solo lectura'],
]

export const reglasAcceso = [
  ['Identificador', 'Correo institucional del dominio @unmsm.edu.pe'],
  ['Contraseña', 'Entre 8 y 72 caracteres; se guarda cifrada con BCrypt'],
  ['Intentos fallidos', '3 intentos consecutivos bloquean la cuenta 15 minutos'],
  ['Mensaje de error', '"Correo o contraseña incorrectos." exista o no el correo'],
  ['Sesión', 'JWT firmado (HS256) de 8 horas en una cookie HttpOnly, Secure y SameSite=Strict'],
  ['Verificación de correo', 'Enlace de un solo uso, válido 24 horas; la cuenta no ingresa hasta verificarse'],
  ['Recuperación', 'Enlace de un solo uso, válido 30 minutos; respuesta neutra'],
  ['Contraseña temporal', 'Generada por el administrador; obliga a cambiarla al ingresar'],
  ['Cuentas del personal', 'Técnicos, supervisores y administradores solo los crea el administrador'],
]

export const campos = [
  ['Código', 'Sistema', 'SOL-AAAA-NNNNNN, correlativo anual sin repeticiones', 'Sí', 'Se genera al registrar; no se edita'],
  ['Usuario', 'Sistema', 'Solicitante en sesión', 'Sí', 'Solo rol Solicitante'],
  ['Categoría', 'Solicitante', 'Lista de categorías activas', 'Sí', 'Corregible por el supervisor (de sus áreas)'],
  ['Descripción', 'Solicitante', 'Texto de 20 a 1000 caracteres', 'Sí', 'Se muestra como texto, sin HTML'],
  ['Ubicación', 'Solicitante', 'Ambiente del árbol sede, edificio, piso y ambiente', 'Sí', 'Referencia opcional de hasta 160 caracteres'],
  ['Prioridad', 'Sistema y supervisor', 'Urgente, Alta, Media o Baja', 'Sí', 'Sugerida al registrar; confirmada al asignar'],
  ['Fecha', 'Sistema', 'Fecha y hora de registro (hora de Lima)', 'Sí', 'Además, fecha y hora de cada cambio de estado'],
  ['Estado', 'Sistema', 'Uno de los 6 estados', 'Sí', 'Cambia solo por transiciones permitidas'],
  ['Responsable', 'Supervisor (o el sistema si es Urgente)', 'Técnico activo del área de la categoría', 'Desde Asignada', 'Reasignable con motivo'],
  ['Evidencias', 'Solicitante, técnico y supervisor', 'JPG, PNG o PDF de hasta 5 MB', 'No', 'Hasta 3 del solicitante'],
  ['Comentarios', 'Participantes', 'Texto de hasta 1000 caracteres; público o interno', 'No', 'Interno solo técnico y supervisor'],
]

export const estados = [
  ['1', 'Registrada', 'Recibimos la solicitud. Un supervisor la revisará pronto.'],
  ['2', 'En evaluación', 'Un supervisor la revisa para asignarla.'],
  ['3', 'Asignada', 'Ya tiene un técnico responsable.'],
  ['4', 'En atención', 'El técnico está trabajando en ella.'],
  ['5', 'Resuelta', 'El técnico registró la solución; falta la confirmación del solicitante.'],
  ['6', 'Cerrada', 'Terminó su ciclo: confirmada, cerrada automáticamente, duplicada o improcedente.'],
]

export const transiciones = [
  ['Registrada', 'En evaluación', 'Evaluar', 'Supervisor del área', 'Ninguno'],
  ['En evaluación', 'Asignada', 'Asignar', 'Supervisor del área', 'Prioridad y técnico activo del área'],
  ['En evaluación', 'Cerrada', 'Cerrar', 'Supervisor del área', 'Duplicada (código de una solicitud abierta) o improcedente (motivo de 10 o más caracteres)'],
  ['Registrada', 'Asignada', 'Asignación automática', 'Sistema', 'Solo prioridad Urgente y con un técnico activo en el área (HU-41)'],
  ['Asignada', 'En atención', 'Iniciar', 'Técnico asignado', 'Ninguno'],
  ['Asignada', 'En evaluación', 'Devolver', 'Técnico asignado', 'Motivo de 10 o más caracteres'],
  ['En atención', 'Resuelta', 'Resolver', 'Técnico asignado', 'Nota de solución de 20 o más caracteres'],
  ['Resuelta', 'Cerrada', 'Confirmar', 'Solicitante que la registró', 'Calificación opcional; comentario obligatorio si es 2 o menos'],
  ['Resuelta', 'En atención', 'Rechazar', 'Solicitante que la registró', 'Motivo de 10 o más caracteres; suma una reapertura'],
  ['Resuelta', 'Cerrada', 'Cierre automático', 'Sistema', '3 días hábiles sin respuesta (configurable)'],
]

export const reglasEstados = [
  'Cualquier otra combinación de estado y acción se rechaza con el código 409 y un mensaje que indica el estado actual.',
  'Cada transición guarda estado anterior, estado nuevo, usuario (o sistema), fecha, hora y motivo.',
  'Reasignar técnico y cambiar prioridad no cambian el estado, pero quedan en el historial con su motivo.',
  'Si dos personas modifican la misma solicitud a la vez, la segunda recibe el código 409 y debe recargar.',
]

export const prioridades = [
  ['Urgente', '2 horas', 'Se atiende dentro de la misma clase y se asigna de inmediato al técnico con menos carga (HU-41). La toma una categoría Alta cuando el problema impide usar el ambiente (fuga de agua, corte de luz, proyector en plena clase); el supervisor también puede elegirla'],
  ['Alta', '24 horas', 'Por defecto en agua y gasfitería, electricidad e iluminación, proyector y multimedia, red e Internet y seguridad'],
  ['Media', '72 horas', 'Por defecto en la mayoría de categorías'],
  ['Baja', '120 horas', 'Por defecto en mobiliario, trámites y consultas'],
]

export const reglasPlazos = [
  ['Fecha límite', 'Fecha de registro + plazo de la prioridad, en horas corridas'],
  ['Cambio de prioridad', 'Se recalcula desde la fecha de registro'],
  ['Cambio de plazo en el catálogo', 'Aplica solo a las solicitudes nuevas'],
  ['Pendiente', 'Estado Registrada, En evaluación, Asignada o En atención'],
  ['Vencida', 'Pendiente cuya fecha límite ya pasó'],
  ['Por vencer', 'Pendiente a la que le queda menos del 20 % del plazo (configurable)'],
  ['Prioridad sugerida', 'La de la categoría. Si el solicitante marca que impide usar el ambiente, sube un nivel, como mínimo a Alta (una categoría Alta pasa a Urgente)'],
  ['Asignación automática', 'Una solicitud Urgente se asigna al registrarse al técnico activo del área con menos solicitudes en curso; el supervisor puede reasignarla (HU-41)'],
  ['Tiempo de atención', 'Desde el registro hasta la última solución; las reaperturas se cuentan aparte'],
  ['Cierre automático', 'Resuelta durante 3 días hábiles (lunes a viernes) sin respuesta del solicitante'],
]

export const reglasDuplicados = [
  'Se consideran posibles duplicados las solicitudes de la misma categoría en el mismo ambiente que no estén cerradas.',
  'Se muestran como máximo 5, de la más reciente a la más antigua.',
  'El solicitante puede seguir una solicitud existente; el seguidor ve la información pública y recibe los avisos, pero no confirma ni rechaza la solución.',
  'Al cerrar una solicitud como duplicada, su solicitante pasa a seguir la original.',
]

export const reglasEvidencias = [
  ['Tipos permitidos', 'JPG, PNG y PDF, verificados por el contenido real del archivo'],
  ['Tamaño', 'Hasta 5 MB por archivo (configurable entre 1 y 5)'],
  ['Cantidad', 'Hasta 3 por solicitud para el solicitante (configurable entre 1 y 10)'],
  ['Almacenamiento', 'Nombre aleatorio fuera de la carpeta pública; el nombre original solo se muestra'],
  ['Acceso', 'Solo quien puede ver la solicitud descarga sus evidencias'],
]

export const notificaciones = [
  ['Solicitud registrada', 'Solicitante; supervisores del área', 'Aplicación y correo (solicitante)'],
  ['En evaluación', 'Solicitante y seguidores', 'Aplicación'],
  ['Asignada', 'Técnico; solicitante y seguidores', 'Aplicación y correo'],
  ['Devuelta por el técnico', 'Supervisores del área', 'Aplicación'],
  ['En atención', 'Solicitante y seguidores', 'Aplicación'],
  ['Resuelta', 'Solicitante y seguidores', 'Aplicación y correo (solicitante)'],
  ['Solución rechazada', 'Técnico; supervisores del área', 'Aplicación y correo (técnico)'],
  ['Cerrada', 'Solicitante y seguidores; técnico', 'Aplicación y correo (solicitante)'],
  ['Reasignada', 'Técnico nuevo y anterior; solicitante', 'Aplicación y correo (técnico nuevo)'],
  ['Prioridad cambiada', 'Técnico', 'Aplicación'],
  ['Comentario público', 'La otra parte (solicitante o técnico)', 'Aplicación'],
  ['Por vencer', 'Técnico (o supervisores si no hay técnico)', 'Aplicación y correo'],
  ['Vencida', 'Técnico y supervisores del área', 'Aplicación y correo'],
]

export const indicadores = [
  ['1', 'Solicitudes registradas', 'Solicitudes con fecha de registro dentro del periodo', 'Tarjeta con variación frente al periodo anterior'],
  ['2', 'Solicitudes pendientes', 'Solicitudes hoy en Registrada, En evaluación, Asignada o En atención', 'Tarjeta'],
  ['3', 'Solicitudes atendidas', 'Solicitudes con fecha de solución dentro del periodo', 'Tarjeta'],
  ['4', 'Solicitudes por categoría', 'Registradas del periodo agrupadas por categoría', 'Barras horizontales'],
  ['5', 'Solicitudes por prioridad', 'Pendientes agrupadas por prioridad', 'Barras verticales con valor'],
  ['6', 'Tiempo promedio de atención', 'Promedio en horas de (fecha de solución − fecha de registro) de las atendidas', 'Tarjeta y línea semanal'],
  ['7', 'Porcentaje de resueltas', 'Registradas del periodo que están Resueltas o Cerradas con solución, entre las registradas del periodo, por 100', 'Tarjeta'],
  ['8', 'Solicitudes vencidas', 'Pendientes cuya fecha límite ya pasó', 'Tarjeta'],
  ['9', 'Solicitudes por responsable', 'Por técnico: pendientes, atendidas en el periodo, vencidas y tiempo promedio', 'Tabla'],
]

export const codigosHttp = [
  ['200', 'Consulta o acción correcta'],
  ['201', 'Recurso creado (solicitud, comentario, evidencia, usuario)'],
  ['204', 'Acción correcta sin contenido'],
  ['400', 'Datos inválidos; incluye el mensaje por campo'],
  ['401', 'Sin sesión o sesión vencida'],
  ['403', 'Sin permiso para la acción o la página'],
  ['404', 'No existe o no le corresponde verla'],
  ['409', 'Transición no permitida, dato duplicado o conflicto de versión'],
  ['413', 'Archivo demasiado grande'],
  ['415', 'Tipo de archivo no permitido'],
  ['423', 'Cuenta bloqueada temporalmente'],
  ['500', 'Error inesperado; el usuario ve un mensaje general y el detalle queda en el registro con su identificador'],
]

export const mensajes = [
  ['Correo', 'Formato inválido', 'Ingresa un correo válido, por ejemplo nombre.apellido@unmsm.edu.pe.'],
  ['Correo', 'Dominio no permitido', 'Usa tu correo institucional (@unmsm.edu.pe).'],
  ['Contraseña', 'Menos de 8 caracteres', 'La contraseña debe tener al menos 8 caracteres.'],
  ['Confirmación', 'No coincide', 'Las contraseñas no coinciden.'],
  ['Ambiente', 'Vacío', 'Selecciona el ambiente donde está el problema.'],
  ['Descripción', 'Menos de 20 caracteres', 'La descripción debe tener al menos 20 caracteres.'],
  ['Técnico', 'Vacío al asignar', 'Elige el técnico que atenderá la solicitud.'],
  ['Nota de solución', 'Menos de 20 caracteres', 'Describe la solución aplicada (mínimo 20 caracteres) para que el solicitante pueda confirmarla.'],
  ['Motivo de rechazo', 'Menos de 10 caracteres', 'Cuéntanos qué sigue fallando (mínimo 10 caracteres) para que el técnico lo revise.'],
  ['Comentario de calificación', 'Vacío con 2 estrellas o menos', 'Cuéntanos qué podemos mejorar (es obligatorio con 2 estrellas o menos).'],
  ['Evidencia', 'Tipo no permitido', 'Solo se aceptan imágenes JPG o PNG y documentos PDF.'],
  ['Transición', 'Estado no válido', 'La solicitud SOL-… está en estado "…" y ya no admite esta acción. Recarga la página para ver su estado actual.'],
]

export const reglasInterfaz = [
  ['Estados de la interfaz', 'Toda lista y formulario contempla cargando, vacío, error con opción de reintentar, procesando y éxito.'],
  ['Lenguaje', 'Textos en español y en términos del usuario; nunca códigos internos ni rutas de la API.'],
  ['Color', 'Estado, prioridad y vencimiento siempre llevan texto e icono además del color.'],
  ['Acciones irreversibles', 'Piden confirmación con un verbo concreto, por ejemplo "Cerrar como duplicada".'],
  ['Accesibilidad', 'Etiquetas asociadas, foco visible, uso completo con teclado, contraste AA y anuncios de estado para lectores de pantalla.'],
  ['Responsive', 'En pantallas menores de 860 px las tablas se convierten en tarjetas y el menú lateral en un panel desplegable.'],
  ['Fechas', 'dd/mm/aaaa hh:mm en hora de Lima; tiempos relativos como "hace 2 h" o "vence en 5 h".'],
  ['Envíos', 'El botón se deshabilita mientras se procesa para evitar registros duplicados.'],
]

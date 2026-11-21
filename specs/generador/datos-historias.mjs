// Fuente única de épicas e historias de usuario de SIGSU-SM.
// Estructura de cada historia:
//   id, epica, rol, quiero, para, prioridad (MoSCoW), puntos (Fibonacci), entrega (MVP | RC),
//   vistas, endpoints, criterios[], tareas[[capa, texto]], escenarios[{t, p:[[palabra, texto]]}]

export const tema = {
  nombre: 'Gestión integral de servicios universitarios',
  descripcion:
    'Registrar, gestionar, priorizar, atender y monitorear las solicitudes de servicios que hacen estudiantes, docentes y personal administrativo de la Universidad Nacional Mayor de San Marcos.',
}

export const epicas = [
  {
    id: 'EP-01',
    nombre: 'Acceso y cuentas',
    modulo: 'Módulo 1. Autenticación',
    descripcion: 'Ingreso seguro con correo institucional, creación y verificación de cuentas, recuperación de contraseña y perfil.',
    valor: 'Cada persona entra solo a lo que su rol le permite y su cuenta está protegida.',
    problemas: ['Dificultad para conocer quién es responsable'],
  },
  {
    id: 'EP-02',
    nombre: 'Registro de solicitudes',
    modulo: 'Módulo 2. Registro de solicitudes',
    descripcion: 'Registro guiado de solicitudes y consultas con ubicación exacta, evidencias, código único y aviso de duplicados.',
    valor: 'Un solo canal de registro con código único que evita pérdidas y duplicados.',
    problemas: ['Pérdida o duplicación de solicitudes', 'Falta de seguimiento'],
  },
  {
    id: 'EP-03',
    nombre: 'Gestión y atención de solicitudes',
    modulo: 'Módulo 3. Gestión de solicitudes',
    descripcion: 'Flujo de los 6 estados: evaluación, asignación, atención, solución, confirmación y cierre.',
    valor: 'Cada paso tiene un responsable y queda registrado con fecha, hora y motivo.',
    problemas: ['Ausencia de trazabilidad', 'Dificultad para conocer quién es responsable', 'Poca información sobre tiempos de atención'],
  },
  {
    id: 'EP-04',
    nombre: 'Comunicación y avisos',
    modulo: 'Módulo 3. Gestión de solicitudes',
    descripcion: 'Comentarios públicos e internos, notificaciones en la aplicación y por correo, y avisos de vencimiento.',
    valor: 'Las personas se enteran de cada cambio sin tener que revisar la solicitud a cada rato.',
    problemas: ['Falta de seguimiento'],
  },
  {
    id: 'EP-05',
    nombre: 'Indicadores y supervisión',
    modulo: 'Módulo 4. Dashboard',
    descripcion: 'Dashboard con los 9 indicadores, seguimiento filtrado, carga del equipo e historial del técnico.',
    valor: 'Las decisiones se toman con datos sobre tiempos, vencimientos y calidad del servicio.',
    problemas: ['Dificultad para medir la calidad del servicio', 'Falta de indicadores para la toma de decisiones'],
  },
  {
    id: 'EP-06',
    nombre: 'Administración del sistema',
    modulo: 'Módulo 5. Administración',
    descripcion: 'Usuarios, roles, categorías, prioridades, estados, áreas responsables, ubicaciones, configuración y auditoría.',
    valor: 'La universidad adapta el sistema a su organización sin cambiar el código.',
    problemas: ['Dificultad para conocer quién es responsable', 'Ausencia de trazabilidad'],
  },
]

const H = (id, epica, rol, quiero, para, prioridad, puntos, entrega, vistas, endpoints, criterios, tareas, escenarios) => ({
  id, epica, rol, quiero, para, prioridad, puntos, entrega, vistas, endpoints, criterios, tareas, escenarios,
})

export const historias = [
  // ============================================================ EP-01
  H('HU-01', 'EP-01', 'usuario registrado', 'iniciar sesión con mi correo institucional', 'acceder a las funciones de mi rol', 'Must', 3, 'MVP',
    ['C-01', 'C-06'], ['POST /api/v1/auth/login', 'POST /api/v1/auth/logout', 'GET /api/v1/perfil'],
    [
      'El correo debe tener un formato válido y la contraseña es obligatoria; se valida en el formulario y en el servidor.',
      'Con credenciales correctas se abre la sesión y el usuario llega al inicio de su rol: Inicio (solicitante), Mi bandeja (técnico), Por evaluar (supervisor) o Usuarios (administrador).',
      'Ante credenciales incorrectas se muestra "Correo o contraseña incorrectos." sin revelar si el correo existe.',
      'Después de 3 intentos fallidos consecutivos la cuenta se bloquea 15 minutos.',
      'Desde el primer intento fallido, el formulario recuerda que tras 3 intentos fallidos la cuenta se bloquea 15 minutos, sin indicar cuántos intentos quedan (eso revelaría que el correo existe).',
      'Al bloquearse la cuenta, el dueño recibe un correo de advertencia con la fecha y hora y un enlace para cambiar su contraseña.',
      'Una cuenta sin verificar o inactiva no ingresa y recibe un mensaje que indica cómo proceder.',
      'La sesión dura 8 horas; al vencer, el sistema pide ingresar de nuevo y luego regresa a la página donde estaba.',
    ],
    [
      ['Frontend', 'Formulario de inicio de sesión con validación y botón mostrar u ocultar contraseña'],
      ['Frontend', 'Contexto de sesión, redirección por rol y manejo de sesión expirada'],
      ['Backend', 'Endpoint de inicio de sesión que emite el JWT en una cookie HttpOnly'],
      ['Backend', 'Bloqueo temporal por intentos fallidos y registro en auditoría'],
      ['Backend', 'Correo de advertencia al bloquearse la cuenta'],
      ['Frontend', 'Aviso de la regla de bloqueo tras un intento fallido'],
      ['Base de datos', 'Columnas de intentos fallidos, bloqueo y último acceso en la tabla usuario'],
    ],
    [
      { t: 'Inicio de sesión correcto', p: [['Dado', 'que la supervisora tiene una cuenta activa'], ['Cuando', 'ingresa su correo institucional y su contraseña correcta'], ['Entonces', 'el sistema abre su sesión'], ['Y', 'la lleva a la vista "Por evaluar"']] },
      { t: 'Credenciales incorrectas', p: [['Dado', 'que el usuario está en la pantalla de inicio de sesión'], ['Cuando', 'ingresa una contraseña incorrecta'], ['Entonces', 'el sistema muestra "Correo o contraseña incorrectos."'], ['Y', 'no abre la sesión']] },
      { t: 'Bloqueo tras tres intentos fallidos', p: [['Dado', 'que el usuario ya falló dos veces su contraseña'], ['Cuando', 'la ingresa mal por tercera vez'], ['Entonces', 'el sistema bloquea la cuenta por 15 minutos'], ['Y', 'muestra cuánto tiempo debe esperar o que puede recuperar su contraseña']] },
      { t: 'Correo de advertencia por bloqueo', p: [['Dado', 'que alguien falló tres veces la contraseña de la cuenta de un docente'], ['Cuando', 'el sistema bloquea la cuenta'], ['Entonces', 'el docente recibe un correo que avisa del bloqueo con la fecha y hora'], ['Y', 'el correo incluye un enlace para cambiar su contraseña si no fue él']] },
      { t: 'Aviso de la regla de bloqueo', p: [['Dado', 'que el usuario ingresó una contraseña incorrecta'], ['Cuando', 'el sistema muestra el error'], ['Entonces', 'también indica que tras 3 intentos fallidos la cuenta se bloquea 15 minutos'], ['Y', 'no indica cuántos intentos le quedan']] },
      { t: 'Cuenta sin verificar', p: [['Dado', 'que el estudiante creó su cuenta y no confirmó su correo'], ['Cuando', 'intenta iniciar sesión con datos correctos'], ['Entonces', 'el sistema le pide confirmar su correo'], ['Y', 'le ofrece reenviar el enlace']] },
    ]),

  H('HU-02', 'EP-01', 'estudiante, docente o personal administrativo', 'crear mi cuenta con mi correo institucional', 'registrar solicitudes sin depender de otra persona', 'Must', 3, 'MVP',
    ['C-02'], ['POST /api/v1/auth/registro'],
    [
      'El formulario pide tipo (estudiante, docente o personal administrativo), nombres, apellidos, facultad o dependencia, correo, contraseña y su confirmación.',
      'Solo se aceptan correos del dominio @unmsm.edu.pe.',
      'La contraseña tiene entre 8 y 72 caracteres y la confirmación debe coincidir.',
      'Si el correo ya existe se muestra "Este correo ya está registrado" con un enlace para iniciar sesión.',
      'La cuenta se crea con el rol Solicitante, y pendiente de verificación.',
      'El formulario se completa en dos pasos: datos personales y datos de acceso; cada paso se valida antes de continuar.',
      'El sistema envía un correo con el enlace de verificación.',
    ],
    [
      ['Frontend', 'Formulario de registro con validación al salir de cada campo y al enviar'],
      ['Backend', 'Endpoint de registro con validación de dominio, correo único y contraseña cifrada con BCrypt'],
      ['Backend', 'Envío del correo de verificación mediante el servicio de correo'],
      ['Base de datos', 'Tabla usuario con tipo de solicitante, dependencia y estado de la cuenta'],
    ],
    [
      { t: 'Registro correcto', p: [['Dado', 'que el estudiante no tiene cuenta'], ['Cuando', 'completa el formulario con su correo @unmsm.edu.pe y una contraseña válida'], ['Entonces', 'el sistema crea su cuenta como solicitante pendiente de verificación'], ['Y', 'le envía un correo para confirmarla']] },
      { t: 'Correo no institucional', p: [['Dado', 'que una persona está creando su cuenta'], ['Cuando', 'ingresa un correo de otro dominio'], ['Entonces', 'el sistema indica que use su correo institucional'], ['Y', 'no crea la cuenta']] },
      { t: 'Correo ya registrado', p: [['Dado', 'que ya existe una cuenta con el correo ingresado'], ['Cuando', 'la persona envía el formulario'], ['Entonces', 'el sistema indica que el correo ya está registrado'], ['Y', 'ofrece ir a iniciar sesión']] },
    ]),

  H('HU-03', 'EP-01', 'nuevo solicitante', 'confirmar mi correo institucional', 'activar mi cuenta y demostrar que el correo me pertenece', 'Must', 2, 'MVP',
    ['C-02'], ['POST /api/v1/auth/verificar-correo', 'POST /api/v1/auth/reenviar-verificacion'],
    [
      'El enlace de verificación es de un solo uso y vence a las 24 horas.',
      'Al abrir un enlace válido la cuenta pasa a activa y el usuario puede iniciar sesión.',
      'Un enlace vencido o ya usado muestra un mensaje claro y la opción de pedir otro.',
      'Al reenviar, la respuesta es la misma exista o no la cuenta, y los enlaces anteriores dejan de servir.',
    ],
    [
      ['Frontend', 'Página de confirmación que procesa el enlace y muestra el resultado'],
      ['Backend', 'Tokens de un solo uso con vencimiento; en la base de datos solo se guarda su hash'],
      ['Base de datos', 'Tabla token_usuario con tipo, hash, vencimiento y fecha de uso'],
    ],
    [
      { t: 'Confirmación correcta', p: [['Dado', 'que el estudiante recibió el correo de verificación'], ['Cuando', 'abre el enlace dentro de las 24 horas'], ['Entonces', 'su cuenta queda activa'], ['Y', 'puede iniciar sesión']] },
      { t: 'Enlace vencido', p: [['Dado', 'que el enlace de verificación tiene más de 24 horas'], ['Cuando', 'el estudiante lo abre'], ['Entonces', 'el sistema indica que el enlace no es válido o ya expiró'], ['Y', 'le permite solicitar uno nuevo']] },
    ]),

  H('HU-04', 'EP-01', 'usuario que olvidó su contraseña', 'recibir un enlace para crear una nueva', 'recuperar el acceso sin pedir ayuda', 'Should', 3, 'MVP',
    ['C-03'], ['POST /api/v1/auth/recuperar', 'POST /api/v1/auth/restablecer'],
    [
      'Al pedir el enlace, la respuesta es la misma exista o no el correo.',
      'El enlace es de un solo uso y vence a los 30 minutos.',
      'La nueva contraseña tiene al menos 8 caracteres y requiere confirmación.',
      'Al restablecer la contraseña se desbloquea la cuenta y se anulan los enlaces anteriores.',
      'Después de restablecerla, el usuario recibe un correo que confirma el cambio, con la fecha y hora.',
    ],
    [
      ['Frontend', 'Pantallas "Recuperar contraseña" y "Crear nueva contraseña"'],
      ['Backend', 'Emisión de token de recuperación y restablecimiento con auditoría'],
    ],
    [
      { t: 'Restablecer contraseña', p: [['Dado', 'que el docente pidió recuperar su contraseña'], ['Cuando', 'abre el enlace dentro de 30 minutos y crea una contraseña válida'], ['Entonces', 'el sistema guarda la nueva contraseña'], ['Y', 'le permite iniciar sesión con ella']] },
      { t: 'Correo no registrado', p: [['Dado', 'que una persona ingresa un correo que no está registrado'], ['Cuando', 'pide el enlace de recuperación'], ['Entonces', 'el sistema muestra el mismo mensaje que para un correo registrado'], ['Y', 'no envía ningún correo']] },
    ]),

  H('HU-05', 'EP-01', 'usuario', 'ver mis datos y actualizar mi teléfono o anexo', 'que el personal pueda contactarme cuando atienda mi solicitud', 'Should', 2, 'MVP',
    ['C-04'], ['GET /api/v1/perfil', 'PATCH /api/v1/perfil'],
    [
      'Se muestran el nombre, el rol, el tipo de solicitante, la facultad o dependencia y, para el personal, sus áreas.',
      'Los datos personales son de solo lectura, salvo el teléfono o anexo.',
      'El correo institucional no se cambia desde el perfil; para cambiarlo se recurre al administrador.',
      'El teléfono o anexo admite hasta 30 caracteres.',
    ],
    [
      ['Frontend', 'Página Mi perfil con datos de solo lectura y edición del teléfono'],
      ['Backend', 'Consulta del perfil y actualización del teléfono con validación'],
    ],
    [
      { t: 'Actualizar el teléfono', p: [['Dado', 'que la estudiante está en Mi perfil'], ['Cuando', 'ingresa su anexo y guarda'], ['Entonces', 'el sistema guarda el dato'], ['Y', 'muestra "Datos actualizados"']] },
      { t: 'Correo de solo lectura', p: [['Dado', 'que el docente está en Mi perfil'], ['Cuando', 'revisa su correo institucional'], ['Entonces', 'el campo no se puede editar']] },
    ]),

  H('HU-06', 'EP-01', 'usuario', 'cambiar mi contraseña', 'mantener segura mi cuenta', 'Must', 2, 'MVP',
    ['C-04'], ['PUT /api/v1/perfil/contrasena'],
    [
      'Se pide la contraseña actual, la nueva y su confirmación.',
      'Si la contraseña actual no es correcta, el error aparece junto a ese campo.',
      'La nueva contraseña debe ser distinta de la actual.',
      'Con una contraseña temporal, el sistema lleva al perfil y no permite usar otras pantallas hasta cambiarla.',
      'Al cambiar la contraseña, el usuario recibe un correo de aviso con la fecha y hora y un enlace para recuperarla si no fue él.',
    ],
    [
      ['Frontend', 'Formulario de cambio de contraseña y bloqueo de navegación con contraseña temporal'],
      ['Backend', 'Cambio de contraseña con verificación de la actual y auditoría'],
      ['Backend', 'Correo de aviso de cambio de contraseña'],
    ],
    [
      { t: 'Contraseña temporal obligatoria de cambiar', p: [['Dado', 'que el administrador creó la cuenta de un técnico con una contraseña temporal'], ['Cuando', 'el técnico inicia sesión e intenta abrir su bandeja'], ['Entonces', 'el sistema lo lleva a Mi perfil'], ['Y', 'le pide cambiar la contraseña antes de continuar']] },
      { t: 'Contraseña actual incorrecta', p: [['Dado', 'que el usuario está cambiando su contraseña'], ['Cuando', 'ingresa mal su contraseña actual'], ['Entonces', 'el sistema muestra "La contraseña actual no es correcta."'], ['Y', 'no cambia la contraseña']] },
      { t: 'Aviso de cambio de contraseña', p: [['Dado', 'que la estudiante cambió su contraseña desde Mi perfil'], ['Cuando', 'el sistema guarda la nueva contraseña'], ['Entonces', 'le envía un correo que confirma el cambio con la fecha y hora'], ['Y', 'el correo indica cómo recuperar la cuenta si no fue ella']] },
    ]),

  // ============================================================ EP-02
  H('HU-07', 'EP-02', 'estudiante', 'registrar una solicitud de mantenimiento', 'poder informar un problema existente en mi facultad', 'Must', 8, 'MVP',
    ['S-02', 'S-03'], ['POST /api/v1/solicitudes', 'GET /api/v1/categorias', 'GET /api/v1/ubicaciones'],
    [
      'El registro tiene 3 pasos (¿Qué necesitas?, Detalles, Revisar y enviar) con indicador de avance y botón Atrás.',
      'Las categorías se muestran en tarjetas con icono y ejemplos, agrupadas por área responsable.',
      'La ubicación se elige en cascada: sede, edificio o pabellón, piso y ambiente; el ambiente es obligatorio.',
      'La descripción es obligatoria, tiene entre 20 y 1000 caracteres y muestra un contador.',
      'Si se marca "Impide usar el ambiente o trabajar", la prioridad sugerida sube un nivel, como mínimo a Alta: una categoría de prioridad Alta pasa a Urgente (2 horas, se atiende dentro de la misma clase) y se asigna de inmediato a un técnico (HU-41).',
      'Al registrar, el sistema genera un código único con formato SOL-AAAA-NNNNNN, deja el estado "Registrada" y calcula la fecha límite.',
      'La confirmación muestra el código, el estado y qué sigue.',
      'El botón se deshabilita mientras se envía y, si el envío falla, los datos ingresados se conservan.',
      'El borrador se guarda en el navegador y no se pierde al recargar la página.',
    ],
    [
      ['Frontend', 'Asistente de 3 pasos con tarjetas de categoría y ubicación en cascada'],
      ['Frontend', 'Validación al escribir y al enviar, borrador en sessionStorage y página de confirmación'],
      ['Backend', 'Registro de la solicitud con prioridad sugerida y fecha límite'],
      ['Backend', 'Generación del código único con correlativo anual bloqueado'],
      ['Base de datos', 'Tablas solicitud, historial_estado y secuencia_codigo'],
    ],
    [
      { t: 'Registro correcto', p: [['Dado', 'que el estudiante está autenticado'], ['Cuando', 'registra una solicitud con todos los datos obligatorios'], ['Entonces', 'el sistema debe registrar la solicitud'], ['Y', 'generar un código único'], ['Y', 'mostrar el estado "Registrada"']] },
      { t: 'Datos incompletos', p: [['Dado', 'que el estudiante está registrando una solicitud'], ['Cuando', 'omite un campo obligatorio'], ['Entonces', 'el sistema debe mostrar un mensaje de validación'], ['Y', 'no debe registrar la solicitud']] },
      { t: 'Problema que impide usar el ambiente', p: [['Dado', 'que el estudiante registra una solicitud de una categoría con prioridad Media'], ['Cuando', 'marca "Impide usar el ambiente o trabajar"'], ['Entonces', 'la solicitud se registra con prioridad Alta'], ['Y', 'su fecha límite es de 24 horas desde el registro']] },
      { t: 'Problema urgente', p: [['Dado', 'que la docente registra una fuga de agua, categoría con prioridad Alta'], ['Cuando', 'marca "Impide usar el ambiente o trabajar"'], ['Entonces', 'la solicitud se registra con prioridad Urgente'], ['Y', 'su fecha límite es de 2 horas desde el registro']] },
    ]),

  H('HU-08', 'EP-02', 'estudiante', 'registrar una consulta administrativa', 'obtener una respuesta formal y con seguimiento', 'Should', 2, 'MVP',
    ['S-02'], ['POST /api/v1/solicitudes'],
    [
      'Las categorías de tipo Consulta se identifican con la etiqueta "Consulta".',
      'Una consulta sigue los mismos 6 estados que una solicitud de servicio.',
      'La respuesta se entrega como nota de solución y el solicitante la confirma.',
    ],
    [
      ['Base de datos', 'Atributo tipo (SERVICIO o CONSULTA) en la categoría'],
      ['Frontend', 'Etiqueta "Consulta" en las tarjetas de categoría y en el detalle'],
    ],
    [
      { t: 'Registrar una consulta', p: [['Dado', 'que el estudiante está autenticado'], ['Cuando', 'elige la categoría "Consulta administrativa" y describe su pregunta'], ['Entonces', 'el sistema registra la consulta con estado "Registrada"'], ['Y', 'la muestra identificada como Consulta']] },
    ]),

  H('HU-09', 'EP-02', 'solicitante', 'adjuntar fotos o un PDF a mi solicitud', 'mostrar el problema con claridad', 'Should', 3, 'MVP',
    ['S-02', 'S-05'], ['POST /api/v1/solicitudes/{codigo}/evidencias', 'GET /api/v1/evidencias/{id}'],
    [
      'Se aceptan archivos JPG, PNG o PDF de hasta 5 MB.',
      'El solicitante puede adjuntar hasta 3 evidencias por solicitud.',
      'Antes de enviar se ve una vista previa y se puede quitar cada archivo.',
      'El servidor valida el contenido real del archivo, no solo su extensión.',
      'Solo quien puede ver la solicitud puede abrir sus evidencias.',
      'El técnico y el supervisor también pueden adjuntar archivos, por ejemplo la foto del resultado.',
    ],
    [
      ['Frontend', 'Zona de carga con vista previa, validación de tipo y tamaño, y botón quitar'],
      ['Backend', 'Validación por firma del archivo, nombre aleatorio y descarga con control de acceso'],
      ['Backend', 'Interfaz de almacenamiento de archivos con implementación local'],
      ['Base de datos', 'Tabla evidencia'],
    ],
    [
      { t: 'Archivo no permitido', p: [['Dado', 'que el estudiante está adjuntando evidencias'], ['Cuando', 'selecciona un archivo que no es JPG, PNG ni PDF'], ['Entonces', 'el sistema indica que el tipo de archivo no está permitido'], ['Y', 'no lo adjunta']] },
      { t: 'Archivo demasiado grande', p: [['Dado', 'que el estudiante está adjuntando evidencias'], ['Cuando', 'selecciona una imagen de más de 5 MB'], ['Entonces', 'el sistema indica que supera el tamaño máximo'], ['Y', 'no la adjunta']] },
    ]),

  H('HU-10', 'EP-02', 'solicitante', 'saber si ya existe una solicitud abierta del mismo problema', 'seguirla en lugar de crear otra', 'Should', 3, 'MVP',
    ['S-02', 'S-04'], ['GET /api/v1/solicitudes/posibles-duplicados', 'POST /api/v1/solicitudes/{codigo}/seguidores', 'DELETE /api/v1/solicitudes/{codigo}/seguidores'],
    [
      'Al elegir la categoría y el ambiente, el sistema busca solicitudes de esa categoría en ese ambiente que aún no estén cerradas.',
      'El aviso muestra el código, el estado y la fecha de cada solicitud encontrada.',
      'El solicitante puede elegir "Seguir esa solicitud" o "Es otro problema, continuar".',
      'Si la solicitud encontrada es suya, se ofrece "Ver mi solicitud".',
      'Una solicitud seguida aparece en la pestaña "Que sigo" y su seguidor recibe las novedades públicas.',
      'El seguidor puede dejar de seguirla en cualquier momento.',
    ],
    [
      ['Frontend', 'Aviso de posible duplicado en el paso Detalles y pestaña "Que sigo"'],
      ['Backend', 'Búsqueda de duplicados por ambiente y categoría; registro de seguidores'],
      ['Base de datos', 'Tabla seguidor e índice por ambiente, categoría y estado'],
    ],
    [
      { t: 'Seguir una solicitud existente', p: [['Dado', 'que existe una solicitud abierta de "Proyector y multimedia" en el Aula 204'], ['Cuando', 'otro estudiante elige esa categoría y ese ambiente'], ['Entonces', 'el sistema le muestra la solicitud existente'], ['Y', 'al elegir "Seguir esa solicitud" la ve en su pestaña "Que sigo"']] },
      { t: 'Es otro problema', p: [['Dado', 'que el sistema muestra un posible duplicado'], ['Cuando', 'el estudiante elige "Es otro problema, continuar"'], ['Entonces', 'puede registrar su propia solicitud']] },
    ]),

  H('HU-11', 'EP-02', 'solicitante', 'ver la lista de mis solicitudes con su estado', 'saber en qué va cada una', 'Must', 3, 'MVP',
    ['S-01', 'S-04'], ['GET /api/v1/solicitudes', 'GET /api/v1/solicitudes/resumen'],
    [
      'El inicio muestra los contadores Abiertas, Esperan tu confirmación y Cerradas este mes, y la actividad reciente.',
      'La lista tiene las pestañas Abiertas, Por confirmar, Cerradas, Todas y Que sigo.',
      'Se puede filtrar por categoría y buscar por código o por texto de la descripción.',
      'Se muestran 10 solicitudes por página; en celular la tabla se convierte en tarjetas.',
      'El solicitante solo ve sus solicitudes y las que sigue.',
      'Cuando no hay resultados se muestra un mensaje con la acción sugerida.',
    ],
    [
      ['Frontend', 'Inicio del solicitante con banner, contadores y tarjetas recientes'],
      ['Frontend', 'Lista con pestañas, filtros en la URL, búsqueda con espera y paginación'],
      ['Backend', 'Consulta paginada con filtros y alcance por rol'],
    ],
    [
      { t: 'Ver solicitudes abiertas', p: [['Dado', 'que la estudiante tiene solicitudes abiertas y cerradas'], ['Cuando', 'abre "Mis solicitudes"'], ['Entonces', 've primero sus solicitudes abiertas con su estado y responsable']] },
      { t: 'Búsqueda sin resultados', p: [['Dado', 'que la estudiante está en "Mis solicitudes"'], ['Cuando', 'busca un texto que no coincide con ninguna solicitud'], ['Entonces', 'el sistema muestra "Ninguna solicitud coincide"'], ['Y', 'ofrece limpiar los filtros']] },
    ]),

  H('HU-12', 'EP-02', 'solicitante', 'ver el detalle de mi solicitud y su línea de tiempo', 'saber quién la tiene y cuánto falta', 'Must', 5, 'MVP',
    ['S-05'], ['GET /api/v1/solicitudes/{codigo}'],
    [
      'La cabecera muestra código, estado, categoría, prioridad, responsable, fecha de registro y fecha límite.',
      'La línea de tiempo muestra cada estado con fecha, hora, quién lo hizo y el motivo, y en gris los pasos que faltan.',
      'Se muestran la descripción, la ubicación completa y las evidencias.',
      'Si alguien intenta abrir una solicitud ajena, el sistema responde que no la encontró.',
      'El solicitante no ve los comentarios internos del personal.',
    ],
    [
      ['Frontend', 'Vista de detalle con ficha, evidencias y línea de tiempo vertical por colores de estado'],
      ['Backend', 'Detalle con historial, comentarios filtrados por rol y permisos de la persona'],
    ],
    [
      { t: 'Consultar el avance', p: [['Dado', 'que la solicitud del estudiante está "En atención"'], ['Cuando', 'abre el detalle'], ['Entonces', 've en la línea de tiempo los estados ya ocurridos con fecha y responsable'], ['Y', 've como pendientes los estados "Resuelta" y "Cerrada"']] },
      { t: 'Solicitud de otra persona', p: [['Dado', 'que un docente conoce el código de una solicitud de otra persona'], ['Cuando', 'intenta abrirla'], ['Entonces', 'el sistema indica que no encontró la solicitud']] },
    ]),

  H('HU-42', 'EP-02', 'docente o estudiante con un problema en clase', 'contar el problema con mis palabras y que el sistema complete la solicitud por mí', 'reportarlo en segundos sin buscar la categoría ni el ambiente', 'Could', 5, 'RC',
    ['S-02'], ['POST /api/v1/asistente/clasificar'],
    [
      'El primer paso de "Registrar solicitud" ofrece un campo "Cuéntanos qué pasa" de 20 a 500 caracteres y el botón "Completar por mí".',
      'El sistema propone la categoría, el ambiente (si lo reconoce en el texto), la descripción y si impide usar el ambiente; el ambiente que no reconoce se deja para elegir.',
      'La propuesta solo llena el formulario: el usuario la revisa, la corrige y la envía; nada se registra sin su confirmación.',
      'La categoría y el ambiente propuestos se validan en el servidor contra los catálogos activos; un valor que no existe se descarta.',
      'Con el servicio de inteligencia artificial no disponible, el sistema propone con reglas de palabras clave y lo indica.',
      'Si no puede proponer una categoría, lo dice y el usuario elige como siempre.',
      'Comparte el límite de 20 mensajes por minuto del asistente y la clave del proveedor de IA vive solo en el servidor.',
    ],
    [
      ['Frontend', 'Campo "Cuéntanos qué pasa", botón "Completar por mí" y llenado del formulario con la propuesta'],
      ['Backend', 'Clasificación con Gemini (respuesta JSON) validada contra los catálogos y motor de palabras clave de respaldo'],
      ['Seguridad', 'Solo el rol solicitante, límite de mensajes y valores propuestos validados en el servidor'],
    ],
    [
      { t: 'Completar la solicitud desde un texto libre', p: [['Dado', 'que el docente está en el primer paso de "Registrar solicitud"'], ['Cuando', 'escribe "el proyector del aula 205 del pabellón nuevo no prende y estoy en clase" y pulsa "Completar por mí"'], ['Entonces', 'el formulario queda con la categoría "Proyector y multimedia" y el ambiente "Aula 205 NP"'], ['Y', '"Impide usar el ambiente o trabajar" queda marcado'], ['Y', 'el docente revisa los datos antes de registrar']] },
      { t: 'Propuesta sin servicio de IA', p: [['Dado', 'que el servicio de inteligencia artificial no está disponible'], ['Cuando', 'el estudiante escribe "no hay internet en el laboratorio 3" y pulsa "Completar por mí"'], ['Entonces', 'el sistema propone la categoría "Red e Internet" con reglas de palabras clave'], ['Y', 'indica que la propuesta se hizo sin inteligencia artificial']] },
      { t: 'Texto sin una categoría reconocible', p: [['Dado', 'que el estudiante escribe un texto que no describe ningún servicio'], ['Cuando', 'pulsa "Completar por mí"'], ['Entonces', 'el sistema indica que no pudo identificar el tipo de ayuda'], ['Y', 'el estudiante elige la categoría en las tarjetas']] },
    ]),

  // ============================================================ EP-03
  H('HU-13', 'EP-03', 'supervisor', 'ver las solicitudes por evaluar de mis áreas', 'atenderlas en orden de llegada', 'Must', 3, 'MVP',
    ['U-02'], ['GET /api/v1/solicitudes', 'POST /api/v1/solicitudes/{codigo}/transiciones'],
    [
      'La lista muestra las solicitudes Registradas y En evaluación de sus áreas, de la más antigua a la más nueva.',
      'El menú muestra un contador de solicitudes Registradas.',
      'Al abrir "Evaluar", una solicitud Registrada pasa a En evaluación.',
      'Solo el supervisor del área puede evaluarla.',
    ],
    [
      ['Frontend', 'Vista "Por evaluar" con antigüedad y contador en el menú'],
      ['Backend', 'Transición EVALUAR con verificación de área'],
    ],
    [
      { t: 'Iniciar la evaluación', p: [['Dado', 'que hay una solicitud "Registrada" en el área de la supervisora'], ['Cuando', 'la supervisora la abre para evaluar'], ['Entonces', 'la solicitud pasa a "En evaluación"'], ['Y', 'el solicitante recibe un aviso']] },
      { t: 'Solicitud de otra área', p: [['Dado', 'que una solicitud pertenece a un área que el supervisor no supervisa'], ['Cuando', 'intenta evaluarla'], ['Entonces', 'el sistema no se la muestra ni le permite cambiarla']] },
    ]),

  H('HU-14', 'EP-03', 'supervisor', 'confirmar la prioridad y asignar un técnico de mi área', 'que la solicitud se atienda a tiempo', 'Must', 5, 'MVP',
    ['U-03'], ['POST /api/v1/solicitudes/{codigo}/transiciones', 'GET /api/v1/gestion/tecnicos'],
    [
      'La categoría se puede corregir, solo por otra de sus áreas.',
      'La prioridad viene prellenada con la sugerida; al cambiarla se recalcula la fecha límite.',
      'Se listan solo los técnicos activos del área, con sus solicitudes pendientes y vencidas, y el de menor carga aparece como "Sugerido".',
      'Las indicaciones para el técnico son opcionales.',
      'Asignar requiere prioridad y técnico; la solicitud pasa a Asignada.',
      'El técnico y el solicitante reciben un aviso.',
      'Si hay solicitudes abiertas de la misma categoría en el mismo ambiente, se muestra como posible duplicado.',
    ],
    [
      ['Frontend', 'Vista "Evaluar y asignar" con técnicos y su carga'],
      ['Backend', 'Transición ASIGNAR con validación de técnico del área y recálculo de fecha límite'],
      ['Backend', 'Consulta de carga por técnico y técnico sugerido'],
    ],
    [
      { t: 'Asignar al técnico sugerido', p: [['Dado', 'que una solicitud está "En evaluación"'], ['Y', 'el área tiene dos técnicos con distinta carga'], ['Cuando', 'el supervisor confirma la prioridad y asigna al técnico sugerido'], ['Entonces', 'la solicitud pasa a "Asignada"'], ['Y', 'el técnico recibe un aviso con la fecha límite']] },
      { t: 'Asignar sin técnico', p: [['Dado', 'que el supervisor está evaluando una solicitud'], ['Cuando', 'intenta asignarla sin elegir técnico'], ['Entonces', 'el sistema indica "Elige el técnico que atenderá la solicitud."'], ['Y', 'la solicitud sigue "En evaluación"']] },
    ]),

  H('HU-15', 'EP-03', 'supervisor', 'cerrar una solicitud duplicada o improcedente con su motivo', 'mantener limpia la bandeja sin perder trazabilidad', 'Should', 3, 'MVP',
    ['U-03'], ['POST /api/v1/solicitudes/{codigo}/transiciones'],
    [
      'Solo se puede cerrar desde En evaluación y se pide confirmación.',
      'Para cerrar como duplicada se exige el código de otra solicitud abierta; ambas quedan vinculadas y el solicitante pasa a seguir la original.',
      'Para cerrar como improcedente se exige un motivo de al menos 10 caracteres, que ve el solicitante.',
    ],
    [
      ['Frontend', 'Diálogos de cierre como duplicada o improcedente'],
      ['Backend', 'Transición CERRAR con vínculo a la original y seguimiento automático'],
    ],
    [
      { t: 'Cerrar como duplicada', p: [['Dado', 'que dos estudiantes registraron el mismo problema'], ['Cuando', 'la supervisora cierra la segunda solicitud como duplicada de la primera'], ['Entonces', 'la segunda queda "Cerrada" con motivo duplicada'], ['Y', 'su solicitante pasa a seguir la solicitud original']] },
      { t: 'Improcedente sin motivo', p: [['Dado', 'que el supervisor quiere cerrar una solicitud como improcedente'], ['Cuando', 'no escribe el motivo'], ['Entonces', 'el sistema pide explicar por qué no procede'], ['Y', 'no cierra la solicitud']] },
    ]),

  H('HU-16', 'EP-03', 'técnico', 'ver mis solicitudes ordenadas por fecha límite', 'saber qué atender primero', 'Must', 3, 'MVP',
    ['T-01'], ['GET /api/v1/solicitudes'],
    [
      'Se muestran los contadores Por iniciar, En atención, Vencen hoy y Vencidas.',
      'Las solicitudes se agrupan en Vencidas y por vencer, Por iniciar y En atención.',
      'Cada fila muestra código, categoría, ubicación, prioridad y el tiempo restante en palabras.',
      'Se puede filtrar por prioridad e iniciar la atención desde la misma fila.',
      'El técnico solo ve las solicitudes asignadas a él.',
    ],
    [
      ['Frontend', 'Bandeja agrupada con contadores, filtro por prioridad y acción rápida'],
      ['Backend', 'Listado ordenado por fecha límite con alcance del técnico'],
    ],
    [
      { t: 'Lo más urgente primero', p: [['Dado', 'que el técnico tiene una solicitud vencida y otra que vence mañana'], ['Cuando', 'abre su bandeja'], ['Entonces', 've primero la solicitud vencida, marcada con la palabra "Vencida"']] },
    ]),

  H('HU-17', 'EP-03', 'técnico', 'marcar que empecé a atender una solicitud', 'que el solicitante sepa que ya se está trabajando', 'Must', 1, 'MVP',
    ['T-01', 'T-02'], ['POST /api/v1/solicitudes/{codigo}/transiciones'],
    [
      'Solo el técnico asignado puede iniciar la atención y solo desde Asignada.',
      'La solicitud pasa a En atención y el solicitante recibe un aviso.',
    ],
    [
      ['Frontend', 'Botón "Iniciar atención" en la bandeja y en el detalle'],
      ['Backend', 'Transición INICIAR con verificación del técnico asignado'],
    ],
    [
      { t: 'Iniciar la atención', p: [['Dado', 'que una solicitud está "Asignada" al técnico'], ['Cuando', 'el técnico elige "Iniciar atención"'], ['Entonces', 'la solicitud pasa a "En atención"']] },
      { t: 'Otro técnico intenta iniciarla', p: [['Dado', 'que una solicitud está asignada a otro técnico'], ['Cuando', 'un técnico distinto intenta iniciar su atención'], ['Entonces', 'el sistema no se lo permite']] },
    ]),

  H('HU-18', 'EP-03', 'técnico', 'devolver una solicitud que no corresponde a mi área', 'que el supervisor la reasigne', 'Should', 2, 'MVP',
    ['T-02'], ['POST /api/v1/solicitudes/{codigo}/transiciones'],
    [
      'Solo se devuelve desde Asignada y con un motivo de al menos 10 caracteres.',
      'La solicitud vuelve a En evaluación y deja de estar a cargo del técnico.',
      'Los supervisores del área reciben un aviso con el motivo.',
    ],
    [
      ['Frontend', 'Diálogo "Devolver al supervisor" con motivo obligatorio'],
      ['Backend', 'Transición DEVOLVER que libera al técnico'],
    ],
    [
      { t: 'Devolver con motivo', p: [['Dado', 'que una solicitud está "Asignada" al técnico'], ['Cuando', 'la devuelve indicando que no corresponde a su área'], ['Entonces', 'la solicitud vuelve a "En evaluación" sin técnico'], ['Y', 'el supervisor recibe el motivo']] },
    ]),

  H('HU-19', 'EP-03', 'técnico', 'registrar la solución aplicada', 'que el solicitante pueda confirmarla', 'Must', 2, 'MVP',
    ['T-02'], ['POST /api/v1/solicitudes/{codigo}/transiciones'],
    [
      'La nota de solución es obligatoria y tiene al menos 20 caracteres.',
      'La solicitud pasa a Resuelta y se guarda la fecha de solución.',
      'El técnico puede adjuntar una foto del resultado.',
      'El solicitante recibe un aviso en la aplicación y por correo.',
    ],
    [
      ['Frontend', 'Diálogo "Registrar solución"'],
      ['Backend', 'Transición RESOLVER con fecha de solución'],
    ],
    [
      { t: 'Registrar la solución', p: [['Dado', 'que una solicitud está "En atención"'], ['Cuando', 'el técnico registra una nota de solución de al menos 20 caracteres'], ['Entonces', 'la solicitud pasa a "Resuelta"'], ['Y', 'el solicitante recibe un aviso para confirmarla']] },
      { t: 'Nota de solución muy corta', p: [['Dado', 'que una solicitud está "En atención"'], ['Cuando', 'el técnico escribe una nota de menos de 20 caracteres'], ['Entonces', 'el sistema pide describir la solución aplicada'], ['Y', 'la solicitud sigue "En atención"']] },
    ]),

  H('HU-20', 'EP-03', 'solicitante', 'confirmar que mi problema se resolvió y calificar la atención', 'cerrar la solicitud y ayudar a mejorar el servicio', 'Must', 3, 'MVP',
    ['S-05'], ['POST /api/v1/solicitudes/{codigo}/transiciones'],
    [
      'Una solicitud Resuelta muestra el bloque "¿Se solucionó tu problema?" con la nota del técnico.',
      'Al confirmar, la solicitud pasa a Cerrada con motivo "Solución confirmada".',
      'La calificación de 1 a 5 es opcional; con 2 o menos es obligatorio un comentario.',
      'Solo quien registró la solicitud puede confirmarla; quien solo la sigue no puede.',
    ],
    [
      ['Frontend', 'Bloque de confirmación y diálogo de calificación con estrellas'],
      ['Backend', 'Transición CONFIRMAR con calificación'],
    ],
    [
      { t: 'Confirmar y calificar', p: [['Dado', 'que la solicitud de la estudiante está "Resuelta"'], ['Cuando', 'confirma que está solucionado y califica con 5'], ['Entonces', 'la solicitud pasa a "Cerrada"'], ['Y', 'la calificación queda registrada']] },
      { t: 'Calificación baja sin comentario', p: [['Dado', 'que la estudiante está confirmando la solución'], ['Cuando', 'califica con 2 y no escribe comentario'], ['Entonces', 'el sistema pide contar qué se puede mejorar'], ['Y', 'no cierra la solicitud']] },
    ]),

  H('HU-21', 'EP-03', 'solicitante', 'indicar que el problema sigue', 'que el técnico lo vuelva a revisar', 'Must', 2, 'MVP',
    ['S-05', 'T-02'], ['POST /api/v1/solicitudes/{codigo}/transiciones'],
    [
      'Rechazar la solución exige un motivo de al menos 10 caracteres.',
      'La solicitud vuelve a En atención y se cuenta como reapertura.',
      'El técnico ve el aviso "Reabierta por el solicitante" con el motivo.',
      'El técnico y los supervisores del área reciben un aviso.',
    ],
    [
      ['Frontend', 'Diálogo "El problema continúa" y aviso de reapertura al técnico'],
      ['Backend', 'Transición RECHAZAR con contador de reaperturas'],
    ],
    [
      { t: 'Reabrir la solicitud', p: [['Dado', 'que la solicitud del docente está "Resuelta"'], ['Cuando', 'indica que el problema sigue y explica qué falla'], ['Entonces', 'la solicitud vuelve a "En atención"'], ['Y', 'el técnico ve el motivo de la reapertura']] },
    ]),

  H('HU-22', 'EP-03', 'supervisor', 'reasignar el técnico o cambiar la prioridad de una solicitud en curso', 'equilibrar la carga y atender lo urgente', 'Should', 3, 'RC',
    ['U-05'], ['PATCH /api/v1/solicitudes/{codigo}/tecnico', 'PATCH /api/v1/solicitudes/{codigo}/prioridad'],
    [
      'Ambos cambios exigen un motivo de al menos 5 caracteres.',
      'Solo se reasigna una solicitud Asignada o En atención, a un técnico activo del área.',
      'Al cambiar la prioridad, la fecha límite se recalcula desde la fecha de registro.',
      'El cambio queda en el historial sin cambiar el estado.',
      'Reciben aviso el técnico anterior, el nuevo y el solicitante.',
    ],
    [
      ['Frontend', 'Diálogos "Reasignar técnico" y "Cambiar prioridad" en el detalle'],
      ['Backend', 'Servicio de gestión con historial y eventos de reasignación'],
    ],
    [
      { t: 'Reasignar por sobrecarga', p: [['Dado', 'que una solicitud está "Asignada" a un técnico con varias vencidas'], ['Cuando', 'la supervisora la reasigna a otro técnico del área con un motivo'], ['Entonces', 'el nuevo técnico queda a cargo'], ['Y', 'el cambio aparece en la línea de tiempo']] },
    ]),

  H('HU-23', 'EP-03', 'supervisor', 'que las solicitudes resueltas sin respuesta se cierren solas', 'no acumular pendientes que el solicitante no confirma', 'Should', 2, 'RC',
    ['S-05'], ['Tarea programada del servidor'],
    [
      'Una solicitud Resuelta sin respuesta durante 3 días hábiles (lunes a viernes) se cierra automáticamente.',
      'El número de días se configura en Administración.',
      'El historial registra el cierre como acción del sistema y el solicitante recibe un aviso.',
      'Desde que la solicitud se resuelve, el solicitante ve el aviso del cierre automático.',
    ],
    [
      ['Backend', 'Tarea programada de cierre automático con cálculo de días hábiles'],
    ],
    [
      { t: 'Cierre automático', p: [['Dado', 'que una solicitud está "Resuelta" desde hace más de 3 días hábiles'], ['Cuando', 'se ejecuta la revisión automática'], ['Entonces', 'la solicitud pasa a "Cerrada" con motivo cierre automático'], ['Y', 'el solicitante recibe un aviso']] },
    ]),

  H('HU-41', 'EP-03', 'docente o estudiante con una clase detenida', 'que una falla urgente pase directo a un técnico', 'que la atiendan en minutos y no después de que un supervisor la revise', 'Should', 5, 'RC',
    ['S-03', 'S-04', 'T-01'], ['POST /api/v1/solicitudes'],
    [
      'Una solicitud registrada con prioridad Urgente se asigna en el mismo momento al técnico activo del área con menos solicitudes en curso (en empate, el que tiene menos vencidas).',
      'La asignación la hace una regla fija del sistema, no la inteligencia artificial, y queda en el historial como "Asignación automática por urgencia" hecha por el sistema.',
      'El técnico recibe el aviso en la aplicación y por correo; el solicitante ve "Asignada" y el nombre del técnico en la confirmación.',
      'Los supervisores del área reciben un aviso de la solicitud urgente y pueden reasignarla o cambiar su prioridad con su motivo (HU-22).',
      'Si el área no tiene técnicos activos, la solicitud queda "Registrada" y los supervisores reciben el aviso marcado como urgente.',
    ],
    [
      ['Backend', 'Regla de asignación automática al registrar con prioridad Urgente, reutilizando el cálculo de carga del técnico sugerido'],
      ['Backend', 'Historial con acción ASIGNAR_AUTOMATICO del sistema y avisos al técnico, al solicitante y a los supervisores'],
      ['Frontend', 'Confirmación y línea de tiempo con la asignación automática'],
    ],
    [
      { t: 'Asignación inmediata de una falla urgente', p: [['Dado', 'que el área Soporte Informático tiene dos técnicos activos con distinta carga'], ['Cuando', 'una docente registra una solicitud de proyector que impide dictar la clase'], ['Entonces', 'la solicitud queda "Asignada" al técnico con menos carga'], ['Y', 'el historial muestra "Asignación automática por urgencia" hecha por el sistema'], ['Y', 'el técnico recibe un aviso con la fecha límite de 2 horas']] },
      { t: 'Urgencia sin técnicos disponibles', p: [['Dado', 'que el área responsable no tiene técnicos activos'], ['Cuando', 'se registra una solicitud urgente de esa área'], ['Entonces', 'la solicitud queda "Registrada"'], ['Y', 'los supervisores del área reciben un aviso de solicitud urgente']] },
      { t: 'Una solicitud no urgente sigue el flujo normal', p: [['Dado', 'que un estudiante registra una solicitud de prioridad Alta'], ['Cuando', 'el sistema la guarda'], ['Entonces', 'la solicitud queda "Registrada" sin técnico'], ['Y', 'espera la evaluación del supervisor']] },
    ]),

  // ============================================================ EP-04
  H('HU-24', 'EP-04', 'participante de una solicitud', 'dejar comentarios en la solicitud', 'coordinar sin salir del sistema', 'Should', 3, 'MVP',
    ['S-05', 'T-02', 'U-05'], ['POST /api/v1/solicitudes/{codigo}/comentarios'],
    [
      'Pueden comentar el solicitante, el técnico asignado y el supervisor del área.',
      'Cada comentario muestra autor, rol y fecha.',
      'El técnico y el supervisor pueden marcar un comentario como interno; el solicitante no lo ve.',
      'No se puede comentar una solicitud cerrada.',
      'El comentario tiene hasta 1000 caracteres y se muestra como texto, sin interpretar HTML.',
    ],
    [
      ['Frontend', 'Conversación con burbujas, marca "Interno" y formulario'],
      ['Backend', 'Comentarios públicos e internos con control de participantes'],
      ['Base de datos', 'Tabla comentario'],
    ],
    [
      { t: 'Comentario interno', p: [['Dado', 'que el técnico deja un comentario interno en una solicitud'], ['Cuando', 'el solicitante abre esa solicitud'], ['Entonces', 'no ve el comentario interno']] },
    ]),

  H('HU-25', 'EP-04', 'usuario', 'recibir avisos cuando cambia una solicitud en la que participo', 'no tener que revisarla a cada rato', 'Must', 3, 'MVP',
    ['C-05'], ['GET /api/v1/notificaciones', 'PATCH /api/v1/notificaciones/{id}/leida', 'POST /api/v1/notificaciones/leer-todas'],
    [
      'La campana muestra el número de notificaciones sin leer.',
      'El panel muestra primero las no leídas; cada una lleva al detalle de su solicitud.',
      'Se puede marcar todas como leídas.',
      'Por correo se envían solo los eventos clave: registro, asignación, solución, reapertura, cierre y las alertas de vencimiento.',
      'Quien realiza una acción no recibe aviso de su propia acción, salvo la constancia de registro.',
    ],
    [
      ['Frontend', 'Campana con contador y panel de notificaciones'],
      ['Backend', 'Escucha de eventos de solicitudes y entrega por canales (aplicación y correo)'],
      ['Base de datos', 'Tabla notificacion'],
    ],
    [
      { t: 'Aviso de asignación', p: [['Dado', 'que la solicitud de la estudiante está "En evaluación"'], ['Cuando', 'el supervisor la asigna a un técnico'], ['Entonces', 'la estudiante recibe un aviso con el nombre del responsable'], ['Y', 'el técnico recibe un aviso con la fecha límite']] },
    ]),

  H('HU-26', 'EP-04', 'técnico', 'recibir un aviso cuando una solicitud esté por vencer o venza', 'atenderla a tiempo', 'Should', 2, 'RC',
    ['C-05', 'T-01'], ['Tarea programada del servidor'],
    [
      'Se avisa una sola vez cuando a la solicitud le queda menos del 20 % de su plazo (valor configurable).',
      'Al vencer, se avisa al técnico y a los supervisores del área.',
      'Las alertas "por vencer" y "vencida" llegan por la aplicación y por correo.',
      'En las listas, "Vencida" y "Por vencer" siempre aparecen escritos, no solo con color.',
    ],
    [
      ['Backend', 'Tarea programada de avisos con marcas para no repetir el aviso'],
      ['Frontend', 'Insignias "Vencida" y "Por vencer" con icono y texto'],
    ],
    [
      { t: 'Aviso de vencimiento', p: [['Dado', 'que una solicitud "En atención" superó su fecha límite'], ['Cuando', 'se ejecuta la revisión automática'], ['Entonces', 'el técnico y los supervisores reciben un aviso de solicitud vencida'], ['Y', 'el aviso llega también a su correo institucional']] },
    ]),

  H('HU-40', 'EP-04', 'usuario', 'preguntarle a un asistente por mis solicitudes y por cómo usar el sistema', 'resolver dudas rápidas sin buscar en los menús', 'Could', 5, 'RC',
    ['C-07'], ['POST /api/v1/asistente/mensajes'],
    [
      'El asistente se abre desde un botón flotante disponible en todas las vistas internas.',
      'Responde en español sobre el estado de las solicitudes del usuario, cómo registrar una solicitud, los estados, los plazos por prioridad y el cierre automático.',
      'Solo usa la información que el usuario puede ver según su rol; nunca muestra solicitudes ajenas.',
      'Es de solo lectura: orienta y enlaza a la vista correspondiente, pero no cambia datos.',
      'Las respuestas incluyen enlaces a las solicitudes o vistas mencionadas.',
      'Si el servicio de inteligencia artificial no está disponible, responde un modo guiado con las preguntas frecuentes.',
      'El mensaje admite hasta 500 caracteres y hay un límite de 20 mensajes por minuto por usuario.',
      'La clave del proveedor de IA vive solo en el servidor y la conversación no se guarda.',
    ],
    [
      ['Frontend', 'Botón flotante y panel de conversación con sugerencias, enlaces y estado de carga'],
      ['Backend', 'Módulo asistente: contexto con los datos visibles para el usuario, motor de IA (Gemini) y motor guiado de respaldo'],
      ['Seguridad', 'Límite de mensajes por usuario, contexto acotado al rol y clave en variable de entorno'],
    ],
    [
      { t: 'Consultar el estado de mis solicitudes', p: [['Dado', 'que la estudiante tiene solicitudes abiertas'], ['Cuando', 'le pregunta al asistente "¿cómo van mis solicitudes?"'], ['Entonces', 'el asistente responde con el estado de sus solicitudes abiertas'], ['Y', 'incluye un enlace al detalle de cada una']] },
      { t: 'No revela solicitudes ajenas', p: [['Dado', 'que existe una solicitud registrada por otra persona'], ['Cuando', 'la estudiante le pregunta al asistente por el código de esa solicitud'], ['Entonces', 'el asistente indica que no encuentra esa solicitud entre las suyas']] },
      { t: 'Modo guiado sin servicio de IA', p: [['Dado', 'que el servicio de inteligencia artificial no está disponible'], ['Cuando', 'el usuario pregunta cómo registrar una solicitud'], ['Entonces', 'el asistente responde con los pasos del registro'], ['Y', 'ofrece un enlace a "Registrar solicitud"']] },
      { t: 'Mensaje demasiado largo', p: [['Dado', 'que el usuario escribe un mensaje de más de 500 caracteres'], ['Cuando', 'lo envía'], ['Entonces', 'el sistema indica que el mensaje debe tener como máximo 500 caracteres']] },
    ]),

  // ============================================================ EP-05
  H('HU-27', 'EP-05', 'supervisor', 'ver los indicadores de atención de mis áreas', 'tomar decisiones con datos', 'Must', 5, 'MVP',
    ['U-01'], ['GET /api/v1/indicadores'],
    [
      'Los filtros de periodo (hoy, 7, 30 o 90 días), área y tipo de solicitante se aplican a todos los indicadores.',
      'Se muestran los 9 indicadores del enunciado: registradas, pendientes, atendidas, por categoría, por prioridad, tiempo promedio de atención, porcentaje de resueltas, vencidas y por responsable.',
      'Cada indicador numérico lleva a la lista filtrada que lo explica.',
      'Como indicadores adicionales se muestran la calificación promedio y las reaperturas.',
      'El administrador ve el dashboard de todas las áreas en modo de solo lectura.',
    ],
    [
      ['Frontend', 'Dashboard con tarjetas, barras por categoría y prioridad, línea semanal y tabla por responsable'],
      ['Backend', 'Cálculo de indicadores según las fórmulas de la especificación'],
    ],
    [
      { t: 'Indicadores del mes', p: [['Dado', 'que el área tiene solicitudes registradas en los últimos 30 días'], ['Cuando', 'la supervisora abre el dashboard con el periodo "30 días"'], ['Entonces', 've los 9 indicadores calculados para sus áreas']] },
      { t: 'Del indicador a las solicitudes', p: [['Dado', 'que el dashboard muestra 12 solicitudes vencidas'], ['Cuando', 'la supervisora hace clic en el indicador'], ['Entonces', 've la lista de esas 12 solicitudes vencidas']] },
    ]),

  H('HU-28', 'EP-05', 'supervisor', 'filtrar todas las solicitudes de mis áreas y exportarlas', 'vigilar su avance', 'Should', 3, 'RC',
    ['U-04'], ['GET /api/v1/solicitudes'],
    [
      'Una franja muestra el número de solicitudes en cada uno de los 6 estados y filtra al hacer clic.',
      'Los filtros de búsqueda, prioridad, categoría, área y "solo vencidas" se pueden combinar.',
      'Los filtros quedan en la dirección de la página, para volver a ellos o compartirlos.',
      'Las solicitudes se ordenan por fecha límite.',
      'La vista filtrada se exporta a CSV.',
    ],
    [
      ['Frontend', 'Vista Seguimiento con franja de estados, filtros en la URL y exportación CSV'],
    ],
    [
      { t: 'Filtrar vencidas de alta prioridad', p: [['Dado', 'que la supervisora está en Seguimiento'], ['Cuando', 'filtra por prioridad Alta y marca "Solo vencidas"'], ['Entonces', 've solo las solicitudes de prioridad Alta cuya fecha límite ya pasó']] },
    ]),

  H('HU-29', 'EP-05', 'supervisor', 'ver la carga de cada técnico de mis áreas', 'decidir a quién asignar', 'Could', 2, 'RC',
    ['U-06'], ['GET /api/v1/gestion/tecnicos'],
    [
      'Para cada técnico se muestran sus solicitudes en curso y vencidas.',
      'Desde cada técnico se abre la lista de sus solicitudes.',
    ],
    [['Frontend', 'Vista Equipo agrupada por área']],
    [
      { t: 'Ver la carga del equipo', p: [['Dado', 'que el área tiene dos técnicos'], ['Cuando', 'el supervisor abre Equipo'], ['Entonces', 've cuántas solicitudes en curso y vencidas tiene cada uno']] },
    ]),

  H('HU-30', 'EP-05', 'técnico', 'ver las solicitudes que resolví con su tiempo y calificación', 'conocer mi desempeño', 'Could', 2, 'RC',
    ['T-03'], ['GET /api/v1/solicitudes'],
    [
      'Se listan las solicitudes Resueltas y Cerradas del técnico, con fecha de solución, tiempo de atención y calificación.',
    ],
    [['Frontend', 'Vista Historial de atenciones']],
    [
      { t: 'Consultar mi historial', p: [['Dado', 'que el técnico resolvió solicitudes calificadas'], ['Cuando', 'abre su historial'], ['Entonces', 've el tiempo de atención y la calificación de cada una']] },
    ]),

  // ============================================================ EP-06
  H('HU-31', 'EP-06', 'administrador', 'crear y mantener las cuentas del personal', 'que cada persona tenga el rol y el área correctos', 'Must', 5, 'RC',
    ['A-01', 'A-02'], ['GET /api/v1/admin/usuarios', 'POST /api/v1/admin/usuarios', 'PUT /api/v1/admin/usuarios/{id}', 'PATCH /api/v1/admin/usuarios/{id}/estado', 'POST /api/v1/admin/usuarios/{id}/restablecer-contrasena'],
    [
      'La lista se filtra por rol, estado y área, y permite buscar por nombre o correo.',
      'Un técnico pertenece a exactamente un área; un supervisor, a una o más.',
      'Al crear una cuenta se genera una contraseña temporal que se muestra una sola vez.',
      'Activar y desactivar piden confirmación.',
      'No se desactiva a un técnico con solicitudes abiertas; primero deben reasignarse.',
      'El sistema no puede quedarse sin un administrador activo y nadie cambia su propio rol ni se desactiva.',
      'Restablecer la contraseña genera una temporal y desbloquea la cuenta.',
    ],
    [
      ['Frontend', 'Lista de usuarios y formulario de creación y edición'],
      ['Backend', 'Servicio de gestión de usuarios con reglas de rol, área y desactivación'],
      ['Backend', 'Puerto de carga de trabajo implementado por el módulo de solicitudes'],
    ],
    [
      { t: 'Crear un técnico', p: [['Dado', 'que el administrador está creando una cuenta'], ['Cuando', 'registra a un técnico con un área'], ['Entonces', 'el sistema crea la cuenta activa'], ['Y', 'muestra una contraseña temporal una sola vez']] },
      { t: 'Técnico con solicitudes abiertas', p: [['Dado', 'que un técnico tiene solicitudes asignadas'], ['Cuando', 'el administrador intenta desactivarlo'], ['Entonces', 'el sistema indica cuántas solicitudes tiene abiertas'], ['Y', 'no lo desactiva']] },
      { t: 'Técnico sin área', p: [['Dado', 'que el administrador está creando un técnico'], ['Cuando', 'no elige ningún área'], ['Entonces', 'el sistema indica que un técnico pertenece a exactamente un área']] },
    ]),

  H('HU-32', 'EP-06', 'administrador', 'consultar qué puede hacer cada rol', 'explicar y verificar los permisos', 'Should', 1, 'RC',
    ['A-10'], ['GET /api/v1/admin/roles'],
    [
      'Se muestran los 4 roles con su descripción, número de usuarios y permisos.',
      'La matriz de permisos es de solo lectura porque los permisos son reglas del servidor.',
    ],
    [['Frontend', 'Vista Roles y permisos con matriz'], ['Backend', 'Resumen de roles con conteo de usuarios']],
    [
      { t: 'Consultar la matriz', p: [['Dado', 'que el administrador abre Roles y permisos'], ['Entonces', 've qué capacidades tiene cada uno de los 4 roles']] },
    ]),

  H('HU-33', 'EP-06', 'administrador', 'gestionar las categorías', 'que los solicitantes encuentren el tipo de ayuda que necesitan', 'Must', 3, 'RC',
    ['A-03'], ['GET /api/v1/admin/categorias', 'POST /api/v1/admin/categorias', 'PUT /api/v1/admin/categorias/{id}', 'PATCH /api/v1/admin/categorias/{id}/activo'],
    [
      'Cada categoría tiene nombre único, ejemplos, icono, tipo (servicio o consulta), área responsable y prioridad por defecto.',
      'Una categoría usada no se elimina, se desactiva; deja de ofrecerse y lo registrado se conserva.',
      'No se activa una categoría cuya área está inactiva.',
    ],
    [['Frontend', 'Lista con filtro de activas e inactivas y formulario con selector de icono'], ['Backend', 'Alta, edición y activación con auditoría']],
    [
      { t: 'Desactivar una categoría', p: [['Dado', 'que una categoría tiene solicitudes registradas'], ['Cuando', 'el administrador la desactiva'], ['Entonces', 'deja de aparecer al registrar solicitudes'], ['Y', 'las solicitudes existentes la conservan']] },
    ]),

  H('HU-34', 'EP-06', 'administrador', 'definir las prioridades y sus plazos', 'que el sistema calcule las fechas límite', 'Must', 2, 'RC',
    ['A-04'], ['GET /api/v1/admin/prioridades', 'POST /api/v1/admin/prioridades', 'PUT /api/v1/admin/prioridades/{id}', 'PATCH /api/v1/admin/prioridades/{id}/activo'],
    [
      'Cada prioridad tiene nombre, color, plazo entre 1 y 720 horas y orden.',
      'Un cambio de plazo aplica solo a las solicitudes nuevas.',
      'No se desactiva una prioridad que una categoría activa usa por defecto.',
    ],
    [['Frontend', 'Lista y formulario de prioridades'], ['Backend', 'Validación de plazo, color y uso por categorías']],
    [
      { t: 'Cambiar el plazo', p: [['Dado', 'que la prioridad Media tiene un plazo de 72 horas'], ['Cuando', 'el administrador lo cambia a 48 horas'], ['Entonces', 'las solicitudes nuevas de prioridad Media vencen a las 48 horas'], ['Y', 'las ya registradas mantienen su fecha límite']] },
    ]),

  H('HU-35', 'EP-06', 'administrador', 'ajustar cómo se muestran los estados', 'que el solicitante entienda en qué va su solicitud', 'Could', 1, 'RC',
    ['A-05'], ['GET /api/v1/estados', 'PUT /api/v1/admin/estados/{codigo}'],
    [
      'Se editan el nombre visible, la descripción para el solicitante y el color de cada estado.',
      'Los 6 estados y sus transiciones no se agregan, eliminan ni reordenan desde la pantalla.',
    ],
    [['Frontend', 'Vista de estados con la lista de transiciones permitidas'], ['Backend', 'Edición de la presentación de estados']],
    [
      { t: 'Cambiar la descripción de un estado', p: [['Dado', 'que el administrador edita el estado "En atención"'], ['Cuando', 'cambia su descripción'], ['Entonces', 'la nueva descripción se guarda sin alterar el flujo de estados']] },
    ]),

  H('HU-36', 'EP-06', 'administrador', 'gestionar las áreas responsables', 'organizar quién atiende cada categoría', 'Must', 2, 'RC',
    ['A-06'], ['GET /api/v1/admin/areas', 'POST /api/v1/admin/areas', 'PUT /api/v1/admin/areas/{id}', 'PATCH /api/v1/admin/areas/{id}/activo'],
    [
      'Cada área tiene un nombre único y un correo opcional.',
      'No se desactiva un área que tiene categorías activas.',
      'Desde cada área se abre la lista de su personal.',
    ],
    [['Frontend', 'Lista y formulario de áreas'], ['Backend', 'Alta, edición y activación con verificación de categorías']],
    [
      { t: 'Área con categorías activas', p: [['Dado', 'que el área de Soporte Informático tiene categorías activas'], ['Cuando', 'el administrador intenta desactivarla'], ['Entonces', 'el sistema indica que primero debe mover o desactivar sus categorías']] },
    ]),

  H('HU-37', 'EP-06', 'administrador', 'mantener el árbol de ubicaciones', 'que los solicitantes indiquen el lugar exacto del problema', 'Must', 3, 'RC',
    ['A-07'], ['GET /api/v1/admin/ubicaciones', 'POST /api/v1/admin/ubicaciones', 'PUT /api/v1/admin/ubicaciones/{id}', 'PATCH /api/v1/admin/ubicaciones/{id}/activo'],
    [
      'Las ubicaciones forman un árbol: sede, edificio o pabellón, piso y ambiente.',
      'El nivel de una ubicación nueva se deduce de su ubicación superior; un ambiente no contiene otras ubicaciones.',
      'Se puede agregar, renombrar, activar y desactivar en cada nivel.',
      'Una ubicación nueva aparece de inmediato en la ubicación en cascada del registro.',
    ],
    [['Frontend', 'Árbol expandible con acciones por nivel'], ['Backend', 'Alta con nivel deducido, renombrado y activación']],
    [
      { t: 'Agregar un ambiente', p: [['Dado', 'que el administrador está en el piso 1 de la Biblioteca Central'], ['Cuando', 'agrega el ambiente "Sala de estudio"'], ['Entonces', 'el ambiente aparece al registrar una solicitud en ese piso']] },
    ]),

  H('HU-38', 'EP-06', 'administrador', 'ajustar los parámetros del servicio', 'adaptar plazos y límites a la universidad', 'Should', 1, 'RC',
    ['A-08'], ['GET /api/v1/admin/configuracion', 'PUT /api/v1/admin/configuracion/{clave}'],
    [
      'Se configuran los días hábiles del cierre automático (1 a 15), el porcentaje para "por vencer" (5 a 50), las evidencias por solicitud (1 a 10) y el tamaño máximo por evidencia (1 a 5 MB).',
      'Un valor fuera de rango se rechaza con el rango permitido.',
    ],
    [['Frontend', 'Formulario por parámetro'], ['Backend', 'Validación de rangos y auditoría']],
    [
      { t: 'Valor fuera de rango', p: [['Dado', 'que el administrador edita los días del cierre automático'], ['Cuando', 'ingresa 30'], ['Entonces', 'el sistema indica que el valor debe estar entre 1 y 15'], ['Y', 'no guarda el cambio']] },
    ]),

  H('HU-39', 'EP-06', 'administrador', 'consultar quién hizo cada cambio y los intentos de acceso', 'tener trazabilidad y detectar incidentes', 'Should', 2, 'RC',
    ['A-09'], ['GET /api/v1/admin/auditoria', 'GET /api/v1/admin/auditoria/acciones'],
    [
      'Se registran las acciones administrativas, los ingresos, los intentos fallidos y los bloqueos, con usuario, fecha, detalle e IP.',
      'Se filtra por acción y por rango de fechas.',
      'Los intentos fallidos, bloqueos y desactivaciones se destacan.',
    ],
    [['Frontend', 'Vista Auditoría con filtros y paginación'], ['Backend', 'Registro de auditoría en transacción propia y consulta filtrada'], ['Base de datos', 'Tabla auditoria']],
    [
      { t: 'Revisar intentos fallidos', p: [['Dado', 'que hubo intentos de ingreso fallidos'], ['Cuando', 'el administrador filtra la auditoría por "Login fallido"'], ['Entonces', 've cada intento con su fecha e IP']] },
    ]),
]

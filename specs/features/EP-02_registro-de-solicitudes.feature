# language: es
Característica: EP-02 Registro de solicitudes
  Registro guiado de solicitudes y consultas con ubicación exacta, evidencias, código único y aviso de duplicados.

  @HU-07
  Escenario: Registro correcto
    Dado que el estudiante está autenticado
    Cuando registra una solicitud con todos los datos obligatorios
    Entonces el sistema debe registrar la solicitud
    Y generar un código único
    Y mostrar el estado "Registrada"

  @HU-07
  Escenario: Datos incompletos
    Dado que el estudiante está registrando una solicitud
    Cuando omite un campo obligatorio
    Entonces el sistema debe mostrar un mensaje de validación
    Y no debe registrar la solicitud

  @HU-07
  Escenario: Problema que impide usar el ambiente
    Dado que el estudiante registra una solicitud de una categoría con prioridad Media
    Cuando marca "Impide usar el ambiente o trabajar"
    Entonces la solicitud se registra con prioridad Alta
    Y su fecha límite es de 24 horas desde el registro

  @HU-07
  Escenario: Problema urgente
    Dado que la docente registra una fuga de agua, categoría con prioridad Alta
    Cuando marca "Impide usar el ambiente o trabajar"
    Entonces la solicitud se registra con prioridad Urgente
    Y su fecha límite es de 2 horas desde el registro

  @HU-08
  Escenario: Registrar una consulta
    Dado que el estudiante está autenticado
    Cuando elige la categoría "Consulta administrativa" y describe su pregunta
    Entonces el sistema registra la consulta con estado "Registrada"
    Y la muestra identificada como Consulta

  @HU-09
  Escenario: Archivo no permitido
    Dado que el estudiante está adjuntando evidencias
    Cuando selecciona un archivo que no es JPG, PNG ni PDF
    Entonces el sistema indica que el tipo de archivo no está permitido
    Y no lo adjunta

  @HU-09
  Escenario: Archivo demasiado grande
    Dado que el estudiante está adjuntando evidencias
    Cuando selecciona una imagen de más de 5 MB
    Entonces el sistema indica que supera el tamaño máximo
    Y no la adjunta

  @HU-10
  Escenario: Seguir una solicitud existente
    Dado que existe una solicitud abierta de "Proyector y multimedia" en el Aula 204
    Cuando otro estudiante elige esa categoría y ese ambiente
    Entonces el sistema le muestra la solicitud existente
    Y al elegir "Seguir esa solicitud" la ve en su pestaña "Que sigo"

  @HU-10
  Escenario: Es otro problema
    Dado que el sistema muestra un posible duplicado
    Cuando el estudiante elige "Es otro problema, continuar"
    Entonces puede registrar su propia solicitud

  @HU-11
  Escenario: Ver solicitudes abiertas
    Dado que la estudiante tiene solicitudes abiertas y cerradas
    Cuando abre "Mis solicitudes"
    Entonces ve primero sus solicitudes abiertas con su estado y responsable

  @HU-11
  Escenario: Búsqueda sin resultados
    Dado que la estudiante está en "Mis solicitudes"
    Cuando busca un texto que no coincide con ninguna solicitud
    Entonces el sistema muestra "Ninguna solicitud coincide"
    Y ofrece limpiar los filtros

  @HU-12
  Escenario: Consultar el avance
    Dado que la solicitud del estudiante está "En atención"
    Cuando abre el detalle
    Entonces ve en la línea de tiempo los estados ya ocurridos con fecha y responsable
    Y ve como pendientes los estados "Resuelta" y "Cerrada"

  @HU-12
  Escenario: Solicitud de otra persona
    Dado que un docente conoce el código de una solicitud de otra persona
    Cuando intenta abrirla
    Entonces el sistema indica que no encontró la solicitud

  @HU-42
  Escenario: Completar la solicitud desde un texto libre
    Dado que el docente está en el primer paso de "Registrar solicitud"
    Cuando escribe "el proyector del aula 205 del pabellón nuevo no prende y estoy en clase" y pulsa "Completar por mí"
    Entonces el formulario queda con la categoría "Proyector y multimedia" y el ambiente "Aula 205 NP"
    Y "Impide usar el ambiente o trabajar" queda marcado
    Y el docente revisa los datos antes de registrar

  @HU-42
  Escenario: Propuesta sin servicio de IA
    Dado que el servicio de inteligencia artificial no está disponible
    Cuando el estudiante escribe "no hay internet en el laboratorio 3" y pulsa "Completar por mí"
    Entonces el sistema propone la categoría "Red e Internet" con reglas de palabras clave
    Y indica que la propuesta se hizo sin inteligencia artificial

  @HU-42
  Escenario: Texto sin una categoría reconocible
    Dado que el estudiante escribe un texto que no describe ningún servicio
    Cuando pulsa "Completar por mí"
    Entonces el sistema indica que no pudo identificar el tipo de ayuda
    Y el estudiante elige la categoría en las tarjetas

# language: es
Característica: EP-04 Comunicación y avisos
  Comentarios públicos e internos, notificaciones en la aplicación y por correo, y avisos de vencimiento.

  @HU-24
  Escenario: Comentario interno
    Dado que el técnico deja un comentario interno en una solicitud
    Cuando el solicitante abre esa solicitud
    Entonces no ve el comentario interno

  @HU-25
  Escenario: Aviso de asignación
    Dado que la solicitud de la estudiante está "En evaluación"
    Cuando el supervisor la asigna a un técnico
    Entonces la estudiante recibe un aviso con el nombre del responsable
    Y el técnico recibe un aviso con la fecha límite

  @HU-26
  Escenario: Aviso de vencimiento
    Dado que una solicitud "En atención" superó su fecha límite
    Cuando se ejecuta la revisión automática
    Entonces el técnico y los supervisores reciben un aviso de solicitud vencida
    Y el aviso llega también a su correo institucional

  @HU-40
  Escenario: Consultar el estado de mis solicitudes
    Dado que la estudiante tiene solicitudes abiertas
    Cuando le pregunta al asistente "¿cómo van mis solicitudes?"
    Entonces el asistente responde con el estado de sus solicitudes abiertas
    Y incluye un enlace al detalle de cada una

  @HU-40
  Escenario: No revela solicitudes ajenas
    Dado que existe una solicitud registrada por otra persona
    Cuando la estudiante le pregunta al asistente por el código de esa solicitud
    Entonces el asistente indica que no encuentra esa solicitud entre las suyas

  @HU-40
  Escenario: Modo guiado sin servicio de IA
    Dado que el servicio de inteligencia artificial no está disponible
    Cuando el usuario pregunta cómo registrar una solicitud
    Entonces el asistente responde con los pasos del registro
    Y ofrece un enlace a "Registrar solicitud"

  @HU-40
  Escenario: Mensaje demasiado largo
    Dado que el usuario escribe un mensaje de más de 500 caracteres
    Cuando lo envía
    Entonces el sistema indica que el mensaje debe tener como máximo 500 caracteres

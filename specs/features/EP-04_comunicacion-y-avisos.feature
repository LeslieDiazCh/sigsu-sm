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

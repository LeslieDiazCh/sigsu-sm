# language: es
Característica: EP-03 Gestión y atención de solicitudes
  Flujo de los 6 estados: evaluación, asignación, atención, solución, confirmación y cierre.

  @HU-13
  Escenario: Iniciar la evaluación
    Dado que hay una solicitud "Registrada" en el área de la supervisora
    Cuando la supervisora la abre para evaluar
    Entonces la solicitud pasa a "En evaluación"
    Y el solicitante recibe un aviso

  @HU-13
  Escenario: Solicitud de otra área
    Dado que una solicitud pertenece a un área que el supervisor no supervisa
    Cuando intenta evaluarla
    Entonces el sistema no se la muestra ni le permite cambiarla

  @HU-14
  Escenario: Asignar al técnico sugerido
    Dado que una solicitud está "En evaluación"
    Y el área tiene dos técnicos con distinta carga
    Cuando el supervisor confirma la prioridad y asigna al técnico sugerido
    Entonces la solicitud pasa a "Asignada"
    Y el técnico recibe un aviso con la fecha límite

  @HU-14
  Escenario: Asignar sin técnico
    Dado que el supervisor está evaluando una solicitud
    Cuando intenta asignarla sin elegir técnico
    Entonces el sistema indica "Elige el técnico que atenderá la solicitud."
    Y la solicitud sigue "En evaluación"

  @HU-15
  Escenario: Cerrar como duplicada
    Dado que dos estudiantes registraron el mismo problema
    Cuando la supervisora cierra la segunda solicitud como duplicada de la primera
    Entonces la segunda queda "Cerrada" con motivo duplicada
    Y su solicitante pasa a seguir la solicitud original

  @HU-15
  Escenario: Improcedente sin motivo
    Dado que el supervisor quiere cerrar una solicitud como improcedente
    Cuando no escribe el motivo
    Entonces el sistema pide explicar por qué no procede
    Y no cierra la solicitud

  @HU-16
  Escenario: Lo más urgente primero
    Dado que el técnico tiene una solicitud vencida y otra que vence mañana
    Cuando abre su bandeja
    Entonces ve primero la solicitud vencida, marcada con la palabra "Vencida"

  @HU-17
  Escenario: Iniciar la atención
    Dado que una solicitud está "Asignada" al técnico
    Cuando el técnico elige "Iniciar atención"
    Entonces la solicitud pasa a "En atención"

  @HU-17
  Escenario: Otro técnico intenta iniciarla
    Dado que una solicitud está asignada a otro técnico
    Cuando un técnico distinto intenta iniciar su atención
    Entonces el sistema no se lo permite

  @HU-18
  Escenario: Devolver con motivo
    Dado que una solicitud está "Asignada" al técnico
    Cuando la devuelve indicando que no corresponde a su área
    Entonces la solicitud vuelve a "En evaluación" sin técnico
    Y el supervisor recibe el motivo

  @HU-19
  Escenario: Registrar la solución
    Dado que una solicitud está "En atención"
    Cuando el técnico registra una nota de solución de al menos 20 caracteres
    Entonces la solicitud pasa a "Resuelta"
    Y el solicitante recibe un aviso para confirmarla

  @HU-19
  Escenario: Nota de solución muy corta
    Dado que una solicitud está "En atención"
    Cuando el técnico escribe una nota de menos de 20 caracteres
    Entonces el sistema pide describir la solución aplicada
    Y la solicitud sigue "En atención"

  @HU-20
  Escenario: Confirmar y calificar
    Dado que la solicitud de la estudiante está "Resuelta"
    Cuando confirma que está solucionado y califica con 5
    Entonces la solicitud pasa a "Cerrada"
    Y la calificación queda registrada

  @HU-20
  Escenario: Calificación baja sin comentario
    Dado que la estudiante está confirmando la solución
    Cuando califica con 2 y no escribe comentario
    Entonces el sistema pide contar qué se puede mejorar
    Y no cierra la solicitud

  @HU-21
  Escenario: Reabrir la solicitud
    Dado que la solicitud del docente está "Resuelta"
    Cuando indica que el problema sigue y explica qué falla
    Entonces la solicitud vuelve a "En atención"
    Y el técnico ve el motivo de la reapertura

  @HU-22
  Escenario: Reasignar por sobrecarga
    Dado que una solicitud está "Asignada" a un técnico con varias vencidas
    Cuando la supervisora la reasigna a otro técnico del área con un motivo
    Entonces el nuevo técnico queda a cargo
    Y el cambio aparece en la línea de tiempo

  @HU-23
  Escenario: Cierre automático
    Dado que una solicitud está "Resuelta" desde hace más de 3 días hábiles
    Cuando se ejecuta la revisión automática
    Entonces la solicitud pasa a "Cerrada" con motivo cierre automático
    Y el solicitante recibe un aviso

  @HU-41
  Escenario: Asignación inmediata de una falla urgente
    Dado que el área Soporte Informático tiene dos técnicos activos con distinta carga
    Cuando una docente registra una solicitud de proyector que impide dictar la clase
    Entonces la solicitud queda "Asignada" al técnico con menos carga
    Y el historial muestra "Asignación automática por urgencia" hecha por el sistema
    Y el técnico recibe un aviso con la fecha límite de 2 horas

  @HU-41
  Escenario: Urgencia sin técnicos disponibles
    Dado que el área responsable no tiene técnicos activos
    Cuando se registra una solicitud urgente de esa área
    Entonces la solicitud queda "Registrada"
    Y los supervisores del área reciben un aviso de solicitud urgente

  @HU-41
  Escenario: Una solicitud no urgente sigue el flujo normal
    Dado que un estudiante registra una solicitud de prioridad Alta
    Cuando el sistema la guarda
    Entonces la solicitud queda "Registrada" sin técnico
    Y espera la evaluación del supervisor

# language: es
Característica: EP-05 Indicadores y supervisión
  Dashboard con los 9 indicadores, seguimiento filtrado, carga del equipo e historial del técnico.

  @HU-27
  Escenario: Indicadores del mes
    Dado que el área tiene solicitudes registradas en los últimos 30 días
    Cuando la supervisora abre el dashboard con el periodo "30 días"
    Entonces ve los 9 indicadores calculados para sus áreas

  @HU-27
  Escenario: Del indicador a las solicitudes
    Dado que el dashboard muestra 12 solicitudes vencidas
    Cuando la supervisora hace clic en el indicador
    Entonces ve la lista de esas 12 solicitudes vencidas

  @HU-28
  Escenario: Filtrar vencidas de alta prioridad
    Dado que la supervisora está en Seguimiento
    Cuando filtra por prioridad Alta y marca "Solo vencidas"
    Entonces ve solo las solicitudes de prioridad Alta cuya fecha límite ya pasó

  @HU-29
  Escenario: Ver la carga del equipo
    Dado que el área tiene dos técnicos
    Cuando el supervisor abre Equipo
    Entonces ve cuántas solicitudes en curso y vencidas tiene cada uno

  @HU-30
  Escenario: Consultar mi historial
    Dado que el técnico resolvió solicitudes calificadas
    Cuando abre su historial
    Entonces ve el tiempo de atención y la calificación de cada una

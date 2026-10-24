# language: es
Característica: EP-06 Administración del sistema
  Usuarios, roles, categorías, prioridades, estados, áreas responsables, ubicaciones, configuración y auditoría.

  @HU-31
  Escenario: Crear un técnico
    Dado que el administrador está creando una cuenta
    Cuando registra a un técnico con un área
    Entonces el sistema crea la cuenta activa
    Y muestra una contraseña temporal una sola vez

  @HU-31
  Escenario: Técnico con solicitudes abiertas
    Dado que un técnico tiene solicitudes asignadas
    Cuando el administrador intenta desactivarlo
    Entonces el sistema indica cuántas solicitudes tiene abiertas
    Y no lo desactiva

  @HU-31
  Escenario: Técnico sin área
    Dado que el administrador está creando un técnico
    Cuando no elige ningún área
    Entonces el sistema indica que un técnico pertenece a exactamente un área

  @HU-32
  Escenario: Consultar la matriz
    Dado que el administrador abre Roles y permisos
    Entonces ve qué capacidades tiene cada uno de los 4 roles

  @HU-33
  Escenario: Desactivar una categoría
    Dado que una categoría tiene solicitudes registradas
    Cuando el administrador la desactiva
    Entonces deja de aparecer al registrar solicitudes
    Y las solicitudes existentes la conservan

  @HU-34
  Escenario: Cambiar el plazo
    Dado que la prioridad Media tiene un plazo de 72 horas
    Cuando el administrador lo cambia a 48 horas
    Entonces las solicitudes nuevas de prioridad Media vencen a las 48 horas
    Y las ya registradas mantienen su fecha límite

  @HU-35
  Escenario: Cambiar la descripción de un estado
    Dado que el administrador edita el estado "En atención"
    Cuando cambia su descripción
    Entonces la nueva descripción se guarda sin alterar el flujo de estados

  @HU-36
  Escenario: Área con categorías activas
    Dado que el área de Soporte Informático tiene categorías activas
    Cuando el administrador intenta desactivarla
    Entonces el sistema indica que primero debe mover o desactivar sus categorías

  @HU-37
  Escenario: Agregar un ambiente
    Dado que el administrador está en el piso 1 de la Biblioteca Central
    Cuando agrega el ambiente "Sala de estudio"
    Entonces el ambiente aparece al registrar una solicitud en ese piso

  @HU-38
  Escenario: Valor fuera de rango
    Dado que el administrador edita los días del cierre automático
    Cuando ingresa 30
    Entonces el sistema indica que el valor debe estar entre 1 y 15
    Y no guarda el cambio

  @HU-39
  Escenario: Revisar intentos fallidos
    Dado que hubo intentos de ingreso fallidos
    Cuando el administrador filtra la auditoría por "Login fallido"
    Entonces ve cada intento con su fecha e IP

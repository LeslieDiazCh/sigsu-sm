# language: es
Característica: EP-01 Acceso y cuentas
  Ingreso seguro con correo institucional, creación y verificación de cuentas, recuperación de contraseña y perfil.

  @HU-01
  Escenario: Inicio de sesión correcto
    Dado que la supervisora tiene una cuenta activa
    Cuando ingresa su correo institucional y su contraseña correcta
    Entonces el sistema abre su sesión
    Y la lleva a la vista "Por evaluar"

  @HU-01
  Escenario: Credenciales incorrectas
    Dado que el usuario está en la pantalla de inicio de sesión
    Cuando ingresa una contraseña incorrecta
    Entonces el sistema muestra "Correo o contraseña incorrectos."
    Y no abre la sesión

  @HU-01
  Escenario: Bloqueo tras tres intentos fallidos
    Dado que el usuario ya falló dos veces su contraseña
    Cuando la ingresa mal por tercera vez
    Entonces el sistema bloquea la cuenta por 15 minutos
    Y muestra cuánto tiempo debe esperar o que puede recuperar su contraseña

  @HU-01
  Escenario: Correo de advertencia por bloqueo
    Dado que alguien falló tres veces la contraseña de la cuenta de un docente
    Cuando el sistema bloquea la cuenta
    Entonces el docente recibe un correo que avisa del bloqueo con la fecha y hora
    Y el correo incluye un enlace para cambiar su contraseña si no fue él

  @HU-01
  Escenario: Aviso de la regla de bloqueo
    Dado que el usuario ingresó una contraseña incorrecta
    Cuando el sistema muestra el error
    Entonces también indica que tras 3 intentos fallidos la cuenta se bloquea 15 minutos
    Y no indica cuántos intentos le quedan

  @HU-01
  Escenario: Cuenta sin verificar
    Dado que el estudiante creó su cuenta y no confirmó su correo
    Cuando intenta iniciar sesión con datos correctos
    Entonces el sistema le pide confirmar su correo
    Y le ofrece reenviar el enlace

  @HU-02
  Escenario: Registro correcto
    Dado que el estudiante no tiene cuenta
    Cuando completa el formulario con su correo @unmsm.edu.pe y una contraseña válida
    Entonces el sistema crea su cuenta como solicitante pendiente de verificación
    Y le envía un correo para confirmarla

  @HU-02
  Escenario: Correo no institucional
    Dado que una persona está creando su cuenta
    Cuando ingresa un correo de otro dominio
    Entonces el sistema indica que use su correo institucional
    Y no crea la cuenta

  @HU-02
  Escenario: Correo ya registrado
    Dado que ya existe una cuenta con el correo ingresado
    Cuando la persona envía el formulario
    Entonces el sistema indica que el correo ya está registrado
    Y ofrece ir a iniciar sesión

  @HU-03
  Escenario: Confirmación correcta
    Dado que el estudiante recibió el correo de verificación
    Cuando abre el enlace dentro de las 24 horas
    Entonces su cuenta queda activa
    Y puede iniciar sesión

  @HU-03
  Escenario: Enlace vencido
    Dado que el enlace de verificación tiene más de 24 horas
    Cuando el estudiante lo abre
    Entonces el sistema indica que el enlace no es válido o ya expiró
    Y le permite solicitar uno nuevo

  @HU-04
  Escenario: Restablecer contraseña
    Dado que el docente pidió recuperar su contraseña
    Cuando abre el enlace dentro de 30 minutos y crea una contraseña válida
    Entonces el sistema guarda la nueva contraseña
    Y le permite iniciar sesión con ella

  @HU-04
  Escenario: Correo no registrado
    Dado que una persona ingresa un correo que no está registrado
    Cuando pide el enlace de recuperación
    Entonces el sistema muestra el mismo mensaje que para un correo registrado
    Y no envía ningún correo

  @HU-05
  Escenario: Actualizar el teléfono
    Dado que la estudiante está en Mi perfil
    Cuando ingresa su anexo y guarda
    Entonces el sistema guarda el dato
    Y muestra "Datos actualizados"

  @HU-05
  Escenario: Correo de solo lectura
    Dado que el docente está en Mi perfil
    Cuando revisa su correo institucional
    Entonces el campo no se puede editar

  @HU-06
  Escenario: Contraseña temporal obligatoria de cambiar
    Dado que el administrador creó la cuenta de un técnico con una contraseña temporal
    Cuando el técnico inicia sesión e intenta abrir su bandeja
    Entonces el sistema lo lleva a Mi perfil
    Y le pide cambiar la contraseña antes de continuar

  @HU-06
  Escenario: Contraseña actual incorrecta
    Dado que el usuario está cambiando su contraseña
    Cuando ingresa mal su contraseña actual
    Entonces el sistema muestra "La contraseña actual no es correcta."
    Y no cambia la contraseña

  @HU-06
  Escenario: Aviso de cambio de contraseña
    Dado que la estudiante cambió su contraseña desde Mi perfil
    Cuando el sistema guarda la nueva contraseña
    Entonces le envía un correo que confirma el cambio con la fecha y hora
    Y el correo indica cómo recuperar la cuenta si no fue ella

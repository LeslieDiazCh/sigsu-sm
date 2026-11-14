# Pruebas automatizadas

## Cómo ejecutarlas

| Parte | Comando | Requiere | Resultado |
| --- | --- | --- | --- |
| Backend | `cd backend` y `./mvnw test` | Docker encendido (Testcontainers crea un MySQL 8.4 temporal) | 47 pruebas |
| Backend con cobertura | `./mvnw verify` | Lo mismo | Informe en `backend/target/site/jacoco/index.html` |
| Frontend | `cd frontend` y `npm test` | Nada | 28 pruebas |
| Frontend con cobertura | `npm run test:cobertura` | Nada | Informe en `frontend/coverage/index.html` |

Las pruebas del backend usan el perfil `test`: base de datos temporal, cuentas demo con una contraseña de prueba y el envío de
correo simulado. No tocan la base de datos de desarrollo.

## Tipos de prueba

| Tipo | Archivo | Qué verifica |
| --- | --- | --- |
| Unitaria | `MaquinaEstadosTest` | Las 8 transiciones del flujo: estado de origen, de destino y el único rol que puede ejecutarlas |
| Unitaria | `SolicitudPlazosTest` | Fecha límite por prioridad, recálculo al repriorizar, vencida y por vencer |
| Unitaria | `DiasHabilesTest` | Cálculo de días hábiles del cierre automático (sin sábados ni domingos) |
| Integración y API | `AutenticacionApiTest` | Inicio de sesión, cookie HttpOnly, 401, 400 con error por campo, bloqueo tras 3 intentos (423), 403 por rol |
| Integración y API | `FlujoSolicitudApiTest` | Recorrido completo de los 6 estados guardado en MySQL, 400, 403, 404 y 409 |
| Seguridad | `SeguridadApiTest` | Petición sin token CSRF rechazada (403), flujo del navegador con la cookie `XSRF-TOKEN`, cabeceras de seguridad |
| Unitaria | `LimiteIntentosFilterTest` | Límite de intentos por IP en las rutas de acceso (429) |
| Arranque | `SigsuApplicationTests` | La aplicación arranca y aplica todas las migraciones |
| Unitaria (cliente) | `validaciones.test.js` | Correo institucional, contraseña, longitud de la descripción, evidencias |
| Componente | `Campo.test.jsx` | Etiqueta asociada, error anunciado a lectores de pantalla, mostrar contraseña |
| Unitaria (cliente) | `cliente.test.js` | Envío del token CSRF, errores por campo, sesión vencida y error de red |
| Componente | `Registro.test.jsx` | Registro en dos pasos: no avanza con datos vacíos y valida el correo y las contraseñas |

## Trazabilidad con las historias

| Historia | Escenario BDD | Prueba |
| --- | --- | --- |
| HU-01 Iniciar sesión | Inicio de sesión correcto · Credenciales incorrectas · Bloqueo tras tres intentos fallidos | `AutenticacionApiTest` |
| HU-02 Crear cuenta | Correo no institucional | `Registro.test.jsx`, `validaciones.test.js` |
| HU-07 Registrar solicitud | Registro correcto · Datos incompletos | `FlujoSolicitudApiTest.recorridoCompleto`, `.datosIncompletos` |
| HU-09 Adjuntar evidencias | Archivo no permitido · Archivo demasiado grande | `validaciones.test.js` |
| HU-12 Detalle y línea de tiempo | Consultar el avance · Solicitud de otra persona | `FlujoSolicitudApiTest.recorridoCompleto`, `.solicitudAjena` |
| HU-13 Solicitudes por evaluar | Iniciar la evaluación · Solicitud de otra área | `FlujoSolicitudApiTest.recorridoCompleto`, `.supervisorDeOtraArea` |
| HU-14 Asignar técnico y prioridad | Asignar al técnico sugerido | `FlujoSolicitudApiTest`, `MaquinaEstadosTest`, `SolicitudPlazosTest` |
| HU-17 Iniciar atención | Iniciar la atención · Otro técnico intenta iniciarla | `FlujoSolicitudApiTest.soloTecnicoAsignado` |
| HU-19 Registrar solución | Registrar la solución · Nota de solución muy corta | `FlujoSolicitudApiTest.notaDeSolucionObligatoria` |
| HU-20 Confirmar y calificar | Confirmar y calificar | `FlujoSolicitudApiTest.recorridoCompleto` |
| HU-21 Rechazar solución | Reabrir la solicitud | `FlujoSolicitudApiTest.rechazarSolucion` |
| HU-22 Reasignar y repriorizar | (regla de fecha límite) | `SolicitudPlazosTest.cambioDePrioridadRecalcula` |
| HU-23 Cierre automático | Cierre automático | `DiasHabilesTest` |
| HU-26 Avisos de vencimiento | Aviso de vencimiento | `SolicitudPlazosTest` |
| HU-32 Roles y permisos | Consultar la matriz (reglas por rol) | `AutenticacionApiTest.autorizacionPorRol`, `FlujoSolicitudApiTest.rolIncorrecto` |

## Cobertura actual

| Parte | Líneas | Ramas |
| --- | --- | --- |
| Backend (todo el código) | 46 % | 26 % |
| Frontend: validaciones | 100 % | 94 % |
| Frontend: Campo | 83 % | 90 % |
| Frontend: Registro | 74 % | 53 % |

## Revisión de las pruebas generadas con IA

Las pruebas se generaron con asistencia de IA y se revisaron contra la especificación antes de aceptarlas.

| Hallazgo | Corrección |
| --- | --- |
| Tres pruebas esperaban 403 cuando un técnico no asignado o un supervisor de otra área intenta actuar sobre una solicitud. La especificación indica que una solicitud ajena responde 404 para no revelar que existe. | Se cambió la expectativa a 404 y se dejó el 403 para quien sí ve la solicitud pero no tiene el rol (la solicitante que intenta evaluar). |
| La configuración de prueba usaba un secreto JWT en texto plano; la aplicación exige Base64. | Se codificó el secreto de prueba en Base64. |
| La imagen de MySQL de las pruebas era `mysql:latest`, distinta de la del proyecto. | Se fijó `mysql:8.4`, la misma que usa el entorno de desarrollo. |
| La primera configuración del frontend usaba Vitest 5, recién publicado, que fallaba al iniciar. | Se usó la versión estable 4.1, compatible con Vite 8. |

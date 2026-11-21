# Pruebas automatizadas

## Cómo ejecutarlas

| Parte | Comando | Requiere | Resultado |
| --- | --- | --- | --- |
| Backend | `cd backend` y `./mvnw test` | Docker encendido (Testcontainers crea un MySQL 8.4 temporal) | 54 pruebas |
| Backend con cobertura | `./mvnw verify` | Lo mismo | Informe en `backend/target/site/jacoco/index.html` |
| Frontend | `cd frontend` y `npm test` | Nada | 32 pruebas |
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
| Integración y API | `AsistenteApiTest` | Asistente: estado de mis solicitudes con enlaces, no revela solicitudes ajenas, modo guiado, mensaje largo (400), límite de mensajes (429) |
| Arranque | `SigsuApplicationTests` | La aplicación arranca y aplica todas las migraciones |
| Unitaria (cliente) | `validaciones.test.js` | Correo institucional, contraseña, longitud de la descripción, evidencias |
| Componente | `Campo.test.jsx` | Etiqueta asociada, error anunciado a lectores de pantalla, mostrar contraseña |
| Unitaria (cliente) | `cliente.test.js` | Envío del token CSRF, errores por campo, sesión vencida y error de red |
| Componente | `Asistente.test.jsx` | Panel del asistente: sugerencias por rol, respuesta con enlaces, historial y error del servidor |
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
| HU-40 Asistente | Consultar el estado de mis solicitudes · No revela solicitudes ajenas · Modo guiado sin servicio de IA · Mensaje demasiado largo | `AsistenteApiTest`, `Asistente.test.jsx` |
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

## Pruebas de carga y de estrés (k6)

Script: `pruebas/carga/carga.js`. Simula a un supervisor que lista solicitudes, abre un detalle, consulta el dashboard y los avisos.

```bash
docker run --rm -i --add-host host.docker.internal:host-gateway -e CLAVE=<DEMO_PASSWORD> grafana/k6 run - < pruebas/carga/carga.js
# estrés: agregar  -e ESCENARIO=estres
```

| Escenario | Usuarios simultáneos | Peticiones | Por segundo | Tiempo medio | Percentil 95 | Errores |
| --- | --- | --- | --- | --- | --- | --- |
| Carga (uso esperado) | 30 durante 2 min | 12 692 | 72 | 140 ms | **284 ms** | 0 |
| Estrés | hasta 200 por escalones | 35 052 | 175 | 387 ms | 924 ms | 0 |

- **Carga:** se cumple el RNF-05 (95 % de las consultas en menos de 500 ms).
- **Estrés:** con 200 usuarios simultáneos el sistema no falla ninguna petición, pero el percentil 95 sube a 924 ms: se degrada
  sin caerse. El límite cómodo en este equipo está entre 100 y 150 usuarios simultáneos.
- La única petición "fallida" que cuenta k6 en la carga es la consulta inicial sin sesión (401), que es el comportamiento esperado.
- Medido en una laptop de desarrollo, con el backend en modo desarrollo y MySQL en Docker; los resúmenes están en `pruebas/resultados/`.

## Prueba de seguridad dinámica (DAST, OWASP ZAP)

```bash
docker compose --profile app up -d --build
docker run --rm --add-host host.docker.internal:host-gateway -v "$PWD/pruebas/resultados:/zap/wrk:rw" \
  ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:8081 -r zap-baseline.html -I
```

Resultado: **0 fallas, 64 controles aprobados y 4 advertencias informativas** (informe en `pruebas/resultados/zap-baseline.html`).

| Advertencia | Decisión |
| --- | --- |
| CSP con `style-src 'unsafe-inline'` | Aceptada: React y los gráficos aplican estilos en línea; los scripts sí están restringidos a `'self'` |
| Contenido almacenable en caché | Aceptada: son archivos estáticos públicos (JS, CSS, imágenes); la API responde con `no-store` |
| Comentarios sospechosos en el JavaScript | Falso positivo: son textos de las librerías empaquetadas |
| Aplicación web moderna | Informativa: ZAP avisa que es una SPA |

El primer escaneo encontró además 3 advertencias que se corrigieron: versión del servidor expuesta (`server_tokens off`),
`Permissions-Policy` ausente en los archivos estáticos y cabeceras de aislamiento entre orígenes (COOP, COEP y CORP).

## Hallazgos de esta fase

| Hallazgo | Cómo se detectó | Corrección |
| --- | --- | --- |
| El backend no arrancaba con MySQL recién iniciado (`Public Key Retrieval is not allowed`) | Al levantar el entorno desde cero | `sslMode` por defecto pasó de `DISABLED` a `PREFERRED` |
| El backend no arrancaba si la variable del colector de trazas quedaba vacía | Contenedor "unhealthy" durante el DAST | La propiedad ya no se declara vacía; se activa solo con la variable de Spring |
| Tablas que desbordaban la página en celular y botón "Evaluar" fuera de la vista | Auditoría visual automática (`auditoria-vistas.mjs`) | Tablas como fichas en celular y columna de acción fija |

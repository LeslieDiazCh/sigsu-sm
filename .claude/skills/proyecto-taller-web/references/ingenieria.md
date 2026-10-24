# Arquitectura, backend, seguridad, DevOps, pruebas y observabilidad

Fuentes: enunciado (Fases II–IV) y material *Desarrollo web moderno* y *Desarrollo dirigido por especificaciones*. El profesor todavía no entregó material detallado de Spring Boot, DevOps ni seguridad; mientras tanto se aplican las prácticas estándar de la industria que el enunciado nombra.

## Contenido

1. Qué hace "moderna" a la aplicación
2. Arquitectura y backend
3. Diseño de la API REST
4. Seguridad (OWASP)
5. Git, Docker, ambientes y CI/CD
6. Pruebas
7. Observabilidad
8. Ciclo de desarrollo y mantenimiento
9. Uso de IA (Copilot / Claude)

---

## 1. Qué hace "moderna" a la aplicación

No basta con usar React. Lo moderno está en **cómo se diseña, desarrolla, despliega y mantiene**: una interfaz interactiva y responsive, un backend con reglas de negocio, APIs, base de datos, seguridad (autenticación, autorización, cifrado, validaciones), escalabilidad, integración, cloud y automatización (CI/CD, pruebas, DevOps).

Es una **aplicación dinámica**: dos usuarios que hacen la misma consulta ven datos distintos según su identidad y su rol.

## 2. Arquitectura y backend (Spring Boot)

Lo exigido: **controladores, servicios, DTO, validaciones, arquitectura por capas y conexión a MySQL**.

- **Capas:** `controller` (HTTP, sin lógica de negocio) → `service` (reglas de negocio y transacciones) → `repository` (Spring Data JPA) → `entity`.
- **DTO** de entrada y salida separados de las entidades: nunca se exponen las entidades JPA ni campos sensibles como el hash de la contraseña.
- **Validación con Bean Validation** (`@Valid`, `@NotBlank`, `@Size`, `@Email`…) en los DTO de entrada, más las reglas de negocio en los servicios (por ejemplo, las transiciones de estado permitidas).
- **Manejo de errores centralizado** (`@RestControllerAdvice`) con una respuesta uniforme (estado, mensaje para el usuario, errores por campo y un id de traza), sin stack traces hacia el cliente.
- **Relaciones** en MySQL con claves foráneas e índices. Las migraciones van versionadas (Flyway), no con `ddl-auto=update` en producción.
- **Patrones de diseño** (se piden en la Fase IV): por ejemplo, State o una tabla de transiciones para el ciclo de estados, Strategy para los plazos según prioridad y Mapper para DTO ↔ entidad. Deben documentarse.
- Configuración por perfiles (`dev`, `test`, `prod`) leída de **variables de entorno**.

## 3. Diseño de la API REST

- Recursos con sustantivos en plural: `/api/solicitudes`, `/api/solicitudes/{id}/comentarios`, `/api/categorias`…
- Métodos: GET para consultar, POST para crear, PUT o PATCH para actualizar, DELETE para eliminar. Una acción de dominio (como cambiar el estado) puede ser `PATCH /api/solicitudes/{id}/estado` o `POST /api/solicitudes/{id}/transiciones`.
- Parámetros de consulta para filtrar, paginar y ordenar (`?estado=ASIGNADA&page=0&size=20&sort=fecha,desc`).
- **Códigos HTTP correctos:**
  - 200 OK, 201 Created (con `Location`) y 204 No Content.
  - 400 o 422 para validación, 401 sin autenticar y 403 sin permiso.
  - 404 si no existe, 409 por conflicto (duplicado o transición inválida) y 500 para errores inesperados.
- **Documentación** con OpenAPI/Swagger (springdoc), con ejemplos y los errores de cada endpoint.
- **Pruebas de API** (MockMvc o REST Assured, y una colección Postman/Bruno).
- **Panorama** (presentar, no necesariamente implementar): GraphQL, gRPC, webhooks y API Gateway, con una justificación de por qué REST en este caso.

## 4. Seguridad (OWASP)

- **Autenticación:** JWT o sesión. Contraseñas con **BCrypt**; política mínima (8 caracteres o más); bloqueo temporal tras intentos fallidos (ejemplo del profesor: 3).
- **Autorización por rol en el servidor** (Spring Security con reglas por endpoint y por dato: un estudiante solo ve sus solicitudes y un técnico solo las asignadas).
- **Validación de entradas** en el backend. Consultas parametrizadas con JPA para evitar inyección SQL.
- **Secretos:** nada de valores fijos en el código; usar variables de entorno, un `.env` en `.gitignore`, un `.env.example` y secretos del pipeline.
- **Cabeceras y transporte:** HTTPS, CORS restringido al origen del frontend, cookies `HttpOnly`/`Secure`/`SameSite`.
- **Evidencias** (archivos subidos): validar el tipo y el tamaño, renombrar y no servirlos como ejecutables.
- **Errores** sin información interna; registrar los eventos de seguridad (login fallido, acceso denegado).
- Revisar el OWASP Top 10 y documentar cómo se mitiga cada punto que aplica.

## 5. Git, Docker, ambientes y CI/CD

- **Git con ramas** (por ejemplo `main`, `develop` y `feature/HU-xx-...`), pull requests con revisión y commits descriptivos que referencian la HU.
- **Docker:** un Dockerfile por servicio (multi-stage) y `docker-compose` para levantar frontend, backend y MySQL localmente.
- **Ambientes** de desarrollo, prueba y producción, que difieren solo en la configuración.
- **Pipeline CI/CD** (GitHub Actions): compilar, lint, pruebas, análisis SAST, construir imágenes y desplegar.
- **Cloud:** la plataforma se elige y se justifica, y la app queda accesible por Internet o en una demo.

## 6. Pruebas

| Tipo | Ejemplo en este proyecto |
| --- | --- |
| Unitarias | Servicio de transición de estados; validaciones del frontend |
| Integración | Controlador + servicio + BD (Testcontainers o MySQL de prueba) |
| API | Endpoints con códigos y respuestas esperados |
| Aceptación | Los escenarios Dado/Cuando/Entonces automatizados |
| Funcionales y E2E | Flujo login → registrar → consultar → cambiar estado (Playwright o Cypress) |
| Usuario | Usabilidad con 3 a 5 usuarios (ver ui-ux.md) |
| Seguridad | SAST (por ejemplo, SonarQube o Semgrep) y DAST (OWASP ZAP) |
| Carga y estrés | k6 o JMeter con umbrales definidos |

- El profesor pregunta: ¿qué pasa con una contraseña incorrecta?, ¿con un formulario vacío?, ¿si entran 1000 usuarios a la vez?
- Las pruebas generadas con IA se **revisan** y esa revisión se registra.
- Se entrega un **informe de pruebas** con los resultados, la cobertura y los hallazgos.

## 7. Observabilidad

- **Logs** estructurados con un id de correlación por petición, sin datos sensibles.
- **Métricas** (Spring Boot Actuator + Micrometer → Prometheus/Grafana): latencia, errores y solicitudes por estado.
- **Trazas** (OpenTelemetry) del frontend al backend y a la BD.
- **Monitoreo, alertas**, identificación de incidentes y depuración, demostrables en la sustentación.

## 8. Ciclo de desarrollo y mantenimiento

- Iterativo e incremental (Agile/Scrum): backlog, sprints, review y retrospectiva. Agile también planifica y documenta.
- Agile organiza el desarrollo del producto; DevOps conecta el desarrollo, las operaciones, la automatización y la entrega continua.
- **Mantenimiento:** correctivo, adaptativo, evolutivo y preventivo.

## 9. Uso de IA

Idea clave del profesor: **"Copilot genera y propone; el ingeniero analiza, valida, prueba y decide."** El código generado puede tener errores, no cumplir los requisitos, ser poco apropiado, tener problemas de seguridad o no encajar en la arquitectura. Buenas prácticas: instrucciones específicas, contexto claro y revisión humana siempre. Cada uso significativo va al **registro de uso de IA** (ver SKILL.md).

# Revisión OWASP Top 10 (2021)

| Riesgo | Cómo se defiende SIGSU-SM | Evidencia |
| --- | --- | --- |
| **A01 Control de acceso roto** | Autorización por rol en las rutas (`/api/v1/admin/**` solo administrador) y por propiedad en cada servicio. Una solicitud ajena responde 404; un rol sin permiso, 403. La máquina de estados rechaza pasos fuera de orden (409) aunque se llame directo a la API. | `AutenticacionApiTest`, `FlujoSolicitudApiTest`, `MaquinaEstadosTest` |
| **A02 Fallas criptográficas** | Contraseñas con BCrypt. JWT firmado (HS256) con un secreto de al menos 32 bytes en una variable de entorno. Tokens de verificación y recuperación guardados como hash. HTTPS en producción, con HSTS. Conexión cifrada a la base de datos en la nube (`DB_SSL_MODE=REQUIRED`). | `SecurityConfig`, `application.yml` (perfil prod) |
| **A03 Inyección** | Consultas con JPA y parámetros, sin SQL armado con texto. Validación de entradas con Bean Validation. React escapa el contenido al mostrarlo. Análisis estático con Semgrep: 0 hallazgos. | Workflow `seguridad.yml` |
| **A04 Diseño inseguro** | Reglas de negocio solo en el backend. Especificación con escenarios de abuso (solicitud ajena, rol incorrecto, paso fuera de orden). Límite de evidencias por cantidad, tipo real y tamaño. | `specs/features`, `FlujoSolicitudApiTest` |
| **A05 Configuración insegura** | Cabeceras de seguridad (CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, HSTS). Errores sin trazas internas (Problem Details con `traceId`). En producción solo se exponen `health` y `prometheus` de Actuator. Contenedores sin usuario administrador. | `SeguridadApiTest.cabecerasDeSeguridad`, `nginx.conf`, `vercel.json`, `Dockerfile` |
| **A06 Componentes vulnerables** | Dependabot revisa Maven, npm y las acciones cada semana, con 7 días de espera antes de adoptar versiones nuevas. `npm audit` en cada Pull Request. Las acciones del pipeline están fijadas por commit. Se corrigió una vulnerabilidad moderada de DiceBear (inyección SVG). | `dependabot.yml`, `seguridad.yml` |
| **A07 Fallas de identificación y autenticación** | Bloqueo de 15 minutos tras 3 intentos fallidos por cuenta, más un límite de 10 peticiones por minuto y por IP en inicio de sesión, registro y recuperación (429). Mensaje de error que no revela si el correo existe. Verificación de correo obligatoria. Sesión de 8 horas en una cookie HttpOnly, Secure y SameSite=Strict. | `AutenticacionApiTest.bloqueoTrasTresIntentos`, `LimiteIntentosFilterTest` |
| **A08 Integridad de software y datos** | Pipeline que compila, prueba y construye las imágenes antes de desplegar; el despliegue solo ocurre si la CI de `main` pasa. Acciones fijadas por SHA. Migraciones versionadas con Flyway. Bloqueo optimista para que dos personas no sobrescriban el mismo cambio. | `ci.yml`, `cd.yml` |
| **A09 Fallas de registro y monitoreo** | Logs con identificador de correlación (`traceId`) en cada petición y en cada error. Auditoría de inicios de sesión, bloqueos y acciones administrativas. Métricas en Prometheus. | Módulo `auditoria`, `CorrelacionFilter` |
| **A10 Falsificación de peticiones del lado del servidor (SSRF)** | El backend no descarga recursos de direcciones que envía el usuario. Las evidencias se suben como archivos y se guardan con un nombre aleatorio. | Revisión de código |

## Protección CSRF

La sesión viaja en una cookie, así que se aplican dos defensas:

1. **Token CSRF:** el servidor entrega la cookie `XSRF-TOKEN` (legible por el frontend) y exige que cada petición que cambia datos la
   devuelva en la cabecera `X-XSRF-TOKEN`. Una página de otro sitio no puede leer esa cookie, por lo que no puede armar la cabecera.
2. **SameSite=Strict** en las cookies de sesión y del token: el navegador no las envía en peticiones que nacen en otro sitio.

Pruebas: `SeguridadApiTest.sinTokenCsrf` (403 sin token) y `SeguridadApiTest.tokenDesdeLaCookie` (el flujo del navegador funciona).

## Asistente con IA

- El modelo no tiene herramientas ni acceso a la base de datos: solo recibe un contexto que el servidor arma con los servicios
  de solicitudes y los permisos del usuario. Aunque alguien intente manipularlo con instrucciones en su mensaje, no puede ver
  datos ajenos ni cambiar nada (`AsistenteApiTest.noRevelaSolicitudesAjenas`).
- La clave del proveedor (`GEMINI_API_KEY`) vive solo en el servidor; el navegador nunca la recibe.
- Los enlaces de las respuestas los genera el servidor y son rutas internas; no se muestran direcciones que escriba el modelo.
- Límite de 20 mensajes por minuto por usuario y mensajes de hasta 500 caracteres. La conversación no se guarda.

## Secretos

Ningún secreto está en el código ni en el repositorio. En desarrollo se leen de `.env` (excluido por `.gitignore`; plantilla en
`.env.example`); en la nube se configuran en los paneles de Render y en los secretos de GitHub Actions.

# SIGSU-SM — Arquitectura

**Sistema Integral de Gestión de Servicios Universitarios – San Marcos**
Versión 1.0 · 23/10/2026 · Estado: propuesta para aprobación

Base: el enunciado del profesor (arquitectura React → API REST Spring Boot → MySQL, con CI/CD, Docker, cloud y observabilidad), el material del curso y `specs/vistas.md`.

---

## 1. Principios

1. **Un flujo, una fuente de verdad.** Las reglas de negocio (estados, transiciones, plazos y permisos) viven solo en el backend. El frontend las muestra y valida para orientar, pero nunca decide.
2. **Monolito modular.** Un solo backend desplegable, dividido en módulos por dominio (auth, solicitudes, catálogos…). Cada módulo tiene sus propias capas. Es más simple que los microservicios y está ordenado para crecer: un módulo se podría extraer después sin rehacer el resto.
3. **Los módulos se hablan por servicios y eventos, no por tablas.** Cuando una solicitud cambia de estado, el módulo de solicitudes publica un evento. Notificaciones, auditoría y, en el futuro, el asistente reaccionan a ese evento sin que solicitudes los conozca. Así un cambio en uno no rompe a los otros.
4. **Puntos de extensión explícitos** para lo que vendrá: canales de notificación, envío de correo, almacenamiento de archivos y el asistente. Cada uno es una interfaz con una implementación local hoy y otra de producción mañana.
5. **Configuración por entorno.** Nada sensible en el código: variables de entorno con perfiles `dev`, `test` y `prod`.

## 2. Vista general

```
 Navegador (React SPA)
   │  HTTPS · JSON · cookie HttpOnly con el JWT
   ▼
 API REST Spring Boot  /api/v1/...
   ├── auth            login, registro, verificación de correo, recuperación
   ├── usuarios        perfil, gestión de usuarios (admin)
   ├── catalogos       categorías, prioridades, estados, áreas, ubicaciones, configuración
   ├── solicitudes     registro, consulta, transiciones, comentarios, evidencias, seguimiento
   ├── indicadores     los 9 indicadores del dashboard, equipo
   ├── notificaciones  en la app + correo  (escucha eventos)
   ├── auditoria       acciones administrativas e ingresos  (escucha eventos)
   ├── asistente       chatbot de solo lectura que usa los mismos servicios (motor Gemini + modo guiado)
   └── comun           seguridad, errores, configuración, archivos, utilidades
   │
   ▼
 MySQL 8  (esquema versionado con Flyway)
 Archivos de evidencias: en MySQL (tabla archivo), porque el disco del servidor en la nube es temporal
 Correo: Mailpit en desarrollo  →  SMTP transaccional en producción
```

## 3. Tecnologías y versiones

| Capa | Tecnología | Por qué |
| --- | --- | --- |
| Frontend | React 19 + Vite, JavaScript (ES2022+) | Lo pide el enunciado; Vite da arranque rápido |
| Rutas | React Router 7 | Rutas por rol, protegidas, con migas de pan |
| Estilos | CSS propio con variables (tokens) en hojas por área (`tokens`, `base`, `ui`, `app`, `acceso`, `paginas`) | Demuestra lo enseñado (Flexbox, Grid, media queries, box model); el modo oscuro luego es solo otro juego de variables |
| Llamadas HTTP | `fetch` envuelto en un cliente propio | Lo enseñado en el curso: `response.ok`, `try/catch`, estados de carga |
| Gráficos | Recharts | Indicadores del dashboard |
| Iconos y avatares | lucide-react · DiceBear (generado en el navegador, sin servicios externos) | Iconos consistentes; avatares de dibujo |
| Tipografía | Plus Jakarta Sans (servida localmente) | La estética de la referencia 4 |
| Backend | Java 21 + Spring Boot 4.1 | Lo pide el enunciado |
| Web y validación | Spring Web MVC + Bean Validation | Controladores, DTO, validaciones |
| Seguridad | Spring Security + JWT (OAuth2 Resource Server, firma HS256) + BCrypt | Sin librerías de terceros para el token |
| Persistencia | Spring Data JPA (Hibernate) + MySQL 8 + Flyway | CRUD, relaciones, migraciones versionadas |
| Documentación API | springdoc-openapi (Swagger UI) | "API documentada" |
| Observabilidad | Actuator + Micrometer/Prometheus, logs con id de correlación; OpenTelemetry en Fase IV | Logs, métricas y trazas |
| Pruebas | JUnit 5, Mockito, MockMvc, Testcontainers · Vitest + Testing Library · Playwright · k6 | Unitarias, integración, API, E2E y carga |
| Infraestructura | Docker + docker-compose, GitHub Actions | Ambientes y CI/CD |

## 4. Estructura del repositorio

```
taller_web/
├── backend/                 Spring Boot (Maven wrapper)
├── frontend/                React + Vite
├── specs/                   especificaciones (vistas, arquitectura, diseño, épicas, HU, BDD)
├── docker-compose.yml       MySQL + Mailpit para desarrollo
├── infra/                   configuración de Prometheus, k6, etc. (Fase 6)
├── .github/workflows/       pipeline CI/CD
├── .env.example             variables de entorno (sin valores reales)
└── CLAUDE.md
```

### 4.1 Backend: módulos con capas dentro

Paquete base `pe.edu.unmsm.sigsu`. Cada módulo repite la misma estructura, así cualquier integrante sabe dónde está cada cosa:

```
solicitudes/
├── api/          SolicitudController, DTO de entrada y salida (records)
├── aplicacion/   SolicitudService, TransicionService, reglas de negocio
├── dominio/      entidades JPA, EstadoSolicitud, MaquinaEstados, eventos
└── datos/        repositorios Spring Data
```

Reglas de dependencia:
- `api` → `aplicacion` → `dominio` ← `datos`. Un controlador nunca usa un repositorio directamente.
- **Las entidades JPA nunca salen por la API**: siempre DTO, con mappers explícitos.
- Un módulo solo usa los **servicios** públicos de otro, nunca sus repositorios.
- Los efectos secundarios (notificar, auditar) van por **eventos de dominio** (`SolicitudRegistrada`, `EstadoCambiado`, `ComentarioAgregado`…), publicados después de confirmar la transacción.

`comun/` contiene: configuración de seguridad, el filtro del id de correlación, el manejo global de errores, `AlmacenamientoArchivos` (interfaz) y utilidades de fechas (zona horaria America/Lima).

### 4.2 Frontend: por funcionalidad

```
src/
├── app/            router, proveedores (sesión, notificaciones), layouts
│   └── layouts/    AuthLayout · PortalLayout (solicitante) · WorkspaceLayout (personal)
├── api/            cliente fetch + un archivo por módulo (auth.js, solicitudes.js…)
├── features/       auth · solicitudes · bandeja · gestion · dashboard · admin · notificaciones · perfil · asistente
│   └── <feature>/  páginas, componentes y hooks propios
├── components/ui/  Button, Input, Select, Card, Badge, Avatar, Timeline, Table, Stepper,
│                   SegmentedControl, EmptyState, Skeleton, Modal, Toast, GlassPanel…
├── hooks/          useAuth, useFetch, useDebounce…
├── utils/          validaciones, fechas, formatos
└── styles/         tokens.css (colores, tipografía, espacios, sombras, vidrio) · global.css
```

Reglas:
- Las páginas no llaman a `fetch` directamente: usan el módulo de `api/` mediante hooks.
- Los componentes de `ui/` no conocen el dominio; solo reciben props. Se reutilizan en todas las vistas.
- Los permisos en la UI solo ocultan lo que no corresponde; la seguridad real está en el backend.

## 5. Modelo de datos

```
usuario ── rol (SOLICITANTE | TECNICO | SUPERVISOR | ADMINISTRADOR)
   │        tipo_solicitante (ESTUDIANTE | DOCENTE | PERSONAL_ADMINISTRATIVO)
   │        avatar_semilla, estado_cuenta, correo_verificado, intentos_fallidos, bloqueado_hasta
   ├── usuario_area ── area ── categoria (tipo SERVICIO | CONSULTA, prioridad por defecto)
   │
solicitud ── solicitante, categoria, ubicacion (ambiente), prioridad, tecnico
   │         codigo único SOL-AAAA-NNNNNN, estado, fecha_limite, impide_uso,
   │         duplicada_de, calificacion, reaperturas, version (bloqueo optimista)
   ├── historial_estado   (estado anterior → nuevo, usuario, fecha, motivo)
   ├── comentario         (autor, texto, interno sí/no)
   ├── evidencia          (nombre original, ruta interna, tipo, tamaño, autor)
   └── seguidor           (usuarios que siguen una solicitud por el aviso de duplicado)

ubicacion (árbol: sede → edificio → piso → ambiente)
prioridad (nombre, color, plazo_horas, orden)
estado_config (los 6 estados fijos: nombre visible, descripción, color)
notificacion · auditoria · token (verificación de correo y recuperación) · configuracion (clave-valor)
```

- **Desactivar, no borrar**: lo que ya se usó en una solicitud no se elimina.
- **Bloqueo optimista** (`version`) en la solicitud, para que dos personas no la cambien a la vez sin enterarse (409).
- Índices sobre estado, técnico, solicitante, fecha_limite y ubicación + categoría (detección de duplicados).

## 6. Reglas de negocio centrales

### 6.1 Máquina de estados

Los 6 estados del enunciado. Las transiciones permitidas están en una sola tabla del dominio (`MaquinaEstados`); cualquier otra transición responde **409** con un mensaje claro.

| De | A | Rol | Requisito |
| --- | --- | --- | --- |
| Registrada | En evaluación | Supervisor del área | — |
| En evaluación | Asignada | Supervisor del área | Prioridad y técnico del área |
| En evaluación | Cerrada | Supervisor del área | Motivo: duplicada (código original) o improcedente |
| Asignada | En atención | Técnico asignado | — |
| Asignada | En evaluación | Técnico asignado | Motivo (devolución) |
| En atención | Resuelta | Técnico asignado | Nota de solución ≥ 20 caracteres |
| Resuelta | Cerrada | Solicitante o sistema | Confirmación, o 3 días hábiles (lun–vie) sin respuesta |
| Resuelta | En atención | Solicitante | Motivo; cuenta como reapertura |

Cada transición escribe en `historial_estado` y publica `EstadoCambiado`.

### 6.2 Plazos e indicadores

- `fecha_limite = fecha_registro + plazo_horas` de la prioridad, en **horas corridas**. Si el supervisor cambia la prioridad, se recalcula.
- **Vencida** = pendiente con la fecha límite ya pasada. **Por vencer** = le queda menos del 20 % del plazo.
- **Tiempo de atención** = desde el registro hasta la **última** solución; las reaperturas se cuentan aparte.
- **Funciones inteligentes** (lo que justifica el nombre del título oficial): prioridad sugerida, detección de duplicados, técnico sugerido por menor carga, alertas de vencimiento y cierre automático. Además, el asistente conversacional queda preparado.

## 7. API REST

Prefijo `/api/v1`. Recursos en plural, filtros y paginación por query (`?estado=&page=&size=&sort=`). Errores en formato **Problem Details** (RFC 9457), con mensaje para el usuario, errores por campo y el id de correlación.

| Recurso | Endpoints principales |
| --- | --- |
| Autenticación | `POST /auth/login` · `POST /auth/logout` · `POST /auth/registro` · `POST /auth/verificar-correo` · `POST /auth/recuperar` · `POST /auth/restablecer` · `GET /auth/sesion` |
| Perfil | `GET/PATCH /perfil` · `PUT /perfil/contrasena` · `PUT /perfil/avatar` |
| Solicitudes | `GET/POST /solicitudes` · `GET /solicitudes/{codigo}` · `GET /solicitudes/posibles-duplicados?ubicacion=&categoria=` |
| Transiciones | `POST /solicitudes/{codigo}/transiciones` con `{accion, motivo, …}`: evaluar, asignar, iniciar, devolver, resolver, confirmar, rechazar, cerrar |
| Gestión | `PATCH /solicitudes/{codigo}/prioridad` · `PATCH /solicitudes/{codigo}/tecnico` |
| Conversación | `GET/POST /solicitudes/{codigo}/comentarios` · `GET/POST /solicitudes/{codigo}/evidencias` · `GET /evidencias/{id}` |
| Seguimiento | `POST/DELETE /solicitudes/{codigo}/seguidores` |
| Indicadores | `GET /indicadores?desde=&hasta=&area=&categoria=&tipoSolicitante=` · `GET /indicadores/equipo` |
| Notificaciones | `GET /notificaciones` · `PATCH /notificaciones/{id}/leida` · `POST /notificaciones/leer-todas` |
| Catálogos | `/categorias` · `/prioridades` · `/estados` · `/areas` · `/ubicaciones` (GET público autenticado; escritura solo admin) |
| Administración | `/admin/usuarios` · `/admin/roles` (lectura) · `/admin/configuracion` · `/admin/auditoria` |
| Asistente | `POST /asistente/mensajes` |

Códigos HTTP: 200, 201 (con `Location`), 204, 400 (validación), 401, 403, 404 (también para solicitudes ajenas, para no confirmar que existen), 409 (transición inválida, duplicado o conflicto de versión), 413 (archivo grande), 415 (tipo de archivo), 423 (cuenta bloqueada), 429 (demasiados intentos) y 500.

## 8. Seguridad (OWASP)

- **JWT** firmado (HS256, con la clave en una variable de entorno), de 8 horas, enviado en una **cookie `HttpOnly`, `Secure` y `SameSite=Strict`**. JavaScript no puede leerlo, lo que protege contra XSS.
- **CSRF:** token en la cookie `XSRF-TOKEN` que el frontend devuelve en la cabecera `X-XSRF-TOKEN`, además de `SameSite=Strict` y CORS limitado al frontend.
- **Contraseñas** con BCrypt, mínimo 8 caracteres. Tras 3 intentos fallidos, la cuenta se bloquea 15 minutos. El mensaje de error es el mismo exista o no el correo.
- **Verificación de correo** obligatoria antes del primer ingreso: token de un solo uso, válido 24 h. La recuperación de contraseña usa un token de 30 minutos.
- **Autorización** en dos niveles: por rol en la ruta (`@PreAuthorize`) y por propiedad en el servicio (es dueño, es el técnico asignado, es supervisor del área).
- **Evidencias:** se valida el tipo real (no solo la extensión) y el tamaño, se guardan con un nombre aleatorio fuera de la carpeta pública y se sirven solo a quien puede ver la solicitud.
- **Límite de intentos por IP** (10 por minuto) en inicio de sesión, registro y recuperación: responde 429.
- CORS limitado al origen del frontend; cabeceras de seguridad (CSP, HSTS, X-Frame-Options, nosniff); errores sin trazas internas; los eventos de seguridad quedan en auditoría.
- Revisión completa del OWASP Top 10 en `specs/seguridad/OWASP.md`.

## 9. Preparado para el futuro

| Lo que vendrá | Qué deja listo la arquitectura hoy |
| --- | --- |
| **Asistente con más alcance** (crear una solicitud conversando) | Ya existe el módulo `asistente` (HU-40): arma el contexto con los **mismos servicios** de solicitudes y el rol del usuario, así que no salta permisos; la interfaz `MotorAsistente` permite cambiar de proveedor de IA (hoy Gemini, con un modo guiado de respaldo). La clave va en `GEMINI_API_KEY`, solo en el servidor. El siguiente paso sería prellenar el formulario de registro desde la conversación. |
| **Más canales** (WhatsApp, push) | `CanalNotificacion` es una interfaz; hoy existen `CanalEnApp` y `CanalCorreo` |
| **Correo real** | `EmailSender`: Mailpit (SMTP) en desarrollo; API HTTPS de Brevo en producción (`BrevoApiEmailSender`, porque el plan gratuito de Render bloquea los puertos SMTP) |
| **Archivos en la nube** | `AlmacenamientoArchivos`: hoy disco local, mañana S3 o equivalente |
| **Modo oscuro** | Todos los colores son variables en `tokens.css`; basta con un segundo juego |
| **Despliegue en la nube** | Imágenes Docker y configuración por variables; perfiles `dev`, `test` y `prod` |
| **Escalar** | Backend sin estado (JWT): se pueden levantar varias instancias detrás de un balanceador o API Gateway |

## 10. Ambientes

| Ambiente | Cómo se levanta | Base de datos | Correo |
| --- | --- | --- | --- |
| Desarrollo | `docker compose up` (MySQL + Mailpit) + `./mvnw spring-boot:run` + `npm run dev` | MySQL en Docker (o el MySQL local) | Mailpit (http://localhost:8025) |
| Prueba | Pipeline de CI (perfil `test`) | MySQL 8.4 temporal con Testcontainers | Simulado |
| Producción | Imágenes Docker en la nube (perfiles `prod` y `demo`) | MySQL administrado (Aiven) | API de Brevo (HTTPS) |
| Sistema completo en local | `docker compose --profile app up -d --build` → http://localhost:8081 | MySQL del compose | Mailpit |

### 10.1 Plataforma de despliegue (decisión aprobada)

| Pieza | Servicio | Motivo |
| --- | --- | --- |
| Frontend | Vercel (`*.vercel.app`, link oficial) | Gratis, despliegue automático desde GitHub, HTTPS incluido |
| Backend | Render, servicio web con la imagen Docker | Gratis y sin tarjeta; se suspende tras 15 min sin uso (la primera carga tarda unos 50 s) |
| Base de datos | Aiven for MySQL (plan gratuito) | MySQL administrado compatible con Flyway |
| Correo | Brevo, API transaccional por HTTPS (300 correos al día) | Correos reales a las cuentas @unmsm.edu.pe |

Vercel reenvía `/api/*` al backend (rewrite). Así navegador, frontend y API comparten el mismo origen y la cookie de sesión
mantiene `SameSite=Strict` sin abrir CORS. Los secretos (JWT, base de datos, SMTP) se configuran en los paneles de Render
y de Aiven, nunca en el repositorio.

## 11. Fases de construcción

Ordenadas para tener cuanto antes el flujo de punta a punta que pide el enunciado (login → registrar → guardar en MySQL → consultar → cambiar estado). Cada fase termina con algo que funciona y se puede mostrar.

| Fase | Contenido | Vistas | Resultado |
| --- | --- | --- | --- |
| **0. Base** | Repo, Git, backend y frontend en marcha, MySQL y Flyway con datos iniciales, tokens de diseño, layouts y componentes UI base | — | Las dos apps arrancan y se comunican |
| **1. Acceso** | Login, registro, verificación de correo, recuperación de contraseña, sesión por rol y perfil | C-01 a C-04, C-06 | Cada rol entra a su espacio |
| **2. Solicitar** | Registrar solicitud en 3 pasos (categorías, ubicación en cascada, evidencias, aviso de duplicado), código único, mis solicitudes, detalle con línea de tiempo | S-01 a S-05 | El solicitante registra y sigue sus solicitudes |
| **3. Atender** | Por evaluar, evaluar y asignar, bandeja del técnico, atender, resolver, confirmar o rechazar, comentarios internos y públicos, notificaciones en la app y por correo | U-02, U-03, U-05, T-01 a T-03, C-05 | **MVP: el flujo completo de 6 estados** |
| **4. Medir** | Dashboard con los 9 indicadores, seguimiento con filtros en la URL, equipo, exportar a CSV | U-01, U-04, U-06 | El supervisor mide y decide |
| **5. Administrar** | Usuarios, roles, categorías, prioridades, estados, áreas, ubicaciones, configuración y auditoría | A-01 a A-10 | Módulo 5 completo |
| **6. Calidad y entrega** | Pruebas (unitarias, integración, API, E2E, carga), SAST/DAST, CI/CD, despliegue en la nube, observabilidad, modo oscuro y asistente | — | Release candidate y final |

Las fases 0 a 3 forman el **MVP de la semana 10**; las fases 4 y 5 completan los cinco módulos; la fase 6 corresponde a las Fases III y IV del enunciado. Las pruebas unitarias y de API de cada módulo se escriben dentro de su fase, no al final.

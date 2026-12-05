# SIGSU-SM

**Sistema Integral de Gestión de Servicios Universitarios – San Marcos.** Aplicación web para registrar, priorizar,
atender y monitorear las solicitudes de servicios (mantenimiento, soporte informático, reservas de ambientes, trámites)
que hacen estudiantes, docentes y personal administrativo de la UNMSM.

Proyecto del curso *Taller de construcción de software web* (UNMSM).

- **En línea:** https://sigsu-sm.vercel.app (la primera carga puede tardar unos 50 s mientras el servidor despierta)
- **Documentación de la API:** `/swagger-ui.html` del backend

## Qué hace

| Rol | Puede |
|---|---|
| Solicitante (estudiante, docente, administrativo) | Registrar solicitudes en 3 pasos o contándolas con sus palabras ("Completar por mí"), adjuntar evidencias, seguir su avance, comentar, confirmar y calificar la solución |
| Técnico | Ver su bandeja ordenada por fecha límite, iniciar la atención, comentar y registrar la solución |
| Supervisor | Evaluar, asignar y reasignar; ver el dashboard con 9 indicadores, el seguimiento (exportable a CSV) y la carga del equipo |
| Administrador | Gestionar usuarios, categorías, prioridades y plazos, estados, áreas, ubicaciones, configuración y auditoría |

Las fallas que detienen una clase (proyector, red, luz) pasan a **Urgente (2 h)** y se asignan solas al técnico con
menos carga. Un **asistente** responde dudas sobre las solicitudes del usuario.

## Tecnologías

React 19 + Vite · Spring Boot 4 (Java 21) · MySQL 8 · Docker · GitHub Actions (CI/CD) · OpenTelemetry, Prometheus y Jaeger.
Producción: Vercel (frontend) + Render (backend) + Aiven (MySQL) + Brevo (correo).

## Levantar el proyecto en local

Requisitos: Java 21, Node 24 y Docker.

```bash
cp .env.example .env                       # completa las contraseñas (DB_PASSWORD, JWT_SECRET, DEMO_PASSWORD…)
docker compose up -d                       # MySQL (puerto 3307) y Mailpit, el correo de prueba: http://localhost:8025
cd backend && ./mvnw spring-boot:run       # API en http://localhost:8080
cd frontend && npm install && npm run dev  # aplicación en http://localhost:5173
```

Al arrancar por primera vez se crean las cuentas y las solicitudes de demostración. Todas las cuentas demo usan la
contraseña de `DEMO_PASSWORD`:

| Rol | Correo |
|---|---|
| Administrador | `admin@unmsm.edu.pe` |
| Supervisor | `jorge.salazar@unmsm.edu.pe` · `carmen.rojas@unmsm.edu.pe` |
| Técnico | `ana.torres@unmsm.edu.pe` · `diego.mendoza@unmsm.edu.pe` · `luis.quispe@unmsm.edu.pe` |
| Solicitante | `martin.paredes@unmsm.edu.pe` (docente) · `valeria.castro@unmsm.edu.pe` (estudiante) |

Para volver a generar las solicitudes de demostración con fechas actuales, define `APP_DEMO_REGENERAR` con un valor
nuevo (por ejemplo, la fecha) y reinicia el backend.

**Todo con Docker** (sin instalar Java ni Node): `docker compose --profile app up -d --build` → http://localhost:8081

## Pruebas

```bash
cd backend && ./mvnw verify   # 69 pruebas unitarias, de integración y de API (usa Docker para un MySQL temporal)
cd frontend && npm test       # 37 pruebas de componentes y validaciones
```

Pruebas de carga (k6), seguridad (OWASP ZAP) y observabilidad: `specs/pruebas/README.md` y `specs/observabilidad/README.md`.

## Estructura

```
backend/    API REST por capas (controlador → servicio → repositorio), un módulo por dominio; migraciones Flyway
frontend/   React: vistas por funcionalidad, componentes reutilizables y estilos con tokens
specs/      arquitectura, historias de usuario y escenarios BDD (features/), seguridad, pruebas y generadores de documentos
infra/      configuración de observabilidad (Prometheus, alertas)
pruebas/    pruebas de carga y resultados
.github/    CI (pruebas y análisis), CD (despliegue en Render) y seguridad (Semgrep, Dependabot)
```

La especificación se escribe antes que el código: cada funcionalidad tiene su historia (`HU-xx`) y sus escenarios
Dado/Cuando/Entonces en `specs/features/`, y sus pruebas automatizadas.

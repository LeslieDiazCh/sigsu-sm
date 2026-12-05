# SIGSU-SM

### 🔗 https://sigsu-sm.vercel.app

*Sistema Integral de Gestión de Servicios Universitarios – San Marcos* · Taller de construcción de software web, UNMSM

![SIGSU-SM: inicio de sesión y dashboard](specs/imagenes/portada.png)

Un solo canal para que estudiantes, docentes y personal administrativo **registren** sus pedidos de servicio
(mantenimiento, soporte informático, reservas, trámites), y para que la universidad los **priorice, atienda y mida**.

- **Registro en segundos:** se cuenta el problema con palabras propias y la IA llena la categoría, el ambiente y la urgencia.
- **Urgencias al instante:** una falla que detiene una clase pasa a Urgente (2 h) y se asigna sola al técnico con menos carga.
- **Seguimiento completo:** 6 estados, línea de tiempo, comentarios y avisos en la app y por correo.
- **Decisiones con datos:** dashboard con 9 indicadores, seguimiento exportable y auditoría de cada cambio.

## Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | React 19 + Vite · publicado en **Vercel** |
| Backend | API REST con Spring Boot 4 (Java 21) · publicado en **Render** |
| Base de datos | MySQL 8 · **Aiven** |
| Integraciones | Correo con **Brevo** · IA con **Gemini** · documentación de la API con Swagger |
| Calidad y operación | Docker · GitHub Actions (CI/CD, Semgrep) · OpenTelemetry, Prometheus y Jaeger · k6 y OWASP ZAP |

## Usuarios de prueba

| Rol | Correo | Qué ver |
|---|---|---|
| Solicitante (docente) | `martin.paredes@unmsm.edu.pe` | Registrar solicitud, Mis solicitudes |
| Técnico | `ana.torres@unmsm.edu.pe` | Mi bandeja |
| Supervisor | `jorge.salazar@unmsm.edu.pe` | Por evaluar, Dashboard, Seguimiento |
| Administrador | `admin@unmsm.edu.pe` | Usuarios, Categorías, Auditoría |

La contraseña la entrega el equipo: no se publica aquí porque da acceso de administrador al sistema en línea.

## Levantarlo en tu PC

Requisitos: **Java 21, Node 24 y Docker**.

```bash
cp .env.example .env                       # completa las contraseñas
docker compose up -d                       # MySQL y Mailpit (correo de prueba: http://localhost:8025)
cd backend && ./mvnw spring-boot:run       # API: http://localhost:8080
cd frontend && npm install && npm run dev  # app: http://localhost:5173
```

La primera vez se crean solas las cuentas de prueba (con la contraseña de `DEMO_PASSWORD`) y unas 160 solicitudes de ejemplo.
Sin instalar Java ni Node: `docker compose --profile app up -d --build` → http://localhost:8081

**Pruebas:** `cd backend && ./mvnw verify` (69) · `cd frontend && npm test` (37)

## Estructura

```
backend/     API REST por capas (controlador → servicio → repositorio) y migraciones de la base de datos
frontend/    aplicación React: vistas, componentes y estilos
specs/       arquitectura, historias de usuario, escenarios BDD (features/), seguridad, pruebas y generadores de documentos
infra/       observabilidad (Prometheus y alertas)
pruebas/     pruebas de carga y de seguridad, con sus resultados
.github/     integración y despliegue continuos
```

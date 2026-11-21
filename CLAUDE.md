# CLAUDE.md

Proyecto del curso **Taller de construcción de software web** (UNMSM): **Sistema Web Inteligente para la Gestión Integral de Servicios Universitarios**. Es una aplicación full-stack para registrar, gestionar, priorizar, atender y monitorear solicitudes de servicios (mantenimiento, soporte informático, reservas de ambientes, etc.) hechas por estudiantes, docentes y personal administrativo.

## Fuentes de verdad

1. `Proyecto - Taller de construccion de software web (1).pdf`: enunciado del profesor. **Manda sobre todo lo demás.**
2. PDFs de material del profesor (lo enseñado debe verse aplicado):
   - `Desarrollo web moderno (1).pdf`
   - `Desarrollo dirigido por especificaciones (1).pdf`
   - `INTERFAZ DE USUARIO WEB (1).pdf`
   - `JAVASCRIPT Y FUNDAMENTOS DE FRONTEND (1).pdf`
3. `ESPECIFICACIONES-PROYECTO.md`: resumen del enunciado con lista de comprobación.

**Ignora la carpeta `documentacion/`**: es material anterior y no es fuente para este desarrollo, salvo que el usuario la pida.

## Skill del proyecto

Usa siempre el skill **`proyecto-taller-web`** (`.claude/skills/proyecto-taller-web/`). Contiene los requisitos del enunciado y las reglas del material del profesor, organizados por tema (especificación, UI/UX, JavaScript/React, ingeniería). Su "definición de terminado" aplica a cada funcionalidad.

## Stack (fijado por el enunciado)

- **Frontend:** React + JavaScript moderno
- **Backend:** API REST con Spring Boot por capas (controller → service → repository, DTO, Bean Validation)
- **Base de datos:** MySQL
- **Alrededor:** Git con ramas, Docker, CI/CD, cloud y observabilidad (logs, métricas, trazas)

Entorno local disponible: Java 21, Node 24, MySQL 8, Docker y Git. Maven no está instalado de forma global: usa el wrapper `./mvnw`.

## Nombre y diseño

- Nombre: **SIGSU-SM** (Sistema Integral de Gestión de Servicios Universitarios – San Marcos).
- Diseño: elementos estilo "Jiron" (tarjetas de color con degradado, píldoras segmentadas, avatares), fondo lavanda con brillos,
  sidebar de vidrio, tipografía Plus Jakarta Sans, tarjetas blancas nítidas, login con panel violeta inclinado.
  Todos los valores están en `frontend/src/styles/tokens.css` (modo oscuro = otro juego de tokens, pendiente).
- Avatares de dibujo DiceBear: se asigna uno al azar al registrarse y se cambia en Mi perfil. No se pide ni se infiere el género.

## Estructura

```
backend/   Spring Boot 4.1 (Java 21). Paquete pe.edu.unmsm.sigsu, un módulo por dominio:
           auth · usuarios · catalogos · solicitudes · notificaciones · indicadores · auditoria · asistente · comun
           Cada módulo: api (controladores + DTO) → aplicacion (servicios) → dominio (entidades) ← datos (repositorios)
           Migraciones Flyway en src/main/resources/db/migration
frontend/  React 19 + Vite. src/app (router, sesión, layouts) · src/api (cliente fetch) · src/features (por vista)
           · src/components/ui (componentes reutilizables) · src/styles (tokens y estilos)
specs/     arquitectura.md (decisiones y fases); aquí van épicas, HU y escenarios BDD
docker-compose.yml  MySQL 8.4 (puerto 3307) + Mailpit (correo de prueba, http://localhost:8025)
.env       variables locales (no se sube); plantilla en .env.example
```

## Cómo levantar el entorno

1. `docker compose up -d` (desde la raíz)
2. `cd backend && ./mvnw spring-boot:run` → API en http://localhost:8080 (Swagger: /swagger-ui.html)
3. `cd frontend && npm run dev` → http://localhost:5173
4. Cuentas demo (perfil dev): ver el login; contraseña = `DEMO_PASSWORD` del `.env`.

Al recompilar con el backend corriendo, DevTools lo reinicia; si falla con `ClassNotFoundException`, reinícialo a mano.
Detén el backend antes de `./mvnw test` o `verify` (recompilan y DevTools lo reinicia mal).

Pruebas: `cd backend && ./mvnw verify` (necesita Docker: MySQL temporal con Testcontainers) · `cd frontend && npm test`.
Vitest falla desde Git Bash por la letra de unidad en minúscula; córrelo desde PowerShell o el terminal de VS Code.

## Estado actual

- [x] Skill del proyecto, arquitectura (`specs/arquitectura.md`) y diseño
- [x] Fase 0 Base · Fase 1 Acceso · Fase 2 Solicitar · Fase 3 Atender (MVP: flujo completo de 6 estados, probado de punta a punta)
- [x] Fase 4 Medir: dashboard con los 9 indicadores, seguimiento, equipo, exportar CSV
- [x] Fase 5 Administrar (A-01 a A-10): usuarios con contraseña temporal obligatoria de cambiar, roles (matriz de solo lectura),
      categorías, prioridades, estados (solo presentación), áreas, ubicaciones en árbol, configuración y auditoría
- [x] Especificación funcional: `specs/documentos/ESP-01…08` (.docx), `specs/features/*.feature` (62 escenarios),
      generados desde `specs/generador/datos-*.mjs` con `npm run generar`. Observaciones en `specs/notas/NOTA-NN_*.md`
      (los documentos van limpios: sin colores, sin encabezado ni pie, sin comentarios)
- [x] Documentación del proyecto de la Fase I: `specs/documentos/PRY-01…06` (proyecto, arquitectura, vistas, wireframes y
      mockups, prototipo y evidencia, registro de uso de IA). Capturas con `npm run capturas`; todo con `npm run generar`
- [x] Fase III, pasos 1 a 4: pruebas automatizadas (47 backend + 28 frontend, `specs/pruebas/README.md`), Docker de la app y
      3 ambientes (`docker compose --profile app up -d --build` → http://localhost:8081), CI/CD en `.github/workflows`
      (ci, cd, seguridad), token CSRF, límite de intentos por IP, cabeceras de seguridad, Semgrep y Dependabot
      (`specs/seguridad/OWASP.md`). Plataforma aprobada: Vercel + Render + Aiven + Brevo (`specs/arquitectura.md` §10.1)
- [x] Pulido final: tablas como fichas en celular (`useTablasApilables`), columna de acción fija, auditoría visual con
      `node specs/generador/auditoria-vistas.mjs <carpeta> <clave>`. Alertas de vencimiento y reapertura por correo (HU-25, HU-26)
- [x] Asistente (HU-40): módulo `asistente` (motor Gemini con `GEMINI_API_KEY` + modo guiado de respaldo), panel flotante en
      `frontend/src/features/asistente`. Pruebas: 69 backend + 37 frontend
- [x] Urgencias: prioridad Urgente de 2 h (V5 y V6; "impide usar" sube un nivel), asignación inmediata al técnico con menos
      carga (HU-41) y "Completar por mí" con IA o palabras clave en el registro (HU-42, `POST /asistente/clasificar`)
- [x] Datos de demostración coherentes por categoría (`backend/.../demo/`): 12 semanas de historial y un lote "de hoy" con
      comentarios, urgencias y avisos. Para regenerarlos (borra las solicitudes): `APP_DEMO_REGENERAR=<valor nuevo>` y reiniciar
- [x] Producción en línea: https://sigsu-sm.vercel.app (Render + Aiven + Brevo por API HTTPS). Evidencias en MySQL
      (tabla `archivo`, V3). Ubicaciones reales de la FISI: pabellón antiguo (AP), nuevo (NP) y áreas comunes (V4)
- [x] Fase IV (parte técnica): trazas OpenTelemetry → Jaeger, métricas de negocio y 5 alertas en Prometheus
      (`docker compose --profile observabilidad up -d`, `specs/observabilidad/README.md`), carga y estrés con k6
      (`pruebas/carga/carga.js`), DAST con OWASP ZAP (0 fallas). Resultados en `pruebas/resultados/` y `specs/pruebas/README.md`
- [ ] Fase III, pasos 5 y 6: despliegue en la nube (link oficial) y documentación de la fase
- [ ] Documentos finales: informe de pruebas, manual de usuario, manual técnico, informe y presentación de las Fases III y IV
- [ ] Opcional: modo oscuro

## Forma de trabajo

- **Especificación primero:** ninguna funcionalidad se programa sin su historia (`HU-xx`) y sus escenarios Dado/Cuando/Entonces. Los cambios a historias aprobadas se proponen antes de implementarse (Proponer → Aprobar → Implementar → Archivar).
- **Decisiones de arquitectura y de diseño:** se presentan al usuario y se aprueban antes de implementarse.
- **Validar en el cliente y en el servidor**; la autorización por rol se aplica en el backend.
- **Sin secretos en el código:** variables de entorno y `.env.example`.
- **La interfaz está en español** y usa el lenguaje del usuario, no términos técnicos.
- Cada uso significativo de IA se anota en el registro de uso de IA (herramienta, prompt, resultado, ¿se utilizó?, validación, modificaciones, responsable).
- **Comunicación con el usuario en español.**

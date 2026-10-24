# Enunciado del profesor

Fuente: `Proyecto - Taller de construccion de software web (1).pdf`. Título oficial: **"Sistema Web Inteligente para la Gestión Integral de Servicios Universitarios"**. Duración: 16 semanas.

## Contenido

1. Idea y problema
2. Arquitectura esperada
3. Funcionalidades mínimas (5 módulos)
4. Fases y entregas
5. Sustentación final
6. Lista de comprobación

---

## 1. Idea y problema

Aplicación web moderna full-stack para que una universidad gestione solicitudes de servicios hechas por **estudiantes, docentes y personal administrativo**. Ejemplos de lo que puede gestionar: mantenimiento, incidencias de infraestructura, soporte informático, solicitudes administrativas, reservas de ambientes, seguimiento de requerimientos, asignación de responsables, estados y prioridades, notificaciones e indicadores de atención.

Problema actual: las solicitudes llegan por correo, formularios, llamadas o sistemas separados, lo que provoca pérdida o duplicación, falta de seguimiento y de trazabilidad, no saber quién es el responsable, poca información sobre tiempos de atención y falta de indicadores para medir la calidad y decidir.

Objetivo: **registrar, gestionar, priorizar, atender y monitorear** solicitudes, garantizando **usabilidad, seguridad, calidad, rendimiento y disponibilidad**.

El alcance debe ser amplio pero **viable en 16 semanas**.

## 2. Arquitectura esperada

```
Usuarios → React (frontend) → HTTPS → API REST Spring Boot → MySQL
Alrededor: CI/CD · Git · Docker · Cloud
           Logs · Métricas · Trazas (observabilidad)
```

Accesible desde Internet o desde una infraestructura de demostración.

## 3. Funcionalidades mínimas

### Módulo 1. Autenticación
- Inicio de sesión y registro de usuarios
- JWT o sesión
- Recuperación o cambio de contraseña (si hay capacidad)
- Gestión de roles

| Rol | Funciones |
| --- | --- |
| Estudiante | Registrar consultas y solicitudes |
| Técnico | Atender solicitudes asignadas |
| Supervisor | Asignar, priorizar y supervisar |
| Administrador | Gestionar usuarios, categorías y configuración |

Nota: el enunciado menciona también a docentes y personal administrativo como solicitantes. Hay que decidir cómo encajan en los roles (por ejemplo, un rol "Solicitante" con tipo estudiante/docente/administrativo) y dejarlo escrito en las specs.

### Módulo 2. Registro de solicitudes
Cada solicitud contiene: **código, usuario, categoría, descripción, ubicación, prioridad, fecha, estado, responsable, evidencias y comentarios**.

### Módulo 3. Gestión de solicitudes
Estados en este orden:

**Registrada → En evaluación → Asignada → En atención → Resuelta → Cerrada**

Cada transición debe quedar registrada (quién, cuándo, de qué estado a cuál) porque la trazabilidad es parte del problema que se resuelve.

### Módulo 4. Dashboard
Indicadores: solicitudes registradas, pendientes, atendidas, por categoría, por prioridad, tiempo promedio de atención, porcentaje de resueltas, vencidas y por responsable.

"Vencida" exige definir un plazo (por ejemplo, por prioridad). Esa regla de negocio va en las specs.

### Módulo 5. Administración
Usuarios, roles, categorías, prioridades, estados y áreas responsables.

## 4. Fases y entregas

### Fase I: análisis, especificación y prototipo
- **Planteamiento:** problema, usuarios y actores, alcance, objetivos, requerimientos iniciales, arquitectura preliminar y uso responsable de IA.
- **Documento del proyecto:** problema, objetivos, actores, alcance y arquitectura preliminar.
- **Especificaciones:** épicas, historias, división de historias, tareas, criterios de aceptación, specs y escenarios BDD.
- **UI/UX:** wireframes, mockups, prototipo, HTML/DOM, CSS, diseño responsive, usabilidad y UX.
- **JavaScript:** JS moderno, formularios, validaciones, eventos, manipulación del DOM, fetch y primera interacción con APIs simuladas.
- **Orden de presentación:** problema, justificación, usuarios, alcance, requerimientos, épicas, historias, criterios de aceptación, arquitectura preliminar, wireframes/mockups, prototipo y evidencia del primer desarrollo.
- **Producto:** diseño y especificación.

### Fase II: construcción full stack
- **React:** componentes, props, state, eventos, listas, renderizado condicional y componentes reutilizables.
- **Spring Boot:** controladores, servicios, DTO, validaciones, arquitectura por capas y conexión a MySQL.
- **Persistencia e integración:** CRUD, relaciones, GET/POST/PUT/DELETE, fetch, manejo de estado, cookies y LocalStorage/SessionStorage.
- **Integración obligatoria:** React ↔ API REST ↔ Spring Boot ↔ MySQL.
- **Flujo de demostración:** login → registrar solicitud → guardar en MySQL → consultar solicitud → modificar estado.
- **Producto:** MVP funcional. **Semana 10:** presentación parcial, con el informe subido a Classroom.

### Fase III: APIs, nube, DevOps y seguridad
- **Cloud y CI/CD:** selección de plataforma, Docker, ambientes de desarrollo/prueba/producción, Git, ramas, integración continua, despliegue y pipeline.
- **API REST:** diseño de recursos, rutas, parámetros, códigos HTTP, documentación, pruebas de API, panorama de GraphQL/gRPC/webhooks y API Gateway.
- **Seguridad:** autenticación, autorización, roles, JWT o sesión, validación de entradas, protección de secretos, variables de entorno, prevención de hardcode y principios OWASP.
- **Testing:** pruebas unitarias, de integración, automatización, criterios de aceptación, pruebas de API, generación asistida por IA y revisión de las pruebas generadas por IA.
- **Debe demostrarse:** app desplegada, API documentada, CI/CD, autenticación, autorización, seguridad, pruebas y evidencias de automatización.
- **Producto:** release candidate.

### Fase IV: calidad, rendimiento, observabilidad y entrega
- **Pruebas:** funcionales, de aceptación, de usuario y de seguridad; SAST, DAST, carga y estrés. Se entrega un **informe de pruebas**.
- **Observabilidad:** logs, métricas, trazas, monitoreo, alertas, identificación de incidentes y depuración (puede usarse OpenTelemetry).
- **Calidad:** revisión de arquitectura y de código, patrones de diseño, eliminación de hardcode, gestión de secretos, manejo de errores, documentación, revisión de escenarios y revisión del uso de IA.
- **Release final:** versión definitiva, documentación, manual de usuario, manual técnico, repositorio, evidencias, presentación y demostración.
- **Semana 16:** sustentación final, con el informe final en Classroom y la exposición.

## 5. Sustentación final

Debe ser una **demostración integral del sistema**, no solo un PowerPoint. Secuencia:

1. Problema → 2. Solución propuesta → 3. Arquitectura → 4. Historias de usuario → 5. Demo frontend → 6. Demo backend/API → 7. Base de datos → 8. Seguridad → 9. Testing → 10. CI/CD → 11. Cloud → 12. Observabilidad → 13. Resultados → 14. Lecciones aprendidas

Frase que el grupo debe poder afirmar al final:

> "Hemos construido, probado, asegurado, desplegado y monitorizado una aplicación web full-stack utilizando especificaciones, React, JavaScript, Spring Boot, MySQL, APIs REST, autenticación, Docker, CI/CD, pruebas automatizadas, prácticas OWASP y observabilidad."

## 6. Lista de comprobación

**Producto:** full-stack usable de punta a punta · accesible en Internet o en un entorno de demo · React · Spring Boot por capas con DTO y validaciones · MySQL con relaciones y CRUD · flujo de demo completo.

**Módulos:** login, registro y JWT/sesión · 4 roles con permisos distintos · solicitud con sus 11 campos · 6 estados · 9 indicadores · administración de 6 catálogos.

**Especificación y diseño:** problema, justificación, usuarios, alcance, objetivos y requerimientos · épicas, historias, tareas, criterios y BDD · arquitectura preliminar y real · wireframes, mockups, prototipo y responsive · registro de IA.

**Release:** Git con ramas · Docker y 3 ambientes · CI/CD y despliegue · API documentada y probada · secretos en variables de entorno · OWASP · pruebas unitarias, de integración, aceptación, seguridad, carga y estrés · informe de pruebas · logs, métricas, trazas y alertas · manuales · demo en vivo.

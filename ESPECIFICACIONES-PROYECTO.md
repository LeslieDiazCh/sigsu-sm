# Especificaciones del proyecto

**Curso:** Taller de construcción de software web  
**Fuente:** `Proyecto - Taller de construccion de software web (1).pdf`  
**Título oficial:** Sistema Web Inteligente para la Gestión Integral de Servicios Universitarios  
**Duración:** 16 semanas  
**Entregas clave:** semana 10 (informe parcial en Classroom) y semana 16 (informe final, exposición y demostración)

Este documento resume, con el detalle del enunciado, qué hay que construir, cómo hay que construirlo y qué tiene que verse en la sustentación. El profesor no califica solo que la aplicación “funcione”. El trabajo tiene que recorrer el ciclo completo de un producto web profesional.

---

## 1. Idea general

Hay que desarrollar una aplicación web moderna **full-stack** para que una universidad gestione solicitudes de servicios hechas por estudiantes, docentes y personal administrativo.

Ejemplos de lo que el sistema podría gestionar:

- Solicitudes de mantenimiento
- Incidencias de infraestructura
- Soporte informático
- Solicitudes administrativas
- Reservas de ambientes
- Seguimiento de requerimientos
- Asignación de responsables
- Estados y prioridades
- Notificaciones
- Indicadores de atención

El alcance debe ser amplio para demostrar construcción real de software web, y viable de terminar en 16 semanas.

## 2. Problema que debe resolver

Hoy muchas solicitudes universitarias se atienden por correo, formularios, llamadas o sistemas separados. Eso produce:

- Pérdida o duplicación de solicitudes
- Falta de seguimiento
- Ausencia de trazabilidad
- Dificultad para saber quién es el responsable
- Poca información sobre tiempos de atención
- Dificultad para medir la calidad del servicio
- Falta de indicadores para decidir

La plataforma debe permitir **registrar, gestionar, priorizar, atender y monitorear** solicitudes de servicios universitarios, garantizando:

- Usabilidad
- Seguridad
- Calidad
- Rendimiento
- Disponibilidad

## 3. Producto final esperado

Una aplicación web full-stack **funcional**, accesible desde Internet o desde una infraestructura de demostración.

Arquitectura que el enunciado propone:

```
Usuarios
   ↓
React (frontend)
   ↓  HTTPS
API REST — Spring Boot
   ↓
MySQL (base de datos)

Alrededor del sistema:
- CI/CD, Git, Docker y nube
- Observabilidad: logs, métricas y trazas
```

Al cerrar el ciclo, el grupo debería poder afirmar:

> Hemos construido, probado, asegurado, desplegado y monitorizado una aplicación web full-stack utilizando especificaciones, React, JavaScript, Spring Boot, MySQL, APIs REST, autenticación, Docker, CI/CD, pruebas automatizadas, prácticas OWASP y observabilidad.

El nivel no se centra solo en programar. Hay que demostrar el ciclo completo de construcción de un producto de software web profesional.

---

## 4. Funcionalidades mínimas

El proyecto debe contener, como mínimo, estos cinco módulos.

### Módulo 1. Autenticación

- Inicio de sesión
- Registro de usuarios
- Autenticación mediante JWT o sesión
- Recuperación o cambio de contraseña, si el grupo tiene capacidad
- Gestión de roles

Roles sugeridos:

| Rol | Funciones |
| --- | --- |
| Estudiante | Registrar consultas y solicitudes |
| Técnico | Atender solicitudes asignadas |
| Supervisor | Asignar, priorizar y supervisar |
| Administrador | Gestionar usuarios, categorías y configuración |

### Módulo 2. Registro de solicitudes

Cada solicitud debería contener:

- Código
- Usuario
- Categoría
- Descripción
- Ubicación
- Prioridad
- Fecha
- Estado
- Responsable
- Evidencias
- Comentarios

### Módulo 3. Gestión de solicitudes

Estados, en este orden:

1. Registrada
2. En evaluación
3. Asignada
4. En atención
5. Resuelta
6. Cerrada

### Módulo 4. Dashboard

Indicadores como:

- Solicitudes registradas
- Solicitudes pendientes
- Solicitudes atendidas
- Solicitudes por categoría
- Solicitudes por prioridad
- Tiempo promedio de atención
- Porcentaje de solicitudes resueltas
- Solicitudes vencidas
- Solicitudes por responsable

### Módulo 5. Administración

- Usuarios
- Roles
- Categorías
- Prioridades
- Estados
- Áreas responsables

---

## 5. Forma de especificar el trabajo

El proyecto debe desarrollarse con **épicas, historias de usuario, tareas y especificaciones**.

Ejemplo del enunciado:

- **Épica:** Gestión de solicitudes
- **Historia:** Como estudiante, quiero registrar una solicitud de mantenimiento para poder informar un problema existente en mi facultad.

Criterios de aceptación en escenarios (estilo BDD):

**Escenario 1 — Registro correcto**

- Dado que el estudiante está autenticado
- Cuando registra una solicitud con todos los datos obligatorios
- Entonces el sistema debe registrar la solicitud
- Y generar un código único
- Y mostrar el estado "Registrada"

**Escenario 2 — Datos incompletos**

- Dado que el estudiante está registrando una solicitud
- Cuando omite un campo obligatorio
- Entonces el sistema debe mostrar un mensaje de validación
- Y no debe registrar la solicitud

En la fase de especificación hay que entregar, además del ejemplo:

- Épicas
- Historias de usuario
- División de historias
- Tareas
- Criterios de aceptación
- Specs
- Escenarios BDD

---

## 6. Plan de trabajo

### Fase I — Análisis, especificación y prototipo

**Objetivo:** definir qué se construirá y diseñar la primera versión de la solución.

Planteamiento:

- Identificación del problema
- Usuarios y actores
- Alcance
- Objetivos
- Requerimientos iniciales
- Arquitectura preliminar
- Uso responsable de IA durante el desarrollo

Documento del proyecto:

- Problema
- Objetivos
- Actores
- Alcance
- Arquitectura preliminar

Especificaciones: épicas, historias, división de historias, tareas, criterios de aceptación, specs y escenarios BDD.

UI/UX:

- Wireframes
- Mockups
- Prototipo
- HTML y DOM
- CSS
- Diseño responsive
- Usabilidad y UX

JavaScript de esta fase:

- JavaScript moderno
- Formularios
- Validaciones
- Eventos
- Manipulación del DOM
- Fetch
- Primera interacción con APIs simuladas

Los estudiantes presentan, en este orden:

1. Problema
2. Justificación
3. Usuarios
4. Alcance
5. Requerimientos
6. Épicas
7. Historias de usuario
8. Criterios de aceptación
9. Arquitectura preliminar
10. Wireframes y mockups
11. Prototipo
12. Evidencia del primer desarrollo

**Producto de la fase:** diseño y especificación.

### Fase II — Construcción full stack

**Frontend con React:**

- Componentes
- Props
- State
- Eventos
- Listas
- Renderizado condicional
- Componentes reutilizables

**Backend con Spring Boot:**

- Controladores
- Servicios
- DTO
- Validaciones
- Arquitectura por capas
- Conexión a MySQL

**Persistencia e integración:**

- CRUD
- Relaciones
- GET, POST, PUT y DELETE
- Fetch desde el frontend
- Manejo de estado
- Cookies
- LocalStorage o SessionStorage

**Integración obligatoria:** React → API REST → Spring Boot → MySQL.

Debe demostrarse una primera versión funcional de punta a punta. Ejemplo del enunciado:

**Login → registrar solicitud → guardar en MySQL → consultar solicitud → modificar estado.**

**Producto de la fase:** MVP funcional.

**Semana 10:** presentación parcial. Hay que subir el informe a Classroom.

### Fase III — APIs, nube, DevOps y seguridad

**Cloud y CI/CD:**

- Selección de plataforma cloud
- Docker
- Ambientes de desarrollo, prueba y producción
- Git
- Ramas
- Integración continua
- Despliegue
- Pipeline CI/CD

**API REST:**

- Diseño de recursos
- Rutas
- Parámetros
- Códigos HTTP
- Documentación
- Pruebas de API
- Panorama de GraphQL, gRPC y webhooks
- API Gateway

**Seguridad:**

- Autenticación
- Autorización
- Roles
- JWT o sesión
- Validación de entradas
- Protección de secretos
- Variables de entorno
- Nada de secretos escritos directamente en el código
- Principios OWASP

**Testing:**

- Pruebas unitarias
- Pruebas de integración
- Automatización
- Criterios de aceptación
- Pruebas de API
- Generación asistida por IA
- Revisión de las pruebas generadas por IA

Debe demostrarse:

- Aplicación desplegada
- API documentada
- CI/CD
- Autenticación
- Autorización
- Seguridad
- Pruebas
- Evidencias de automatización

**Producto de la fase:** release candidate.

### Fase IV — Calidad, rendimiento, observabilidad y entrega

**Pruebas funcionales y de rendimiento:**

- Pruebas funcionales
- Pruebas de aceptación
- Pruebas de usuario
- Pruebas de seguridad
- SAST
- DAST
- Pruebas de carga
- Pruebas de estrés

Hay que generar un **informe de pruebas**.

**Observabilidad:**

- Logs
- Métricas
- Trazas
- Monitoreo
- Alertas
- Identificación de incidentes
- Depuración

Se puede introducir OpenTelemetry como parte de la observabilidad.

**Calidad y revisión final:**

- Revisión de arquitectura
- Revisión de código
- Patrones de diseño
- Eliminación de valores fijos sensibles en el código
- Gestión de secretos
- Manejo de errores
- Documentación
- Revisión de escenarios
- Revisión del uso de IA

**Release final.** Preparar:

- Versión definitiva
- Documentación
- Manual de usuario
- Manual técnico
- Repositorio
- Evidencias
- Presentación
- Demostración

**Semana 16:** sustentación final. Hay que subir el informe final a Classroom y exponer.

Cada grupo debe hacer una **demostración integral del sistema**. No alcanza con una presentación de PowerPoint.

Secuencia sugerida de la sustentación:

1. Problema
2. Solución propuesta
3. Arquitectura
4. Historias de usuario
5. Demo del frontend
6. Demo del backend y la API
7. Base de datos
8. Seguridad
9. Testing
10. CI/CD
11. Cloud
12. Observabilidad
13. Resultados
14. Lecciones aprendidas

---

## 7. Uso de IA

El proyecto incorpora desarrollo asistido con IA: Copilot, generación de pruebas con IA, seguridad al usar IA y revisión de escenarios con IA.

Cada grupo debe mantener un **registro de uso de IA**. Por cada uso significativo hay que anotar:

| Campo | Ejemplo del enunciado |
| --- | --- |
| Herramienta | Copilot |
| Prompt | Generar prueba unitaria para… |
| Resultado generado | Código |
| ¿Se utilizó? | Parcialmente |
| Validación realizada | Pruebas manuales |
| Modificaciones | 3 |
| Responsable | Integrante 2 |

La IA se evalúa como herramienta de ingeniería, no como sustituto del aprendizaje.

---

## 8. Regla para no entregar un proyecto superficial

No se califica solamente que la aplicación funcione. Para una buena calificación hay que demostrar este recorrido:

**Especificar → Diseñar → Construir → Integrar → Probar → Asegurar → Desplegar → Monitorear → Mejorar**

Así el proyecto integra el contenido del curso y no se reduce a “hacer una página web con React”.

---

## 9. Lista de comprobación

Úsala para ver si el trabajo cubre el enunciado. Lo mínimo funcional está en los primeros bloques. El resto es lo que separa un aprobado alto de una página que solo abre.

### Producto

- [ ] Aplicación web full-stack usable de punta a punta
- [ ] Accesible en Internet o en una infraestructura de demostración
- [ ] React en el frontend
- [ ] API REST con Spring Boot (controladores, servicios, DTO, validaciones, capas)
- [ ] MySQL con relaciones y CRUD
- [ ] Flujo demo: login → registrar solicitud → guardar → consultar → cambiar estado

### Módulos

- [ ] Login, registro y JWT o sesión
- [ ] Roles: estudiante, técnico, supervisor y administrador, con permisos distintos
- [ ] Solicitud con código, usuario, categoría, descripción, ubicación, prioridad, fecha, estado, responsable, evidencias y comentarios
- [ ] Estados: Registrada → En evaluación → Asignada → En atención → Resuelta → Cerrada
- [ ] Dashboard con los nueve indicadores del enunciado
- [ ] Administración de usuarios, roles, categorías, prioridades, estados y áreas

### Especificación y diseño

- [ ] Problema, justificación, usuarios, alcance, objetivos y requerimientos
- [ ] Épicas, historias, tareas, criterios de aceptación y escenarios BDD
- [ ] Arquitectura preliminar y luego la arquitectura real
- [ ] Wireframes, mockups, prototipo, HTML/CSS y diseño responsive
- [ ] Registro de uso de IA

### Ingeniería del release

- [ ] Git con ramas
- [ ] Docker y ambientes de desarrollo, prueba y producción
- [ ] Pipeline CI/CD y despliegue
- [ ] API documentada, con códigos HTTP y pruebas de API
- [ ] Secretos en variables de entorno
- [ ] Validación de entradas, autorización por rol y prácticas OWASP
- [ ] Pruebas unitarias, de integración, de aceptación, de seguridad, de carga y de estrés
- [ ] Informe de pruebas
- [ ] Logs, métricas, trazas, monitoreo y alertas
- [ ] Manual de usuario, manual técnico, repositorio y evidencias
- [ ] Demo en vivo siguiendo la secuencia de las 14 partes, no solo diapositivas

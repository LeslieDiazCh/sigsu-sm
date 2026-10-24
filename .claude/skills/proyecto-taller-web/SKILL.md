---
name: proyecto-taller-web
description: Requisitos del profesor y reglas del curso "Taller de construcción de software web" para el Sistema Web Inteligente para la Gestión Integral de Servicios Universitarios (React + Spring Boot + MySQL). Úsalo SIEMPRE que se trabaje en este proyecto: al escribir épicas, historias de usuario, criterios de aceptación, specs o escenarios BDD; al diseñar pantallas, wireframes, estilos o componentes; al programar frontend o backend; al definir arquitectura, API, base de datos, seguridad, pruebas, CI/CD u observabilidad; al preparar el informe parcial (semana 10), el final (semana 16) o la exposición; y al registrar el uso de IA. Úsalo aunque el pedido no mencione al profesor ni al curso, porque todo entregable se califica contra estas reglas.
---

# Proyecto del Taller de construcción de software web

Este skill concentra lo que el profesor exige y lo que enseñó en clase. El proyecto **no se califica solo porque "funcione"**: se califica que el grupo demuestre el ciclo completo

**Especificar → Diseñar → Construir → Integrar → Probar → Asegurar → Desplegar → Monitorear → Mejorar**

Por eso cada cambio debe poder rastrearse desde una historia de usuario hasta el código y su prueba. Si una funcionalidad existe en el código pero no en las specs, o al revés, para la evaluación es un hueco.

## Fuentes y jerarquía

1. `Proyecto - Taller de construccion de software web (1).pdf`: el enunciado. **Manda sobre todo lo demás.**
2. Material del profesor (PDF): *Desarrollo web moderno*, *Desarrollo dirigido por especificaciones*, *Interfaz de usuario web*, *JavaScript y fundamentos de frontend*. Lo enseñado debe verse aplicado.
3. `ESPECIFICACIONES-PROYECTO.md`: resumen del enunciado con lista de comprobación.

La carpeta `documentacion/` **no** es fuente; ignórala salvo que el usuario la pida.

## Qué referencia leer según la tarea

| Tarea | Lee |
| --- | --- |
| Alcance, módulos, roles, estados, indicadores, fases, entregas | `references/enunciado.md` |
| Épicas, historias, división, tareas, specs, BDD, trazabilidad | `references/especificacion.md` |
| Pantallas, estilos, componentes, formularios, responsive, accesibilidad | `references/ui-ux.md` |
| JavaScript, React, fetch, validación, manejo de errores | `references/javascript-frontend.md` |
| Arquitectura, backend, API, seguridad, DevOps, pruebas, observabilidad, IA | `references/ingenieria.md` |

Lee solo las que la tarea necesite; si una tarea toca varias capas (por ejemplo, una funcionalidad de punta a punta), lee todas las implicadas.

## Flujo para cualquier funcionalidad nueva

Sigue la secuencia que enseñó el profesor: **Tema → Épica → Historia → Criterios/Specs → Tareas → Código → Pruebas**.

1. **Ubica o escribe la historia** en `specs/` con su ID (`HU-xx`) y su épica. Si no existe, escríbela antes de programar; si el pedido del usuario cambia una ya aprobada, propón el cambio (ciclo *Proponer → Aprobar → Implementar → Archivar*) en vez de modificarla en silencio.
2. **Asegura los escenarios Dado/Cuando/Entonces**, al menos el camino feliz y un caso de error o validación.
3. **Diseña la pantalla** siguiendo `references/ui-ux.md`: un objetivo principal por pantalla, estados de carga/vacío/error/éxito y un texto en el idioma del usuario.
4. **Implementa por capas**: el frontend llama a la API REST, el backend valida de nuevo y aplica la autorización por rol, y la persistencia va en MySQL.
5. **Escribe pruebas que correspondan a los escenarios** (el nombre de la prueba debe permitir encontrar su escenario).
6. **Actualiza la trazabilidad** (historia ↔ escenario ↔ endpoint/componente ↔ prueba) y, si se usó IA de forma significativa, el registro de uso de IA.

## Reglas que no se negocian

- **Stack fijo:** React (frontend), API REST con Spring Boot (backend) y MySQL. Cambiarlo requiere que el usuario lo decida explícitamente.
- **Cinco módulos mínimos**: autenticación con roles, registro de solicitudes, gestión de estados, dashboard y administración. Los detalles están en `references/enunciado.md`.
- **Validar en el cliente y en el servidor.** La validación del navegador mejora la experiencia, pero se puede saltar; el backend vuelve a validar y comprueba permisos.
- **Nada de secretos en el código** (contraseñas, claves JWT, credenciales de BD): van en variables de entorno, con un `.env.example` sin valores reales.
- **Autorización en el servidor.** Ocultar un botón no protege un endpoint.
- **Mensajes útiles para el usuario** (qué pasó, por qué y cómo seguir), sin exponer trazas, tokens ni detalles internos.
- **Interfaz en español y en el lenguaje del dominio** ("Registrar solicitud", no "POST /api/v1/sol").
- **Accesibilidad desde el diseño**: etiquetas en formularios, foco visible, navegación con teclado y significado que no dependa solo del color.

## Registro de uso de IA

El profesor lo exige como requisito transversal. Cada uso **significativo** de IA (generar código, pruebas, specs, revisar escenarios, revisar seguridad) se anota con estos campos:

| Herramienta | Prompt | Resultado generado | ¿Se utilizó? | Validación realizada | Modificaciones | Responsable |

Cuando Claude genere algo significativo en este proyecto, ofrece la fila lista para el registro. Así se demuestra que *"la IA propone; el ingeniero analiza, valida, prueba y decide"*.

## Definición de terminado (por funcionalidad)

- [ ] Historia con ID, criterios de aceptación y escenarios Dado/Cuando/Entonces
- [ ] UI con estados (cargando, vacío, error, éxito), responsive y accesible
- [ ] Validación en frontend y backend; autorización por rol en backend
- [ ] Endpoint con códigos HTTP correctos y documentado
- [ ] Pruebas que cubren los escenarios (unitarias y de integración/API)
- [ ] Sin valores sensibles fijos en el código; errores manejados y registrados
- [ ] Trazabilidad y registro de IA actualizados

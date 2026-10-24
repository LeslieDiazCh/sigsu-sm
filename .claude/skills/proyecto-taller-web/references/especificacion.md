# Desarrollo dirigido por especificaciones

Fuente: material del profesor *Desarrollo dirigido por especificaciones*. Aquí está cómo el profesor espera que se escriban y organicen las especificaciones.

## Contenido

1. Jerarquía y secuencia
2. Historias de usuario (formato e INVEST)
3. División de historias
4. Tareas
5. Specs
6. Escenarios Dado/Cuando/Entonces (BDD/Gherkin)
7. Ciclo de vida de una especificación
8. SDD (documento de diseño)
9. Convenciones del repositorio

---

## 1. Jerarquía y secuencia

**Tema → Épica → Historia de usuario → Criterios de aceptación/Specs → Tareas → Código → Pruebas**

| Nivel | Pregunta que responde | Ejemplo en este proyecto |
| --- | --- | --- |
| Tema | ¿Cuál es el gran ámbito? | Atención de servicios universitarios |
| Épica | ¿Qué gran capacidad queremos dar? | Gestión de solicitudes |
| Historia | ¿Quién necesita qué y para qué? | Registrar una solicitud de mantenimiento |
| Spec | ¿Qué comportamiento exacto debe cumplirse? | Campos obligatorios, código único, estado inicial |
| Escenario | ¿Qué ocurre en una situación concreta? | Datos incompletos → mensaje de validación |
| Tarea | ¿Qué trabajo técnico hay que hacer? | Crear endpoint POST /api/solicitudes |

El tema no es una etapa de Scrum, sino un nivel de organización. Diferencias clave:
- **Requisito:** qué debe hacer el sistema.
- **Historia:** la necesidad vista desde el usuario.
- **Spec:** el comportamiento preciso.
- **Escenario:** una situación concreta y comprobable.
- **Tarea:** el trabajo técnico.

## 2. Historias de usuario

Formato: **"Como [tipo de usuario], quiero [acción], para [beneficio]."** (usuario + necesidad + valor)

- La historia **no dice cómo se programa.** "Crear tabla X y endpoint POST /y" es diseño o tarea, no historia.
- Cada historia lleva **criterios de aceptación**, incluidas las restricciones de seguridad (por ejemplo, "un estudiante no puede ver las solicitudes de otro").
- Debe cumplir **INVEST**:

| Letra | Significado |
| --- | --- |
| I | Independiente |
| N | Negociable |
| V | Aporta valor |
| E | Estimable |
| S | Pequeña (cabe en un sprint) |
| T | Testeable |

- Mal: "Como estudiante quiero usar todo el sistema para gestionar mi vida universitaria" (demasiado amplia).
- Bien: "Como estudiante, quiero registrar una solicitud de mantenimiento para informar un problema existente en mi facultad."

Ejemplo del enunciado:
- **Épica:** Gestión de solicitudes
- **HU:** Como estudiante, quiero registrar una solicitud de mantenimiento para poder informar un problema existente en mi facultad.

## 3. División de historias

Divide una historia cuando es difícil de estimar, abarca varios módulos, no cabe en un sprint o es difícil saber cuándo está terminada.

Técnicas que enseñó el profesor:
- **Por flujo de trabajo:** las etapas del proceso (registrar → evaluar → asignar → atender → cerrar).
- **Por reglas de negocio:** una historia por regla (por ejemplo, plazos de vencimiento por prioridad).
- **Por operaciones CRUD:** con cuidado, porque no siempre cada operación aporta valor por sí sola.
- **Por roles:** el mismo tema con comportamiento distinto (estudiante ve las suyas, técnico las asignadas, supervisor todas).
- **Por escenarios:** login exitoso, contraseña incorrecta, cuenta bloqueada… Muchos de estos son **criterios de aceptación**, no historias aparte; decide según el tamaño.

**Mala división:** separar en "hacer la BD", "hacer la API", "hacer el frontend". Eso son tareas técnicas sin valor visible para el usuario. Cada historia dividida debe seguir siendo **pequeña, comprensible, comprobable y con valor para el usuario**.

## 4. Tareas

Las tareas son el trabajo técnico para cumplir una historia, por ejemplo: diseñar la pantalla, crear el componente, crear el DTO y la validación, el endpoint, el servicio y el repositorio, la migración de BD, las pruebas unitarias y de API, y documentar el endpoint. **No son historias.**

## 5. Specs

Una spec es la especificación precisa de lo que una funcionalidad debe hacer y de las condiciones que debe cumplir. Ejemplo del profesor para el login:
- El usuario ingresa correo y contraseña.
- El correo tiene formato válido.
- La contraseña tiene un mínimo de 8 caracteres.
- Las credenciales se validan contra la base de datos.
- Tras 3 intentos fallidos, la cuenta se bloquea temporalmente.
- Una autenticación correcta genera una sesión o token.
- Ante credenciales incorrectas se muestra un mensaje apropiado.

Una spec debe ser concreta y verificable: números, formatos, reglas, mensajes y permisos.

## 6. Escenarios Dado/Cuando/Entonces

| Elemento | Describe |
| --- | --- |
| Requisito | Qué debe hacer el sistema (con ID, por ejemplo R-01) |
| Escenario | Nombre de la situación concreta |
| Dado (Given) | Contexto o condición inicial |
| Cuando (When) | Acción del usuario o evento |
| Entonces (Then) | Resultado esperado y observable |
| Y / Pero | Condiciones o resultados adicionales |

Cubre siempre el **camino esperado** y las **situaciones excepcionales** (datos vacíos, sin permisos, recurso inexistente, sin resultados).

Ejemplo del enunciado:

```gherkin
Escenario: Registro correcto
  Dado que el estudiante está autenticado
  Cuando registra una solicitud con todos los datos obligatorios
  Entonces el sistema debe registrar la solicitud
  Y generar un código único
  Y mostrar el estado "Registrada"

Escenario: Datos incompletos
  Dado que el estudiante está registrando una solicitud
  Cuando omite un campo obligatorio
  Entonces el sistema debe mostrar un mensaje de validación
  Y no debe registrar la solicitud
```

El formato no es solo redacción: **sirve para construir casos de prueba.** Dado = preparar los datos; Cuando = ejecutar la acción; Entonces = verificar el resultado. Mantén ese vínculo en las pruebas automatizadas.

En Gherkin se usan `Característica` (Feature), `Regla` (Rule), `Escenario` (Scenario/Example), `Dado`, `Cuando`, `Entonces`, `Y` y `Pero`.

## 7. Ciclo de vida: Proponer → Aprobar → Implementar → Archivar

- **Proponer:** el problema, el objetivo, la historia, los requisitos, las reglas, los escenarios, el impacto y las restricciones. Proponer no implica programar.
- **Aprobar:** el responsable del producto la aprueba, la rechaza o pide cambios. Así se evita que un desarrollador o una IA implemente algo no validado.
- **Implementar:** spec → tareas → código → pruebas, y verificar que se cumple la spec.
- **Archivar:** conservar la especificación (no borrarla) para trazabilidad, auditoría e historial de decisiones.

Esto se alinea con **OpenSpec** y **GitHub Spec Kit**: especificaciones en Markdown, acordadas entre humanos y agentes de IA **antes** de escribir código.

## 8. SDD (Software Design Document)

Es el puente entre los requisitos (qué) y el código (cómo). Contiene:
- **Descripción general:** objetivo, alcance, usuarios y funcionalidades.
- **Arquitectura:** componentes, capas y comunicación.
- **Frontend:** pantallas, navegación, componentes y responsive.
- **Backend:** servicios, controladores, lógica de negocio y APIs.
- **Datos:** modelo entidad-relación, tablas, relaciones y diccionario de datos.
- **APIs:** endpoints, métodos HTTP, parámetros y respuestas.
- **Seguridad:** autenticación, autorización, roles y protección de datos.
- **Tecnologías:** lenguajes, frameworks, BD, servidores y cloud.

Ejemplo de trazado: "El estudiante consulta sus solicitudes" → "React llama a GET /api/solicitudes?mias=true; el backend valida el JWT, filtra por usuario y consulta MySQL."

## 9. Convenciones del repositorio

La ubicación exacta se confirma al definir la arquitectura. Por defecto:

```
specs/
  README.md              índice: temas, épicas e historias con estado
  epicas/EP-01-*.md      épica con sus historias
  historias/HU-01-*.md   historia + criterios + specs + tareas
  features/*.feature     escenarios Gherkin (es) enlazados a HU
  cambios/               propuestas (Proponer → Aprobar), luego archivadas
  trazabilidad.md        HU ↔ escenario ↔ endpoint/componente ↔ prueba
```

Identificadores: `EP-xx` (épica), `HU-xx` (historia), `R-xx` (requisito), `ESC-xx.y` (escenario y de HU-xx), `T-xx.y` (tarea). Usa el mismo ID en los nombres de las pruebas para que la trazabilidad se pueda verificar.

Agile **sí documenta**: evita la documentación innecesaria, pero mantiene la arquitectura, las APIs, los requisitos, las decisiones técnicas, los manuales, la seguridad y las pruebas.

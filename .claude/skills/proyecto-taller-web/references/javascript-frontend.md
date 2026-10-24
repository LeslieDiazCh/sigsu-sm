# JavaScript moderno y frontend

Fuente: material del profesor *JavaScript y fundamentos de frontend*, más lo que el enunciado pide de React en la Fase II.

## Contenido

1. JavaScript moderno
2. Eventos y DOM
3. Fetch y consumo de APIs
4. Validación en el cliente
5. Manejo de errores
6. Formularios en el frontend
7. Cómo se traduce todo a React
8. Almacenamiento en el navegador

---

## 1. JavaScript moderno (ES2015+)

"JavaScript moderno" no es solo ES6: son las características actuales de ECMAScript **más prácticas** como modularización, manejo de errores, asincronía, pruebas, linting, gestión de dependencias, control de versiones, uso de APIs y seguridad.

- `const` por defecto; `let` solo si hay que reasignar; **nunca `var`**.
- Template literals, arrow functions, destructuring y spread (para crear copias sin mutar, clave en el state de React).
- `map`, `filter`, `find` (y `reduce` o `some` cuando aplique) en lugar de bucles manuales.
- **Módulos ES** (`import`/`export`) para organizar, reutilizar, mantener, trabajar en equipo y probar.
- `async`/`await` con `try`/`catch`/`finally`.
- Optional chaining `?.` y nullish coalescing `??`.
- `class` cuando aporte (en JS sigue habiendo prototipos por debajo).

## 2. Eventos y DOM

- Eventos clave: `click`, `input`, `change` y `submit`. En el DOM nativo se registran con `addEventListener`; en React, con `onClick`, `onChange` y `onSubmit`.
- Para mostrar texto del usuario se usa **`textContent`, no `innerHTML`** (evita XSS). En React esto equivale a **no usar `dangerouslySetInnerHTML`** con datos del usuario.
- Los eventos sirven a la UX: confirmar después de guardar, mostrar errores, **deshabilitar el botón mientras se procesa**, actualizar resultados al cambiar un filtro, abrir y cerrar menús, e indicar la carga. No enviar formularios de forma inesperada.

## 3. Fetch y consumo de APIs

- `fetch` es asíncrono y basado en promesas.
- **`fetch` no lanza error ante 4xx o 5xx: siempre revisa `response.ok`** (o `status`) y lanza o maneja el error.
- Distingue entre un error HTTP (404, 500), un fallo de red y una respuesta con formato inesperado. Una respuesta 200 no garantiza que la estructura sea la esperada: valida los datos.
- Muestra estados de carga mientras llega la respuesta.
- **No pongas credenciales ni claves secretas de servidor en el código del navegador.**
- **CORS** se configura en el servidor. `mode: "no-cors"` no es una solución.
- Evita solicitudes innecesarias con paginación, filtros y cancelación (`AbortController`) cuando el volumen lo requiera.
- Centraliza las llamadas en un cliente de API (un solo módulo) que agregue el token, maneje los errores y convierta el JSON.

## 4. Validación en el cliente

- Su propósito es orientar al usuario y prevenir errores, **no dar seguridad**.
- Hay dos momentos complementarios: **mientras escribe** (`input`/`onChange`, sin interrumpir) y **al enviar** (`submit`, una comprobación final).
- Algunas reglas se verifican en el navegador (obligatorio, formato, longitud); otras necesitan al servidor (si el código existe, si está habilitado).
- Los atributos HTML ayudan (`required`, `type="email"`, `minlength`), pero **el backend vuelve a validar, verifica los permisos y aplica las reglas de negocio**. Ocultar un botón no impide llamar al endpoint.

## 5. Manejo de errores

- `try` contiene lo que puede fallar; `catch` decide cómo responder; `finally` limpia (por ejemplo, quitar el "cargando"). `try`/`catch` no corrige el error: permite responder a él.
- Muestra al usuario un **mensaje comprensible en la interfaz**, no solo en la consola; el detalle técnico va a `console.error` en desarrollo y a logs en producción.
- **No reveles** contraseñas, tokens, trazas internas ni detalles de infraestructura.
- Permite recuperarse: reintentar, corregir el campo o volver.
- Trata distinto un dato inválido, la falta de autorización (401/403, por ejemplo redirigir al login), un error HTTP y la desconexión de red.
- Usa `role="status"` o `aria-live` para anunciar los cambios de estado a las tecnologías de asistencia.
- Las funciones de validación pueden devolver un mensaje de error o `null`.

## 6. Formularios en el frontend

Ciclo: capturar → validar → enviar → procesar → comunicar el resultado.
- `preventDefault()` en el submit cuando se maneja con JS; `.value` con `.trim()`; `reset()` al terminar con éxito.
- `FormData` + `Object.fromEntries()` + `JSON.stringify()` para enviar con `fetch` (POST), con `async`/`await`, `response.ok` y `try`/`catch`.
- **Formularios dinámicos:** mostrar campos según la selección (por ejemplo, los campos de "Reserva de ambiente" solo si la categoría lo requiere).
- Mostrar u ocultar la contraseña en el login; contador de caracteres en la descripción; casilla de aceptación que habilita el envío.
- Los cálculos hechos en el cliente son ilustrativos; el servidor los verifica.
- Evitar envíos duplicados y mantener los datos si hay un error recuperable.
- Los datos personales viajan por HTTPS.

## 7. Cómo se traduce todo a React (Fase II)

El enunciado pide: **componentes, props, state, eventos, listas, renderizado condicional y componentes reutilizables**, además de **manejo de estado, cookies y LocalStorage/SessionStorage**.

- **Componentes** pequeños y con una responsabilidad. Los reutilizables (Button, Input, Select, Badge de estado, Modal, Tabla, EmptyState, Alert) se separan de las páginas.
- **Props** para configurar y **state** para lo que cambia. El estado se sube solo hasta donde se comparte; el estado global (sesión, usuario, rol) va en Context.
- **Listas** con `map` y `key` estable (el id, nunca el índice si la lista cambia).
- **Renderizado condicional** para los estados de carga, vacío, error y éxito, y para lo que depende del rol. La seguridad real la pone el backend.
- **Eventos** con handlers con nombre (`handleSubmit`, `handleEstadoChange`).
- Inmutabilidad con spread al actualizar el state.
- La lógica de datos va en hooks personalizados (`useSolicitudes`, `useAuth`), no mezclada en el JSX.
- No manipular el DOM a mano en elementos que controla React (usar `ref` solo cuando haga falta).

## 8. Almacenamiento en el navegador

El enunciado pide demostrar **cookies y LocalStorage/SessionStorage**. Úsalos con criterio de seguridad (OWASP):
- **Token de sesión:** preferir una **cookie `HttpOnly` + `Secure` + `SameSite`**, que JavaScript no puede leer (protege contra XSS). Si se usa `localStorage` para el JWT, hay que justificarlo y documentar el riesgo.
- **LocalStorage:** preferencias que no son sensibles (tema claro/oscuro, filtros recordados, tamaño de página).
- **SessionStorage:** datos temporales de la pestaña (por ejemplo, el borrador de una solicitud en curso).
- Nunca guardar contraseñas ni datos personales sensibles en el almacenamiento del navegador.

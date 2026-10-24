# Interfaz de usuario, usabilidad y UX

Fuente: material del profesor *Interfaz de usuario web*. Idea central: **una buena interfaz no se diseña pensando solo en cómo se verá, sino en qué necesita hacer el usuario, cómo lo hará y qué dificultades podría encontrar.**

## Contenido

1. Principios de GUI
2. Las 10 reglas de usabilidad
3. Estados de la interfaz
4. Formularios
5. Accesibilidad
6. Responsive
7. Color, tipografía, botones e iconos
8. UX: personas, user journey, arquitectura de información y pruebas con usuarios
9. Wireframe, mockup y prototipo
10. HTML, CSS y DOM
11. Lista de revisión de una pantalla

---

## 1. Principios de GUI

- **Claridad:** el usuario sabe qué puede hacer, dónde está, qué ve y qué acción realiza. Escribe "Guardar cambios", no "Continuar".
- **Consistencia** en colores, tipografía, botones, iconos, menús, formularios, mensajes y navegación. La misma acción se ve y se comporta igual en todas partes.
- **Simplicidad:** no mostrar todo a la vez; organizar por secciones.
- **Jerarquía visual:** qué es principal, qué es secundario y qué es complementario, mediante tamaño, espaciado, posición, tipografía, contraste y agrupación.
- **Navegación intuitiva:** ¿dónde estoy?, ¿de dónde vengo?, ¿a dónde puedo ir? Usa menús, breadcrumbs, tabs, enlaces y buscador.
- **Retroalimentación inmediata:** después de cada acción se comunica qué ocurrió.
- **Prevenir errores antes que reportarlos.**
- **No sobrecargar:** *"una pantalla debe tener un objetivo principal claramente identificable."*

## 2. Las 10 reglas de usabilidad (decálogo del profesor)

1. Hacer visible el estado del sistema.
2. Usar lenguaje comprensible para el usuario (dominio, no jerga técnica: nada de "CRUD_EST_01" ni rutas de API en la UI).
3. Mantener consistencia en toda la interfaz.
4. Permitir cancelar, volver y corregir; confirmar antes de acciones destructivas.
5. Prevenir errores antes de que ocurran (validar el formato, impedir fechas imposibles, mostrar ejemplos, marcar obligatorios, deshabilitar lo que no aplica).
6. Mostrar la información en lugar de exigir que se memorice (listas para seleccionar en vez de "escriba el código").
7. Mantener la interfaz simple y enfocada (minimalista: cada elemento cumple una función).
8. Dar mensajes de error claros y accionables: **qué ocurrió + por qué + cómo solucionarlo.** "Error 400" no sirve; "No se pudo registrar la solicitud porque falta la ubicación. Selecciona un pabellón y vuelve a intentarlo." sí.
9. Diseñar para diferentes dispositivos y capacidades.
10. Probar la interfaz con usuarios reales.

Además:
- **Flexibilidad y eficiencia:** búsqueda, filtros, ordenamiento, acciones rápidas y atajos para los usuarios frecuentes (supervisor y técnico).
- **Reducir la carga cognitiva:** opciones con nombres comprensibles, no códigos.
- **Ayudar a recuperarse de errores:** ofrecer reintentar, corregir o volver.

## 3. Estados de la interfaz

Toda vista que carga datos o ejecuta acciones contempla: **Loading, Empty state, Success, Error, Disabled y Processing**.
- **Cargando:** indicador visible (skeleton o spinner con texto).
- **Vacío:** un mensaje que explica y una acción sugerida ("Aún no tienes solicitudes. Registrar solicitud").
- **Procesando:** el botón deshabilitado con texto ("Guardando…") para evitar envíos duplicados.
- **Éxito:** una confirmación clara (toast o mensaje) y el resultado visible, por ejemplo el código generado.
- **Error:** un mensaje útil con una acción de recuperación.

## 4. Formularios

- Etiquetas claras y visibles: el placeholder **no** reemplaza a la etiqueta.
- Campos agrupados de forma lógica y obligatorios indicados.
- Validación con mensajes **junto al campo** que hay que corregir.
- Valores por defecto cuando sea apropiado; pedir solo lo necesario.
- Conservar los datos ingresados si ocurre un error recuperable.
- Navegación con teclado y `label` asociado a cada control.
- Campos y botones cómodos en el móvil.
- Probar con entradas válidas, vacías, incorrectas y casos límite.

## 5. Accesibilidad

Es parte del diseño, no un extra: *"la mayoría puede usarlo" ≠ "todos pueden usarlo"*.
- Contraste suficiente y texto legible.
- Navegación completa con teclado y **foco visible**.
- Texto alternativo en las imágenes y etiquetas en los formularios.
- **No depender solo del color:** acompaña con texto o icono ("Error: correo electrónico inválido.").
- Controles suficientemente grandes y compatibilidad con lectores de pantalla (roles ARIA cuando haga falta, por ejemplo `role="status"` o `aria-live` para mensajes dinámicos).

## 6. Responsive

Adaptar a computadora, tablet y smartphone, en distintas resoluciones y orientaciones. **El contenido se reorganiza, no solo se reduce**: por ejemplo, una tabla de solicitudes se convierte en tarjetas en el móvil y el menú lateral pasa a un menú desplegable.

## 7. Color, tipografía, botones e iconos

- **Color con función, no decorativo:** una paleta consistente con colores semánticos (éxito, advertencia, error, información), nunca como único portador de significado.
- **Tipografía:** pocas fuentes (una o dos); cuidar el tamaño, la legibilidad, el espaciado, la longitud de línea y la jerarquía.
- **Botones:** el texto dice la acción ("Asignar técnico", no "OK"). Las acciones destructivas se diferencian visualmente y piden confirmación.
- **Iconos:** consistentes y reconocibles; en acciones poco familiares, icono **con texto**.

## 8. UX

- **UI** = cómo se ve y cómo se interactúa. **Usabilidad** = qué tan fácil es usarla. **UX** = la experiencia completa. Las tres se trabajan juntas.
- **Componentes de una buena UX:** utilidad, usabilidad, accesibilidad, eficiencia (pocos pasos) y satisfacción (claridad, rapidez, feedback, seguridad percibida).
- **UX ≠ bonito:** una interfaz sencilla y clara le gana a una llena de animaciones en la que no se encuentra la tarea.
- **Personas:** representar a los usuarios objetivo (por ejemplo, un estudiante que usa sobre todo el celular, tiene poco tiempo y no conoce términos técnicos).
- **User journey:** etapas → objetivo → posible problema. Sirve para detectar fricciones antes de programar.
- **Arquitectura de información:** organizar menús y secciones según cómo piensa el usuario.
- **Pruebas de usabilidad:** 3 a 5 usuarios representativos reciben una tarea ("Registra una solicitud por una fuga de agua") y se les observa sin ayudar. Se registran el tiempo, los errores, las dudas, los clics innecesarios, los abandonos y los comentarios. Luego se modifica y se vuelve a probar.
- **UX es iterativa** y encaja con Agile.
- **UX + historias:** la historia dice qué quiere el usuario; UX pregunta dónde lo espera encontrar, qué información necesita, si puede usarlo desde el teléfono y qué pasa si no hay datos o si hay un error.

## 9. Wireframe, mockup y prototipo

| | Se enfoca en | Detalle | Interactividad |
| --- | --- | --- | --- |
| Wireframe | Estructura y distribución | Bajo | Baja o nula |
| Mockup | Apariencia visual (colores, tipografía, iconos) | Alto | Generalmente nula |
| Prototipo | Funcionamiento e interacción | Variable | Alta |

Wireframe = cómo se organiza; mockup = cómo se ve; prototipo = cómo funciona. Corregir un prototipo es mucho más barato que corregir código.

## 10. HTML, CSS y DOM

- HTML = estructura; CSS = apariencia; JavaScript = comportamiento. El DOM es el puente entre HTML y JS.
- Usar **HTML semántico** (`header`, `nav`, `main`, `section`, `button`, `label`, `table`), que además ayuda a la accesibilidad.
- CSS3: **Flexbox y Grid** para el layout, **media queries** para responsive, el box model (content, padding, border, margin), transiciones sutiles, `border-radius` y `box-shadow`.
- React usa un Virtual DOM: no se manipula directamente el DOM de los elementos que React controla.

## 11. Lista de revisión de una pantalla

- [ ] Tiene un objetivo principal claro y un título que lo dice
- [ ] El usuario sabe dónde está (menú activo o breadcrumb)
- [ ] Textos en el lenguaje del usuario; botones con verbo de acción
- [ ] Estados: cargando, vacío, error, éxito, procesando y deshabilitado
- [ ] Formularios con labels, obligatorios marcados y errores junto al campo
- [ ] Confirmación antes de acciones destructivas; opción de cancelar o volver
- [ ] Funciona con teclado y con foco visible; el significado no depende solo del color
- [ ] Contraste adecuado y tamaños legibles
- [ ] Se reorganiza bien en móvil (~360 px), tablet y escritorio
- [ ] Consistente con el sistema de diseño (colores, espaciado, componentes)

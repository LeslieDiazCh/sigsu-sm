# NOTA-01 · Especificación funcional (ESP-01 a ESP-08)

Fecha: 23/10/2026. Observaciones e indicaciones que no van dentro de los documentos entregables.

## Cómo se mantienen los documentos

- La fuente única está en `specs/generador/datos-historias.mjs` y `specs/generador/datos-specs.mjs`.
- Para regenerar los documentos, los escenarios `.feature` y las figuras: `cd specs/generador && npm install && npm run generar` (requiere Node y Python con matplotlib).
- No conviene editar los `.docx` a mano: el siguiente `npm run generar` sobrescribe los cambios.

## Nomenclatura

| Prefijo | Contenido | Carpeta |
| --- | --- | --- |
| PRY-NN | Documentos del proyecto (Fase I) | `specs/documentos/` |
| ESP-NN | Documentos de especificación entregables | `specs/documentos/` |
| EP-NN | Archivo de escenarios Gherkin por épica | `specs/features/` |
| NOTA-NN | Observaciones e indicaciones internas | `specs/notas/` |
| EP / HU / T | Épica, historia de usuario, tarea (`T-07.3` = tarea 3 de HU-07) | Dentro de los documentos |

## Puntos que conviene revisar con el grupo o con el profesor

1. Los puntos de historia y las prioridades (Must, Should, Could) son una propuesta; conviene validarlos en la planificación del grupo.
2. Los plazos iniciales (Alta 24 h, Media 72 h, Baja 120 h) son una propuesta; se cambian desde Administración sin tocar el código.
3. El enunciado sugiere el rol "Estudiante", pero también menciona a docentes y personal administrativo: se modeló el rol Solicitante con un tipo. Conviene explicarlo en la exposición.
4. Las "consultas" del enunciado se modelaron como categorías de tipo Consulta, con el mismo flujo de estados.
5. El título oficial dice "Sistema Web Inteligente". Las funciones que lo justifican están repartidas en las historias: prioridad sugerida (HU-07), aviso de duplicados (HU-10), técnico sugerido por carga (HU-14), cierre automático (HU-23) y avisos de vencimiento (HU-26). El asistente conversacional queda para una fase posterior.
6. La versión y la fecha de los documentos (Versión 1.0 · 23/10/2026) se cambian en `generar.mjs` antes de cada entrega.

## Estado de las tareas

- Todas las tareas de Frontend, Backend y Base de datos están en "Terminada" porque ya están implementadas y probadas manualmente.
- Las 39 tareas de "Pruebas" (automatizar los escenarios BDD de cada historia) están en "Pendiente": corresponden a la Fase 6 (pruebas automatizadas con los archivos `.feature`).

## Pendientes de documentación (fuera de este paquete)

- Documento del proyecto de la Fase I: problema, justificación, objetivos, usuarios y actores, alcance y requerimientos.
- Especificación de vistas por rol (el documento de vistas que se trabajó antes) guardada en el repositorio.
- Wireframes y mockups, si el profesor los pide como entregables separados de la aplicación.

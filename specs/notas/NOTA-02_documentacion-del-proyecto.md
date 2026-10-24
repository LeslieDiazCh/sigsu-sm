# NOTA-02 · Documentación del proyecto (PRY-01 a PRY-06)

Fecha: 23/10/2026. Observaciones e indicaciones que no van dentro de los documentos entregables.

## Correspondencia con lo que pide el profesor (Fase I)

| Orden de presentación del enunciado | Documento |
| --- | --- |
| 1. Problema · 2. Justificación · 3. Usuarios · 4. Alcance · 5. Requerimientos | PRY-01 (secciones 2 a 7) |
| 6. Épicas · 7. Historias de usuario · 8. Criterios de aceptación | ESP-01, ESP-02, ESP-05 (más ESP-03, ESP-04, ESP-06, ESP-07 y ESP-08) |
| 9. Arquitectura preliminar | PRY-01 (sección 8) y PRY-02 |
| 10. Wireframes y mockups | PRY-04 (y lenguaje visual en PRY-03) |
| 11. Prototipo | PRY-05 (sección 1): la aplicación en ejecución |
| 12. Evidencia del primer desarrollo | PRY-05 (secciones 2 a 6) |
| Uso responsable de IA y registro | PRY-01 (sección 12) y PRY-06 |

## Cómo se regeneran

- Texto: `specs/generador/generar-proyecto.mjs`. Figuras: `figuras.py`. Capturas: `capturas.mjs`.
- `npm run generar` regenera todos los documentos (ESP y PRY).
- `npm run capturas` vuelve a tomar las capturas; requiere el backend y el frontend levantados. Además de las pantallas, registra una solicitud real para el recorrido de evidencia. Para tomar solo las pantallas: `SOLO_PANTALLAS=1 npm run capturas`.

## Puntos a revisar o completar

1. Integrantes del grupo: no figuran en PRY-01 porque no los conozco. Conviene agregarlos en la tabla "Datos generales" (`generar-proyecto.mjs`, función `pry01`).
2. Responsable en el registro de IA (PRY-06): figura "Leslie Díaz" en todos los usos. Si otros integrantes revisaron o validaron partes, conviene repartir la responsabilidad.
3. Los requerimientos no funcionales de rendimiento y disponibilidad (RNF-05 y RNF-06) son metas propuestas; se medirán con las pruebas de carga y el monitoreo de las Fases III y IV.
4. El plan de trabajo usa las semanas 1 a 4 para la Fase I; si el calendario real del curso es distinto, se ajusta en `figuras.py` (función `plan_trabajo`) y en la tabla de PRY-01.
5. Los wireframes se obtuvieron de la aplicación (misma pantalla sin colores ni imágenes). Si el profesor espera wireframes hechos antes del desarrollo, conviene explicar en la exposición que se iteró sobre el prototipo.
6. Las capturas muestran datos de demostración (cuentas y solicitudes de ejemplo).
7. Las cifras de PRY-05 (106 clases, 62 endpoints, 47 componentes, 31 rutas, 17 tablas) corresponden al 23/10/2026; si el código cambia, se actualizan en `generar-proyecto.mjs`.

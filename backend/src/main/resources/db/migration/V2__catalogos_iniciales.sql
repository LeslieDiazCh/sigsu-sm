-- SIGSU-SM · Catálogos iniciales (se pueden modificar luego desde Administración)

INSERT INTO estado_config (codigo, nombre, descripcion, color, orden) VALUES
('REGISTRADA',    'Registrada',    'Recibimos tu solicitud. Un supervisor la revisará pronto.',            '#7C8DB5', 1),
('EN_EVALUACION', 'En evaluación', 'Un supervisor está revisando tu solicitud para asignarla.',            '#F59E0B', 2),
('ASIGNADA',      'Asignada',      'Tu solicitud ya tiene un técnico responsable.',                         '#3B82F6', 3),
('EN_ATENCION',   'En atención',   'Un técnico ya está trabajando en tu solicitud.',                        '#8B5CF6', 4),
('RESUELTA',      'Resuelta',      'El técnico registró la solución. Confirma si el problema se resolvió.', '#10B981', 5),
('CERRADA',       'Cerrada',       'La solicitud terminó su ciclo.',                                        '#475569', 6);

INSERT INTO prioridad (codigo, nombre, color, plazo_horas, orden) VALUES
('ALTA',  'Alta',  '#EF4444', 24,  1),
('MEDIA', 'Media', '#F59E0B', 72,  2),
('BAJA',  'Baja',  '#10B981', 120, 3);

INSERT INTO area (nombre, correo) VALUES
('Infraestructura y Mantenimiento', 'mantenimiento@unmsm.edu.pe'),
('Soporte Informático',             'soporte.ti@unmsm.edu.pe'),
('Servicios Administrativos',       'servicios.admin@unmsm.edu.pe'),
('Servicios Generales',             'servicios.generales@unmsm.edu.pe');

INSERT INTO categoria (nombre, ejemplos, icono, tipo, area_id, prioridad_id)
SELECT c.nombre, c.ejemplos, c.icono, c.tipo, a.id, p.id
FROM (
    SELECT 'Electricidad e iluminación' nombre, 'Luminarias, tomacorrientes, cortes de energía' ejemplos, 'zap' icono, 'SERVICIO' tipo, 'Infraestructura y Mantenimiento' area, 'MEDIA' prio
    UNION ALL SELECT 'Agua y gasfitería', 'Fugas, caños, servicios higiénicos', 'droplets', 'SERVICIO', 'Infraestructura y Mantenimiento', 'ALTA'
    UNION ALL SELECT 'Mobiliario y carpintería', 'Carpetas, sillas, puertas, cerraduras', 'armchair', 'SERVICIO', 'Infraestructura y Mantenimiento', 'BAJA'
    UNION ALL SELECT 'Infraestructura de ambientes', 'Paredes, techos, ventanas, pisos', 'building-2', 'SERVICIO', 'Infraestructura y Mantenimiento', 'MEDIA'
    UNION ALL SELECT 'Equipos de cómputo', 'PC que no enciende, lentitud, periféricos', 'monitor', 'SERVICIO', 'Soporte Informático', 'MEDIA'
    UNION ALL SELECT 'Proyector y multimedia', 'Proyector, ecran, parlantes, cables HDMI', 'projector', 'SERVICIO', 'Soporte Informático', 'ALTA'
    UNION ALL SELECT 'Red e Internet', 'Wi-Fi, puntos de red, conexión lenta', 'wifi', 'SERVICIO', 'Soporte Informático', 'ALTA'
    UNION ALL SELECT 'Cuentas y accesos', 'Correo institucional, intranet, contraseñas', 'key-round', 'SERVICIO', 'Soporte Informático', 'MEDIA'
    UNION ALL SELECT 'Reserva de ambientes', 'Aulas, auditorios, laboratorios para eventos', 'calendar-days', 'SERVICIO', 'Servicios Administrativos', 'MEDIA'
    UNION ALL SELECT 'Trámites y constancias', 'Constancias, certificados, documentos', 'file-text', 'SERVICIO', 'Servicios Administrativos', 'BAJA'
    UNION ALL SELECT 'Consulta administrativa', 'Preguntas sobre trámites, horarios, requisitos', 'message-circle-question', 'CONSULTA', 'Servicios Administrativos', 'BAJA'
    UNION ALL SELECT 'Limpieza', 'Limpieza de ambientes, recojo de residuos', 'sparkles', 'SERVICIO', 'Servicios Generales', 'MEDIA'
    UNION ALL SELECT 'Seguridad', 'Accesos, objetos perdidos, incidentes', 'shield', 'SERVICIO', 'Servicios Generales', 'ALTA'
) c
JOIN area a ON a.nombre = c.area
JOIN prioridad p ON p.codigo = c.prio;

-- Ubicaciones de ejemplo
INSERT INTO ubicacion (id, padre_id, nivel, nombre) VALUES
(1,  NULL, 'SEDE',     'Ciudad Universitaria'),
(2,  NULL, 'SEDE',     'Casona de San Marcos'),
(10, 1,    'EDIFICIO', 'Facultad de Ingeniería de Sistemas e Informática'),
(11, 1,    'EDIFICIO', 'Facultad de Ciencias Matemáticas'),
(12, 1,    'EDIFICIO', 'Biblioteca Central Pedro Zulen'),
(13, 1,    'EDIFICIO', 'Comedor Universitario'),
(14, 2,    'EDIFICIO', 'Pabellón principal'),
(100, 10,  'PISO',     'Piso 1'),
(101, 10,  'PISO',     'Piso 2'),
(102, 10,  'PISO',     'Piso 3'),
(110, 11,  'PISO',     'Piso 1'),
(111, 11,  'PISO',     'Piso 2'),
(120, 12,  'PISO',     'Piso 1'),
(121, 12,  'PISO',     'Piso 2'),
(130, 13,  'PISO',     'Piso 1'),
(140, 14,  'PISO',     'Piso 1'),
(1000, 100, 'AMBIENTE', 'Aula 101'),
(1001, 100, 'AMBIENTE', 'Aula 102'),
(1002, 100, 'AMBIENTE', 'Secretaría académica'),
(1003, 101, 'AMBIENTE', 'Aula 204'),
(1004, 101, 'AMBIENTE', 'Laboratorio 2'),
(1005, 101, 'AMBIENTE', 'Laboratorio 3'),
(1006, 102, 'AMBIENTE', 'Auditorio'),
(1007, 102, 'AMBIENTE', 'Sala de docentes'),
(1010, 110, 'AMBIENTE', 'Aula 1A'),
(1011, 110, 'AMBIENTE', 'Servicios higiénicos'),
(1012, 111, 'AMBIENTE', 'Laboratorio de cómputo'),
(1020, 120, 'AMBIENTE', 'Sala de lectura'),
(1021, 121, 'AMBIENTE', 'Sala de cómputo'),
(1030, 130, 'AMBIENTE', 'Comedor principal'),
(1040, 140, 'AMBIENTE', 'Salón General');

INSERT INTO configuracion (clave, valor, descripcion) VALUES
('dias_cierre_automatico', '3',  'Días hábiles para cerrar automáticamente una solicitud resuelta sin respuesta'),
('porcentaje_por_vencer',  '20', 'Porcentaje del plazo restante a partir del cual se avisa que la solicitud está por vencer'),
('evidencias_maximo',      '3',  'Cantidad máxima de evidencias por solicitud'),
('evidencia_tamano_mb',    '5',  'Tamaño máximo de cada evidencia en MB');

-- SIGSU-SM · Consultas para revisar la base de datos (MySQL Workbench)
-- Ejecuta una consulta: cursor dentro de ella y Ctrl+Enter.  Todo el archivo: Ctrl+Shift+Enter.
USE sigsu;

-- ============================================================
-- 1. ESTRUCTURA
-- ============================================================

-- 1.1 Tablas, cantidad de filas y tamaño
SELECT table_name AS tabla, table_rows AS filas_aprox,
       ROUND((data_length + index_length) / 1024, 1) AS tamano_kb
FROM information_schema.tables
WHERE table_schema = 'sigsu'
ORDER BY table_name;

-- 1.2 Columnas de una tabla
DESCRIBE solicitud;

-- 1.3 Relaciones (llaves foráneas)
SELECT table_name AS tabla, column_name AS columna,
       referenced_table_name AS referencia_a, referenced_column_name AS columna_ref
FROM information_schema.key_column_usage
WHERE table_schema = 'sigsu' AND referenced_table_name IS NOT NULL
ORDER BY table_name;

-- 1.4 Migraciones aplicadas por Flyway (versionado del esquema)
SELECT version, description, installed_on, success
FROM flyway_schema_history ORDER BY installed_rank;

-- ============================================================
-- 2. USUARIOS Y SEGURIDAD
-- ============================================================

-- 2.1 Usuarios registrados (la contraseña se guarda cifrada con BCrypt, nunca en texto plano)
SELECT id, correo, CONCAT(nombres, ' ', apellidos) AS nombre, rol, tipo_solicitante,
       estado, LEFT(contrasena_hash, 20) AS hash_bcrypt, ultimo_acceso, creado_en
FROM usuario ORDER BY creado_en DESC;

-- 2.2 Usuarios por rol
SELECT rol, COUNT(*) AS cantidad FROM usuario GROUP BY rol;

-- 2.3 Técnicos y sus áreas
SELECT CONCAT(u.nombres, ' ', u.apellidos) AS tecnico, a.nombre AS area
FROM usuario_area ua
JOIN usuario u ON u.id = ua.usuario_id
JOIN area a    ON a.id = ua.area_id
ORDER BY a.nombre;

-- 2.4 Intentos fallidos y bloqueos de cuenta
SELECT correo, intentos_fallidos, bloqueado_hasta
FROM usuario WHERE intentos_fallidos > 0 OR bloqueado_hasta IS NOT NULL;

-- ============================================================
-- 3. CATÁLOGOS
-- ============================================================

-- 3.1 Categorías con su área responsable y prioridad por defecto
SELECT c.nombre AS categoria, c.tipo, a.nombre AS area, p.nombre AS prioridad, p.plazo_horas
FROM categoria c
JOIN area a      ON a.id = c.area_id
JOIN prioridad p ON p.id = c.prioridad_id
ORDER BY a.nombre, c.nombre;

-- 3.2 Prioridades y plazos de atención
SELECT codigo, nombre, plazo_horas, color FROM prioridad ORDER BY orden;

-- 3.3 Estados del flujo
SELECT codigo, nombre, descripcion FROM estado_config ORDER BY orden;

-- 3.4 Ubicaciones en árbol (pabellón > piso > ambiente)
SELECT p2.nombre AS pabellon, p1.nombre AS piso, u.nombre AS ambiente, u.nivel
FROM ubicacion u
LEFT JOIN ubicacion p1 ON p1.id = u.padre_id
LEFT JOIN ubicacion p2 ON p2.id = p1.padre_id
ORDER BY pabellon, piso, ambiente;

-- 3.5 Parámetros de configuración del sistema
SELECT clave, valor, descripcion FROM configuracion;

-- ============================================================
-- 4. SOLICITUDES (núcleo del sistema)
-- ============================================================

-- 4.1 Solicitudes con solicitante, categoría, prioridad, estado y técnico
SELECT s.codigo, s.estado, pr.nombre AS prioridad, c.nombre AS categoria,
       CONCAT(so.nombres, ' ', so.apellidos) AS solicitante,
       CONCAT(t.nombres, ' ', t.apellidos)  AS tecnico,
       ub.nombre AS ubicacion, s.fecha_registro, s.fecha_limite, s.fecha_resolucion
FROM solicitud s
JOIN usuario so   ON so.id = s.solicitante_id
LEFT JOIN usuario t ON t.id = s.tecnico_id
JOIN categoria c  ON c.id = s.categoria_id
JOIN prioridad pr ON pr.id = s.prioridad_id
JOIN ubicacion ub ON ub.id = s.ubicacion_id
ORDER BY s.fecha_registro DESC;

-- 4.2 Solicitudes por estado
SELECT estado, COUNT(*) AS cantidad FROM solicitud GROUP BY estado ORDER BY cantidad DESC;

-- 4.3 Solicitudes por categoría
SELECT c.nombre AS categoria, COUNT(*) AS cantidad
FROM solicitud s JOIN categoria c ON c.id = s.categoria_id
GROUP BY c.nombre ORDER BY cantidad DESC;

-- 4.4 Solicitudes vencidas (pasaron su fecha límite sin resolverse)
SELECT codigo, estado, fecha_limite,
       TIMESTAMPDIFF(HOUR, fecha_limite, NOW()) AS horas_de_retraso
FROM solicitud
WHERE fecha_resolucion IS NULL AND estado NOT IN ('CERRADA','RESUELTA') AND fecha_limite < NOW()
ORDER BY fecha_limite;

-- 4.5 Tiempo promedio de resolución (horas) por prioridad
SELECT pr.nombre AS prioridad,
       ROUND(AVG(TIMESTAMPDIFF(MINUTE, s.fecha_registro, s.fecha_resolucion)) / 60, 1) AS horas_promedio
FROM solicitud s JOIN prioridad pr ON pr.id = s.prioridad_id
WHERE s.fecha_resolucion IS NOT NULL
GROUP BY pr.nombre;

-- 4.6 Cumplimiento del plazo (resueltas a tiempo)
SELECT COUNT(*) AS resueltas,
       SUM(fecha_resolucion <= fecha_limite) AS a_tiempo,
       ROUND(100 * SUM(fecha_resolucion <= fecha_limite) / COUNT(*), 1) AS porcentaje
FROM solicitud WHERE fecha_resolucion IS NOT NULL;

-- 4.7 Satisfacción (calificación del solicitante, 1 a 5)
SELECT ROUND(AVG(calificacion), 2) AS promedio, COUNT(calificacion) AS calificadas
FROM solicitud WHERE calificacion IS NOT NULL;

-- 4.8 Carga de trabajo por técnico
SELECT CONCAT(t.nombres, ' ', t.apellidos) AS tecnico, COUNT(*) AS asignadas,
       SUM(s.estado IN ('RESUELTA','CERRADA')) AS terminadas
FROM solicitud s JOIN usuario t ON t.id = s.tecnico_id
GROUP BY t.id ORDER BY asignadas DESC;

-- ============================================================
-- 5. TRAZABILIDAD DE UNA SOLICITUD (cambia el código)
-- ============================================================
SET @codigo = (SELECT codigo FROM solicitud ORDER BY fecha_registro DESC LIMIT 1);

-- 5.1 Historial de estados (línea de tiempo)
SELECT h.fecha, h.accion, h.estado_anterior, h.estado_nuevo,
       CONCAT(u.nombres, ' ', u.apellidos) AS usuario, h.motivo
FROM historial_estado h
JOIN solicitud s ON s.id = h.solicitud_id
LEFT JOIN usuario u ON u.id = h.usuario_id
WHERE s.codigo = @codigo ORDER BY h.fecha;

-- 5.2 Comentarios (interno = solo visible para el personal)
SELECT c.fecha, CONCAT(u.nombres, ' ', u.apellidos) AS autor, c.interno, c.texto
FROM comentario c
JOIN solicitud s ON s.id = c.solicitud_id
JOIN usuario u ON u.id = c.autor_id
WHERE s.codigo = @codigo ORDER BY c.fecha;

-- 5.3 Evidencias (fotos/archivos adjuntos; el contenido se guarda en la tabla archivo)
SELECT e.nombre_original, e.tipo_contenido, ROUND(e.tamano / 1024, 1) AS kb, e.fecha,
       (a.ruta IS NOT NULL) AS guardado_en_bd
FROM evidencia e
JOIN solicitud s ON s.id = e.solicitud_id
LEFT JOIN archivo a ON a.ruta = e.ruta
WHERE s.codigo = @codigo;

-- ============================================================
-- 6. NOTIFICACIONES Y AUDITORÍA
-- ============================================================

-- 6.1 Últimas notificaciones enviadas
SELECT n.fecha, u.correo AS destinatario, n.titulo, n.leida
FROM notificacion n JOIN usuario u ON u.id = n.usuario_id
ORDER BY n.fecha DESC LIMIT 30;

-- 6.2 Bitácora de auditoría (quién hizo qué, cuándo y desde qué IP)
SELECT a.fecha, u.correo AS usuario, a.accion, a.entidad, a.entidad_id, a.detalle, a.ip
FROM auditoria a LEFT JOIN usuario u ON u.id = a.usuario_id
ORDER BY a.fecha DESC LIMIT 50;

-- 6.3 Acciones más frecuentes en la auditoría
SELECT accion, COUNT(*) AS veces FROM auditoria GROUP BY accion ORDER BY veces DESC;

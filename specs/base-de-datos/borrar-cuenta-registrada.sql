-- SIGSU-SM · Borra una cuenta de SOLICITANTE y todo lo que creó, para repetir el auto-registro en una demostración.
-- Solo actúa sobre cuentas con rol SOLICITANTE (las de personal no se tocan).
-- La bitácora de auditoría se conserva a propósito: es un registro histórico.
-- En Workbench: cambia el correo y ejecuta todo con Ctrl+Shift+Enter.

SET @correo = 'leslie.diaz1@unmsm.edu.pe';

SET SQL_SAFE_UPDATES = 0;
START TRANSACTION;

SET @uid = (SELECT id FROM usuario WHERE correo = @correo AND rol = 'SOLICITANTE');

-- Lo que se va a borrar (revisa antes del COMMIT)
SELECT @uid AS usuario_id, @correo AS correo,
       (SELECT COUNT(*) FROM solicitud WHERE solicitante_id = @uid) AS solicitudes;

-- 1. Solicitudes de la cuenta y todo lo que cuelga de ellas
DELETE a  FROM archivo a JOIN evidencia e ON e.ruta = a.ruta JOIN solicitud s ON s.id = e.solicitud_id WHERE s.solicitante_id = @uid;
DELETE e  FROM evidencia e        JOIN solicitud s ON s.id = e.solicitud_id  WHERE s.solicitante_id = @uid;
DELETE c  FROM comentario c       JOIN solicitud s ON s.id = c.solicitud_id  WHERE s.solicitante_id = @uid;
DELETE h  FROM historial_estado h JOIN solicitud s ON s.id = h.solicitud_id  WHERE s.solicitante_id = @uid;
DELETE sg FROM seguidor sg        JOIN solicitud s ON s.id = sg.solicitud_id WHERE s.solicitante_id = @uid;
DELETE n  FROM notificacion n     JOIN solicitud s ON n.enlace LIKE CONCAT('%/', s.codigo) WHERE s.solicitante_id = @uid;
UPDATE solicitud SET duplicada_de_id = NULL
 WHERE duplicada_de_id IN (SELECT id FROM (SELECT id FROM solicitud WHERE solicitante_id = @uid) t);
DELETE FROM solicitud WHERE solicitante_id = @uid;

-- 2. Rastros de la cuenta en otras solicitudes
DELETE a FROM archivo a JOIN evidencia e ON e.ruta = a.ruta WHERE e.autor_id = @uid;
DELETE FROM evidencia        WHERE autor_id   = @uid;
DELETE FROM comentario       WHERE autor_id   = @uid;
UPDATE historial_estado SET usuario_id = NULL WHERE usuario_id = @uid;
DELETE FROM seguidor         WHERE usuario_id = @uid;

-- 3. La cuenta
DELETE FROM notificacion  WHERE usuario_id = @uid;
DELETE FROM token_usuario WHERE usuario_id = @uid;
DELETE FROM usuario_area  WHERE usuario_id = @uid;
DELETE FROM usuario       WHERE id = @uid;

COMMIT;
SET SQL_SAFE_UPDATES = 1;

SELECT COUNT(*) AS sigue_existiendo FROM usuario WHERE correo = @correo;

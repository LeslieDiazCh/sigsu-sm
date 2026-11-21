-- Prioridad Urgente: problemas que deben resolverse el mismo día (fuga de agua, corte de luz, proyector en plena clase).
-- Se ubica antes de Alta; el resto de prioridades baja un puesto en el orden.
UPDATE prioridad SET orden = orden + 1;

INSERT INTO prioridad (codigo, nombre, color, plazo_horas, orden) VALUES
('URGENTE', 'Urgente', '#9F1239', 4, 1);

-- Un corte de luz o un tomacorriente que echa chispas no puede esperar 3 días: la categoría pasa a Alta.
-- Solo si sigue con su prioridad inicial (Media), para no pisar un cambio hecho desde Administración.
UPDATE categoria c
JOIN prioridad media ON media.codigo = 'MEDIA' AND c.prioridad_id = media.id
JOIN prioridad alta ON alta.codigo = 'ALTA'
SET c.prioridad_id = alta.id
WHERE c.nombre = 'Electricidad e iluminación';

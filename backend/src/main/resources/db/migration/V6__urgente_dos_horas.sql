-- HU-07 y HU-41: una falla que detiene una clase se atiende dentro de la misma sesión (2 horas en lugar de 4).
-- Solo si el plazo sigue siendo el inicial, para no pisar un cambio hecho desde Administración → Prioridades.
-- Las solicitudes ya registradas conservan su fecha límite (HU-34).
UPDATE prioridad SET plazo_horas = 2 WHERE codigo = 'URGENTE' AND plazo_horas = 4;

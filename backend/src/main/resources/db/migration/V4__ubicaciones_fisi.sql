-- Ubicaciones reales de la Facultad de Ingeniería de Sistemas e Informática (Ciudad Universitaria).
-- Dos pabellones: antiguo (AP) y nuevo (NP). Pisos 1 y 2 con aulas; piso 3 con laboratorios y oficinas.
-- Los registros de ejemplo de V2 se reutilizan (se renombran o se mueven) para que las solicitudes que ya
-- apuntan a ellos sigan siendo válidas. Las demás sedes quedan como estaban.

-- ---------------------------------------------------------------- Pabellón antiguo (antes "Facultad de ...")
UPDATE ubicacion SET nombre = 'FISI – Pabellón antiguo' WHERE id = 10;

-- Piso 1 (id 100), piso 2 (id 101), piso 3 (id 102): se conservan
UPDATE ubicacion SET nombre = 'Aula 101 AP'          WHERE id = 1000;
UPDATE ubicacion SET nombre = 'Aula 102 AP'          WHERE id = 1001;
UPDATE ubicacion SET nombre = 'Unidad de Economía'   WHERE id = 1002;
UPDATE ubicacion SET nombre = 'Aula 204 AP'          WHERE id = 1003;
UPDATE ubicacion SET nombre = 'Laboratorio 2', padre_id = 102 WHERE id = 1004;
UPDATE ubicacion SET nombre = 'Laboratorio 3', padre_id = 102 WHERE id = 1005;
UPDATE ubicacion SET nombre = 'Auditorio'            WHERE id = 1006;
UPDATE ubicacion SET nombre = 'Decanato'             WHERE id = 1007;

INSERT INTO ubicacion (id, padre_id, nivel, nombre) VALUES
-- Piso 1
(3001, 100, 'AMBIENTE', 'Aula 103 AP'),
(3002, 100, 'AMBIENTE', 'Aula 104 AP'),
(3003, 100, 'AMBIENTE', 'Aula 105 AP'),
(3004, 100, 'AMBIENTE', 'Aula 106 AP'),
(3005, 100, 'AMBIENTE', 'Aula 107 AP'),
(3006, 100, 'AMBIENTE', 'Aula 108 AP'),
(3007, 100, 'AMBIENTE', 'Aula 109 AP'),
(3008, 100, 'AMBIENTE', 'Aula 110 AP'),
(3009, 100, 'AMBIENTE', 'Biblioteca de la facultad'),
(3010, 100, 'AMBIENTE', 'Servicios higiénicos'),
-- Piso 2
(3011, 101, 'AMBIENTE', 'Aula 201 AP'),
(3012, 101, 'AMBIENTE', 'Aula 202 AP'),
(3013, 101, 'AMBIENTE', 'Aula 203 AP'),
(3014, 101, 'AMBIENTE', 'Aula 205 AP'),
(3015, 101, 'AMBIENTE', 'Aula 206 AP'),
(3016, 101, 'AMBIENTE', 'Aula 207 AP'),
(3017, 101, 'AMBIENTE', 'Aula 208 AP'),
(3018, 101, 'AMBIENTE', 'Aula 209 AP'),
(3019, 101, 'AMBIENTE', 'Aula 210 AP'),
(3020, 101, 'AMBIENTE', 'Salón del tercio'),
(3021, 101, 'AMBIENTE', 'Servicios higiénicos'),
-- Piso 3
(3022, 102, 'AMBIENTE', 'Laboratorio 1'),
(3023, 102, 'AMBIENTE', 'Laboratorio 4'),
(3024, 102, 'AMBIENTE', 'Laboratorio 5'),
(3025, 102, 'AMBIENTE', 'Escuela Profesional de Ingeniería de Sistemas'),
(3026, 102, 'AMBIENTE', 'Escuela Profesional de Ingeniería de Software'),
(3027, 102, 'AMBIENTE', 'Unidad de Matrícula'),
(3028, 102, 'AMBIENTE', 'Unidad de Pregrado'),
(3029, 102, 'AMBIENTE', 'Unidad de Posgrado'),
(3030, 102, 'AMBIENTE', 'UNAYOE (orientación psicológica)'),
(3031, 102, 'AMBIENTE', 'Servicios higiénicos');

-- ---------------------------------------------------------------- Pabellón nuevo
INSERT INTO ubicacion (id, padre_id, nivel, nombre) VALUES
(15,  1,  'EDIFICIO', 'FISI – Pabellón nuevo'),
(150, 15, 'PISO', 'Piso 1'),
(151, 15, 'PISO', 'Piso 2'),
(152, 15, 'PISO', 'Piso 3'),
-- Piso 1
(3101, 150, 'AMBIENTE', 'Aula 101 NP'),
(3102, 150, 'AMBIENTE', 'Aula 102 NP'),
(3103, 150, 'AMBIENTE', 'Aula 103 NP'),
(3104, 150, 'AMBIENTE', 'Aula 104 NP'),
(3105, 150, 'AMBIENTE', 'Aula 105 NP'),
(3106, 150, 'AMBIENTE', 'Aula 106 NP'),
(3107, 150, 'AMBIENTE', 'Aula 107 NP'),
(3108, 150, 'AMBIENTE', 'Aula 108 NP'),
(3109, 150, 'AMBIENTE', 'Aula 109 NP'),
(3110, 150, 'AMBIENTE', 'Aula 110 NP'),
(3111, 150, 'AMBIENTE', 'Servicios higiénicos'),
-- Piso 2
(3121, 151, 'AMBIENTE', 'Aula 201 NP'),
(3122, 151, 'AMBIENTE', 'Aula 202 NP'),
(3123, 151, 'AMBIENTE', 'Aula 203 NP'),
(3124, 151, 'AMBIENTE', 'Aula 204 NP'),
(3125, 151, 'AMBIENTE', 'Aula 205 NP'),
(3126, 151, 'AMBIENTE', 'Aula 206 NP'),
(3127, 151, 'AMBIENTE', 'Aula 207 NP'),
(3128, 151, 'AMBIENTE', 'Aula 208 NP'),
(3129, 151, 'AMBIENTE', 'Aula 209 NP'),
(3130, 151, 'AMBIENTE', 'Aula 210 NP'),
(3131, 151, 'AMBIENTE', 'Servicios higiénicos'),
-- Piso 3
(3141, 152, 'AMBIENTE', 'Laboratorio 6'),
(3142, 152, 'AMBIENTE', 'Laboratorio 7'),
(3143, 152, 'AMBIENTE', 'Laboratorio 8'),
(3144, 152, 'AMBIENTE', 'Laboratorio 9'),
(3145, 152, 'AMBIENTE', 'Laboratorio 10'),
(3146, 152, 'AMBIENTE', 'Servicios higiénicos');

-- ---------------------------------------------------------------- Áreas comunes de la facultad
INSERT INTO ubicacion (id, padre_id, nivel, nombre) VALUES
(16,  1,  'EDIFICIO', 'FISI – Áreas comunes'),
(160, 16, 'PISO', 'Exterior'),
(161, 16, 'PISO', 'Entre pabellones'),
(3201, 160, 'AMBIENTE', 'Cancha de fútbol'),
(3202, 161, 'AMBIENTE', 'Laboratorio de entrenamiento');

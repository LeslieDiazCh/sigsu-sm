-- Contenido de las evidencias dentro de la base de datos. En la nube el disco del servidor es temporal
-- (se borra al reiniciar o desplegar), así que los archivos se guardan junto con el resto de la información.
-- evidencia.ruta sigue siendo la clave del archivo; las evidencias antiguas en disco se siguen leyendo.
CREATE TABLE archivo (
    ruta       VARCHAR(255) NOT NULL PRIMARY KEY,
    contenido  LONGBLOB     NOT NULL,
    fecha      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

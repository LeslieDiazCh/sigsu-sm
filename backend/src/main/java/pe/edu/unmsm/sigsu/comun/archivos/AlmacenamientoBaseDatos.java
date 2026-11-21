package pe.edu.unmsm.sigsu.comun.archivos;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.UUID;

import org.springframework.context.annotation.Primary;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Guarda las evidencias en la base de datos (tabla archivo). Es el almacenamiento que se usa: en la nube el disco
 * del servidor se borra al reiniciar. Las evidencias antiguas que se guardaron en disco se leen con
 * {@link AlmacenamientoLocal}.
 */
@Primary
@Component
public class AlmacenamientoBaseDatos implements AlmacenamientoArchivos {

    private final JdbcTemplate jdbc;
    private final AlmacenamientoLocal disco;

    public AlmacenamientoBaseDatos(JdbcTemplate jdbc, AlmacenamientoLocal disco) {
        this.jdbc = jdbc;
        this.disco = disco;
    }

    @Override
    public String guardar(InputStream contenido, String extension) {
        String ruta = "bd/" + UUID.randomUUID() + "." + extension;
        try {
            jdbc.update("INSERT INTO archivo (ruta, contenido) VALUES (?, ?)", ruta, contenido.readAllBytes());
            return ruta;
        } catch (IOException e) {
            throw new UncheckedIOException("No se pudo leer el archivo", e);
        }
    }

    @Override
    public Resource cargar(String ruta) {
        List<byte[]> filas = jdbc.query("SELECT contenido FROM archivo WHERE ruta = ?", (rs, i) -> rs.getBytes(1), ruta);
        return filas.isEmpty() ? disco.cargar(ruta) : new ByteArrayResource(filas.getFirst());
    }
}

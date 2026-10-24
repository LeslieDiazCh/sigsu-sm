package pe.edu.unmsm.sigsu.comun.archivos;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.UUID;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

import pe.edu.unmsm.sigsu.comun.config.AppProperties;
import pe.edu.unmsm.sigsu.comun.error.ApiException;

@Component
public class AlmacenamientoLocal implements AlmacenamientoArchivos {

    private final Path base;

    public AlmacenamientoLocal(AppProperties props) {
        this.base = Path.of(props.uploadsDir()).toAbsolutePath().normalize();
    }

    @Override
    public String guardar(InputStream contenido, String extension) {
        String carpeta = LocalDate.now().toString().substring(0, 7); // AAAA-MM
        String ruta = carpeta + "/" + UUID.randomUUID() + "." + extension;
        Path destino = resolver(ruta);
        try {
            Files.createDirectories(destino.getParent());
            Files.copy(contenido, destino);
            return ruta;
        } catch (IOException e) {
            throw new UncheckedIOException("No se pudo guardar el archivo", e);
        }
    }

    @Override
    public Resource cargar(String ruta) {
        Path archivo = resolver(ruta);
        if (!Files.exists(archivo)) {
            throw ApiException.noEncontrado("No encontramos el archivo solicitado.");
        }
        return new FileSystemResource(archivo);
    }

    /** Evita rutas que escapen de la carpeta base (path traversal). */
    private Path resolver(String ruta) {
        Path p = base.resolve(ruta).normalize();
        if (!p.startsWith(base)) {
            throw ApiException.prohibido("Ruta de archivo no permitida.");
        }
        return p;
    }
}

package pe.edu.unmsm.sigsu.comun.archivos;

import java.io.InputStream;

import org.springframework.core.io.Resource;

/**
 * Punto de extensión para guardar archivos (evidencias).
 * Hoy: disco local / volumen Docker. Mañana: almacenamiento en la nube, sin tocar los servicios.
 */
public interface AlmacenamientoArchivos {

    /** Guarda el contenido con un nombre aleatorio y devuelve la ruta interna (nunca la ruta real del servidor). */
    String guardar(InputStream contenido, String extension);

    Resource cargar(String ruta);
}

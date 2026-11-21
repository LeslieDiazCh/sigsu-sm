package pe.edu.unmsm.sigsu.asistente.aplicacion;

import java.util.List;
import java.util.Optional;

import pe.edu.unmsm.sigsu.asistente.api.AsistenteDtos.EnlaceDto;
import pe.edu.unmsm.sigsu.asistente.api.AsistenteDtos.Turno;

/**
 * Punto de extensión del asistente: quien redacta la respuesta. Hoy hay dos motores, Gemini y el modo guiado;
 * cambiar de proveedor de IA es agregar otra implementación.
 */
public interface MotorAsistente {

    record Respuesta(String texto, List<EnlaceDto> enlaces) {
    }

    /** Nombre que se informa al frontend: "IA" o "GUIADO". */
    String nombre();

    /** Vacío si el motor no está disponible o falló; el servicio pasa entonces al siguiente motor. */
    Optional<Respuesta> responder(ContextoAsistente contexto, String mensaje, List<Turno> historial);
}

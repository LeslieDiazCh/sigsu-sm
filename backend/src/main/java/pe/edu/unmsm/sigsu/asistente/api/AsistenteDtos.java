package pe.edu.unmsm.sigsu.asistente.api;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class AsistenteDtos {

    private AsistenteDtos() {
    }

    /** Un turno anterior de la conversación. La conversación no se guarda: la envía el navegador. */
    public record Turno(
            @NotBlank @Pattern(regexp = "usuario|asistente", message = "El rol debe ser usuario o asistente.") String rol,
            @NotBlank @Size(max = 2000) String texto) {
    }

    public record MensajeRequest(
            @NotBlank(message = "Escribe tu pregunta.")
            @Size(max = 500, message = "El mensaje debe tener como máximo 500 caracteres.") String mensaje,
            @Size(max = 10, message = "El historial admite hasta 10 turnos.") List<@Valid Turno> historial) {
    }

    /** Enlace a una vista de la aplicación (ruta interna, nunca una dirección externa). */
    public record EnlaceDto(String texto, String ruta) {
    }

    /** motor: "IA" si respondió el modelo de lenguaje, "GUIADO" si respondió el modo de preguntas frecuentes. */
    public record RespuestaDto(String respuesta, List<EnlaceDto> enlaces, String motor) {
    }
}

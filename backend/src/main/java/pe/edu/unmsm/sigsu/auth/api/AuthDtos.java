package pe.edu.unmsm.sigsu.auth.api;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import pe.edu.unmsm.sigsu.usuarios.dominio.TipoSolicitante;

/** Spec de C-01, C-02 y C-03: mismas reglas que valida el frontend, repetidas en el servidor. */
public final class AuthDtos {

    private AuthDtos() {
    }

    public record LoginRequest(
            @NotBlank(message = "Ingresa tu correo institucional.")
            @Email(message = "Ingresa un correo válido, por ejemplo nombre.apellido@unmsm.edu.pe.") String correo,
            @NotBlank(message = "Ingresa tu contraseña.") String contrasena) {
    }

    public record RegistroRequest(
            @NotBlank(message = "Ingresa tus nombres.") @Size(max = 80, message = "Máximo 80 caracteres.") String nombres,
            @NotBlank(message = "Ingresa tus apellidos.") @Size(max = 80, message = "Máximo 80 caracteres.") String apellidos,
            @NotNull(message = "Indica si eres estudiante, docente o personal administrativo.") TipoSolicitante tipoSolicitante,
            @NotBlank(message = "Selecciona tu facultad o dependencia.") @Size(max = 160) String dependencia,
            @NotBlank(message = "Ingresa tu correo institucional.")
            @Email(message = "Ingresa un correo válido.") @Size(max = 160) String correo,
            @NotBlank(message = "Crea una contraseña.")
            @Size(min = 8, max = 72, message = "La contraseña debe tener entre 8 y 72 caracteres.") String contrasena) {
    }

    public record TokenRequest(@NotBlank(message = "El enlace no es válido.") String token) {
    }

    public record CorreoRequest(
            @NotBlank(message = "Ingresa tu correo institucional.")
            @Email(message = "Ingresa un correo válido.") String correo) {
    }

    public record RestablecerRequest(
            @NotBlank(message = "El enlace no es válido.") String token,
            @NotBlank(message = "Crea una contraseña.")
            @Size(min = 8, max = 72, message = "La contraseña debe tener entre 8 y 72 caracteres.") String contrasena) {
    }

    public record MensajeResponse(String mensaje) {
    }
}

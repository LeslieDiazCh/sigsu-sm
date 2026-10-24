package pe.edu.unmsm.sigsu.usuarios.api;

import java.util.Comparator;
import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.AreaDto;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

public final class UsuarioDtos {

    private UsuarioDtos() {
    }

    public record AvatarDto(String estilo, String semilla) {
    }

    /** Datos del usuario en sesión (sin hash de contraseña ni datos de seguridad). */
    public record UsuarioDto(Long id, String correo, String nombres, String apellidos, String nombreCompleto,
            String rol, String tipoSolicitante, String dependencia, String telefono, AvatarDto avatar,
            boolean avatarElegido, boolean contrasenaTemporal, List<AreaDto> areas) {

        public static UsuarioDto de(Usuario u) {
            return new UsuarioDto(u.getId(), u.getCorreo(), u.getNombres(), u.getApellidos(), u.getNombreCompleto(),
                    u.getRol().name(), u.getTipoSolicitante() == null ? null : u.getTipoSolicitante().name(),
                    u.getDependencia(), u.getTelefono(), new AvatarDto(u.getAvatarEstilo(), u.getAvatarSemilla()),
                    u.isAvatarElegido(), u.isContrasenaTemporal(),
                    u.getAreas().stream().sorted(Comparator.comparing(a -> a.getNombre())).map(AreaDto::de).toList());
        }
    }

    /** Forma corta para listas, tablas y líneas de tiempo. */
    public record UsuarioResumen(Long id, String nombreCompleto, AvatarDto avatar) {
        public static UsuarioResumen de(Usuario u) {
            return u == null ? null
                    : new UsuarioResumen(u.getId(), u.getNombreCompleto(),
                            new AvatarDto(u.getAvatarEstilo(), u.getAvatarSemilla()));
        }
    }

    public record ActualizarPerfilRequest(
            @Size(max = 30, message = "El teléfono o anexo admite hasta 30 caracteres.")
            @Pattern(regexp = "^[0-9+()\\s-]*$", message = "Usa solo números, espacios y los signos + ( ) -.")
            String telefono) {
    }

    public record CambiarContrasenaRequest(
            @NotBlank(message = "Ingresa tu contraseña actual.") String actual,
            @NotBlank(message = "Ingresa la nueva contraseña.")
            @Size(min = 8, max = 72, message = "La contraseña debe tener entre 8 y 72 caracteres.") String nueva) {
    }

    public record AvatarRequest(
            @NotBlank(message = "Elige un estilo de avatar.") String estilo,
            @NotBlank(message = "Elige un avatar.") @Size(max = 60) String semilla) {
    }
}

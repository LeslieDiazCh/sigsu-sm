package pe.edu.unmsm.sigsu.usuarios.api;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Set;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.AreaDto;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.AvatarDto;
import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;
import pe.edu.unmsm.sigsu.usuarios.dominio.TipoSolicitante;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/** DTO de A-01, A-02 y A-10. */
public final class AdminUsuarioDtos {

    private AdminUsuarioDtos() {
    }

    public record UsuarioAdminDto(Long id, String correo, String nombres, String apellidos, String nombreCompleto,
            String rol, String tipoSolicitante, String dependencia, String telefono, AvatarDto avatar, String estado,
            boolean contrasenaTemporal, List<AreaDto> areas, LocalDateTime ultimoAcceso, LocalDateTime creadoEn) {

        public static UsuarioAdminDto de(Usuario u) {
            return new UsuarioAdminDto(u.getId(), u.getCorreo(), u.getNombres(), u.getApellidos(), u.getNombreCompleto(),
                    u.getRol().name(), u.getTipoSolicitante() == null ? null : u.getTipoSolicitante().name(),
                    u.getDependencia(), u.getTelefono(), new AvatarDto(u.getAvatarEstilo(), u.getAvatarSemilla()),
                    u.getEstado().name(), u.isContrasenaTemporal(),
                    u.getAreas().stream().sorted(Comparator.comparing(a -> a.getNombre())).map(AreaDto::de).toList(),
                    u.getUltimoAcceso(), u.getCreadoEn());
        }
    }

    /** A-02: reglas que el frontend también valida (rol ↔ áreas, tipo de solicitante). */
    public record GuardarUsuarioRequest(
            @NotBlank(message = "Ingresa los nombres.") @Size(max = 80, message = "Máximo 80 caracteres.") String nombres,
            @NotBlank(message = "Ingresa los apellidos.") @Size(max = 80, message = "Máximo 80 caracteres.") String apellidos,
            @NotBlank(message = "Ingresa el correo institucional.") @Email(message = "Ingresa un correo válido.") @Size(max = 160) String correo,
            @NotNull(message = "Elige el rol.") Rol rol,
            TipoSolicitante tipoSolicitante,
            @Size(max = 160, message = "Máximo 160 caracteres.") String dependencia,
            @Size(max = 30) @Pattern(regexp = "^[0-9+()\\s-]*$", message = "Usa solo números, espacios y los signos + ( ) -.") String telefono,
            Set<Long> areaIds) {
    }

    public record CambiarEstadoRequest(boolean activo) {
    }

    /** Se muestra una sola vez al administrador; el usuario debe cambiarla al ingresar. */
    public record ContrasenaTemporalDto(String contrasenaTemporal, UsuarioAdminDto usuario) {
    }

    /** A-10: matriz de permisos (solo lectura: los permisos son reglas del backend). */
    public record RolDto(String codigo, String nombre, String descripcion, long usuarios, long activos, List<String> permisos) {
    }
}

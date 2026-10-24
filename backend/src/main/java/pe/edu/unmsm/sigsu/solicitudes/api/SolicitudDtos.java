package pe.edu.unmsm.sigsu.solicitudes.api;

import java.time.LocalDateTime;
import java.util.List;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.AreaDto;
import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.PrioridadDto;
import pe.edu.unmsm.sigsu.solicitudes.dominio.AccionSolicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.MotivoCierre;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.AvatarDto;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.UsuarioResumen;

public final class SolicitudDtos {

    private SolicitudDtos() {
    }

    // ---------- Entrada ----------

    /** S-02: mismas reglas que el formulario, repetidas en el servidor. */
    public record RegistrarSolicitudRequest(
            @NotNull(message = "Elige qué necesitas.") Long categoriaId,
            @NotNull(message = "Selecciona el ambiente donde está el problema.") Long ubicacionId,
            @Size(max = 160, message = "La referencia admite hasta 160 caracteres.") String referencia,
            @NotBlank(message = "Describe el problema.")
            @Size(min = 20, max = 1000, message = "La descripción debe tener entre 20 y 1000 caracteres.") String descripcion,
            boolean impideUso) {
    }

    /** Un solo endpoint para todas las transiciones; cada acción usa los campos que necesita. */
    public record TransicionRequest(
            @NotNull(message = "Indica la acción.") AccionSolicitud accion,
            @Size(max = 1000, message = "El motivo admite hasta 1000 caracteres.") String motivo,
            Long prioridadId,
            Long tecnicoId,
            Long categoriaId,
            @Size(max = 500, message = "Las indicaciones admiten hasta 500 caracteres.") String indicaciones,
            @Size(max = 1000, message = "La nota de solución admite hasta 1000 caracteres.") String notaSolucion,
            MotivoCierre motivoCierre,
            @Size(max = 20) String codigoOriginal,
            @Min(value = 1, message = "La calificación va de 1 a 5.") @Max(value = 5, message = "La calificación va de 1 a 5.") Integer calificacion,
            @Size(max = 500, message = "El comentario admite hasta 500 caracteres.") String comentarioCalificacion) {
    }

    public record CambioPrioridadRequest(
            @NotNull(message = "Elige la nueva prioridad.") Long prioridadId,
            @NotBlank(message = "Indica el motivo del cambio.") @Size(min = 5, max = 500, message = "El motivo debe tener entre 5 y 500 caracteres.") String motivo) {
    }

    public record ReasignarRequest(
            @NotNull(message = "Elige el técnico.") Long tecnicoId,
            @NotBlank(message = "Indica el motivo de la reasignación.") @Size(min = 5, max = 500, message = "El motivo debe tener entre 5 y 500 caracteres.") String motivo) {
    }

    public record ComentarioRequest(
            @NotBlank(message = "Escribe un comentario.") @Size(max = 1000, message = "El comentario admite hasta 1000 caracteres.") String texto,
            boolean interno) {
    }

    // ---------- Salida ----------

    public record CategoriaMini(Long id, String nombre, String icono, String tipo) {
    }

    public record SolicitudResumen(String codigo, CategoriaMini categoria, String ubicacion, String estado,
            PrioridadDto prioridad, UsuarioResumen solicitante, UsuarioResumen tecnico, LocalDateTime fechaRegistro,
            LocalDateTime fechaLimite, LocalDateTime actualizadoEn, LocalDateTime fechaResolucion, boolean vencida,
            boolean porVencer, int comentarios, int evidencias, int reaperturas, Integer calificacion) {
    }

    public record HistorialDto(String accion, String estadoAnterior, String estadoNuevo, UsuarioResumen usuario,
            String motivo, LocalDateTime fecha) {
    }

    public record ComentarioDto(Long id, UsuarioResumen autor, String rolAutor, String texto, boolean interno,
            LocalDateTime fecha) {
    }

    public record EvidenciaDto(Long id, String nombre, String tipo, long tamano, String autor, LocalDateTime fecha,
            String url) {
    }

    public record ContactoDto(String correo, String telefono, String tipoSolicitante, String dependencia) {
    }

    /** Lo que la persona puede hacer ahora mismo. La UI lo usa para mostrar botones; el backend vuelve a validarlo. */
    public record PermisosDto(List<String> acciones, boolean puedeComentar, boolean puedeComentarInterno,
            boolean puedeAdjuntar, boolean puedeGestionar, boolean esSolicitante, boolean siguiendo) {
    }

    public record SolicitudDetalle(String codigo, CategoriaMini categoria, AreaDto area, String ubicacion,
            Long ubicacionId, String referencia, String descripcion, boolean impideUso, String estado,
            PrioridadDto prioridad, UsuarioResumen solicitante, ContactoDto contacto, UsuarioResumen tecnico,
            String indicaciones, String notaSolucion, LocalDateTime fechaRegistro, LocalDateTime fechaLimite,
            LocalDateTime fechaResolucion, LocalDateTime fechaCierre, String motivoCierre, String detalleCierre,
            String duplicadaDe, Integer calificacion, String comentarioCalificacion, int reaperturas,
            boolean vencida, boolean porVencer, Long version, List<HistorialDto> historial,
            List<ComentarioDto> comentarios, List<EvidenciaDto> evidencias, PermisosDto permisos) {
    }

    public record DuplicadoDto(String codigo, String estado, String categoria, LocalDateTime fechaRegistro,
            boolean propia, boolean siguiendo) {
    }

    public record TecnicoCargaDto(Long id, String nombreCompleto, AvatarDto avatar, long pendientes, long vencidas,
            boolean sugerido) {
    }

    public record ResumenSolicitanteDto(long abiertas, long porConfirmar, long cerradasMes) {
    }
}

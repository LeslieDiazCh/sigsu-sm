package pe.edu.unmsm.sigsu.catalogos.api;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.AreaDto;
import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.PrioridadDto;
import pe.edu.unmsm.sigsu.catalogos.dominio.Area;
import pe.edu.unmsm.sigsu.catalogos.dominio.Categoria;
import pe.edu.unmsm.sigsu.catalogos.dominio.Prioridad;
import pe.edu.unmsm.sigsu.catalogos.dominio.TipoCategoria;
import pe.edu.unmsm.sigsu.catalogos.dominio.Ubicacion;

/** DTO de administración de catálogos (A-03 a A-08). Incluyen los registros inactivos. */
public final class AdminCatalogoDtos {

    private AdminCatalogoDtos() {
    }

    static final String COLOR = "^#[0-9A-Fa-f]{6}$";
    static final String MENSAJE_COLOR = "Usa un color hexadecimal, por ejemplo #6D5DFC.";

    public record ActivoRequest(boolean activo) {
    }

    // ----- Categorías (A-03)
    public record CategoriaAdminDto(Long id, String nombre, String ejemplos, String icono, String tipo, AreaDto area,
            PrioridadDto prioridad, boolean activo) {
        public static CategoriaAdminDto de(Categoria c) {
            return new CategoriaAdminDto(c.getId(), c.getNombre(), c.getEjemplos(), c.getIcono(), c.getTipo().name(),
                    AreaDto.de(c.getArea()), PrioridadDto.de(c.getPrioridad()), c.isActivo());
        }
    }

    public record CategoriaRequest(
            @NotBlank(message = "Ingresa el nombre.") @Size(max = 80, message = "Máximo 80 caracteres.") String nombre,
            @NotBlank(message = "Escribe ejemplos que orienten al solicitante.") @Size(max = 255, message = "Máximo 255 caracteres.") String ejemplos,
            @NotBlank(message = "Elige un icono.") String icono,
            @NotNull(message = "Indica si es un servicio o una consulta.") TipoCategoria tipo,
            @NotNull(message = "Elige el área responsable.") Long areaId,
            @NotNull(message = "Elige la prioridad por defecto.") Long prioridadId) {
    }

    // ----- Prioridades (A-04)
    public record PrioridadAdminDto(Long id, String codigo, String nombre, String color, int plazoHoras, int orden,
            boolean activo) {
        public static PrioridadAdminDto de(Prioridad p) {
            return new PrioridadAdminDto(p.getId(), p.getCodigo(), p.getNombre(), p.getColor(), p.getPlazoHoras(),
                    p.getOrden(), p.isActivo());
        }
    }

    public record PrioridadRequest(
            @NotBlank(message = "Ingresa el nombre.") @Size(max = 40, message = "Máximo 40 caracteres.") String nombre,
            @NotBlank(message = "Elige un color.") @Pattern(regexp = COLOR, message = MENSAJE_COLOR) String color,
            @Min(value = 1, message = "El plazo mínimo es 1 hora.") @Max(value = 720, message = "El plazo máximo es 720 horas (30 días).") int plazoHoras,
            @Min(value = 1, message = "El orden empieza en 1.") @Max(value = 99) int orden) {
    }

    // ----- Estados (A-05)
    public record EstadoRequest(
            @NotBlank(message = "Ingresa el nombre visible.") @Size(max = 40, message = "Máximo 40 caracteres.") String nombre,
            @NotBlank(message = "Escribe la descripción para el solicitante.") @Size(max = 255, message = "Máximo 255 caracteres.") String descripcion,
            @NotBlank(message = "Elige un color.") @Pattern(regexp = COLOR, message = MENSAJE_COLOR) String color) {
    }

    // ----- Áreas (A-06)
    public record AreaAdminDto(Long id, String nombre, String correo, boolean activo, long categoriasActivas) {
        public static AreaAdminDto de(Area a, long categorias) {
            return new AreaAdminDto(a.getId(), a.getNombre(), a.getCorreo(), a.isActivo(), categorias);
        }
    }

    public record AreaRequest(
            @NotBlank(message = "Ingresa el nombre del área.") @Size(max = 120, message = "Máximo 120 caracteres.") String nombre,
            @Email(message = "Ingresa un correo válido.") @Size(max = 160) String correo) {
    }

    // ----- Ubicaciones (A-07)
    public record UbicacionAdminDto(Long id, Long padreId, String nivel, String nombre, boolean activo) {
        public static UbicacionAdminDto de(Ubicacion u) {
            return new UbicacionAdminDto(u.getId(), u.getPadre() == null ? null : u.getPadre().getId(),
                    u.getNivel().name(), u.getNombre(), u.isActivo());
        }
    }

    public record UbicacionRequest(Long padreId,
            @NotBlank(message = "Ingresa el nombre.") @Size(max = 120, message = "Máximo 120 caracteres.") String nombre) {
    }

    // ----- Configuración (A-08)
    public record ConfiguracionDto(String clave, String valor, String descripcion, int minimo, int maximo) {
    }

    public record ConfiguracionRequest(@NotBlank(message = "Ingresa un valor.") String valor) {
    }
}

package pe.edu.unmsm.sigsu.catalogos.api;

import pe.edu.unmsm.sigsu.catalogos.dominio.Area;
import pe.edu.unmsm.sigsu.catalogos.dominio.Categoria;
import pe.edu.unmsm.sigsu.catalogos.dominio.EstadoConfig;
import pe.edu.unmsm.sigsu.catalogos.dominio.Prioridad;
import pe.edu.unmsm.sigsu.catalogos.dominio.Ubicacion;

/** DTO de lectura de los catálogos. Las entidades nunca salen directamente por la API. */
public final class CatalogoDtos {

    private CatalogoDtos() {
    }

    public record AreaDto(Long id, String nombre) {
        public static AreaDto de(Area a) {
            return new AreaDto(a.getId(), a.getNombre());
        }
    }

    public record PrioridadDto(Long id, String codigo, String nombre, String color, int plazoHoras) {
        public static PrioridadDto de(Prioridad p) {
            return new PrioridadDto(p.getId(), p.getCodigo(), p.getNombre(), p.getColor(), p.getPlazoHoras());
        }
    }

    public record EstadoDto(String codigo, String nombre, String descripcion, String color, int orden) {
        public static EstadoDto de(EstadoConfig e) {
            return new EstadoDto(e.getCodigo(), e.getNombre(), e.getDescripcion(), e.getColor(), e.getOrden());
        }
    }

    public record CategoriaDto(Long id, String nombre, String ejemplos, String icono, String tipo,
            AreaDto area, PrioridadDto prioridadSugerida) {
        public static CategoriaDto de(Categoria c) {
            return new CategoriaDto(c.getId(), c.getNombre(), c.getEjemplos(), c.getIcono(), c.getTipo().name(),
                    AreaDto.de(c.getArea()), PrioridadDto.de(c.getPrioridad()));
        }
    }

    public record UbicacionDto(Long id, String nombre, String nivel) {
        public static UbicacionDto de(Ubicacion u) {
            return new UbicacionDto(u.getId(), u.getNombre(), u.getNivel().name());
        }
    }
}

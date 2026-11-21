package pe.edu.unmsm.sigsu.catalogos.api;

import java.util.List;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.AreaDto;
import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.CategoriaDto;
import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.EstadoDto;
import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.PrioridadDto;
import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.UbicacionDto;
import pe.edu.unmsm.sigsu.catalogos.datos.AreaRepository;
import pe.edu.unmsm.sigsu.catalogos.datos.CategoriaRepository;
import pe.edu.unmsm.sigsu.catalogos.datos.EstadoConfigRepository;
import pe.edu.unmsm.sigsu.catalogos.datos.PrioridadRepository;
import pe.edu.unmsm.sigsu.catalogos.datos.UbicacionRepository;
import pe.edu.unmsm.sigsu.catalogos.dominio.Ubicacion;

/** Lectura de catálogos para cualquier usuario autenticado (formularios y filtros). */
@RestController
@RequestMapping("/api/v1")
@Transactional(readOnly = true)
public class CatalogoController {

    private final CategoriaRepository categorias;
    private final PrioridadRepository prioridades;
    private final EstadoConfigRepository estados;
    private final AreaRepository areas;
    private final UbicacionRepository ubicaciones;

    public CatalogoController(CategoriaRepository categorias, PrioridadRepository prioridades,
            EstadoConfigRepository estados, AreaRepository areas, UbicacionRepository ubicaciones) {
        this.categorias = categorias;
        this.prioridades = prioridades;
        this.estados = estados;
        this.areas = areas;
        this.ubicaciones = ubicaciones;
    }

    @GetMapping("/categorias")
    public List<CategoriaDto> categorias() {
        return categorias.findByActivoTrueOrderByNombre().stream().map(CategoriaDto::de).toList();
    }

    @GetMapping("/prioridades")
    public List<PrioridadDto> prioridades() {
        return prioridades.findByActivoTrueOrderByOrden().stream().map(PrioridadDto::de).toList();
    }

    @GetMapping("/estados")
    public List<EstadoDto> estados() {
        return estados.findAllByOrderByOrden().stream().map(EstadoDto::de).toList();
    }

    @GetMapping("/areas")
    public List<AreaDto> areas() {
        return areas.findByActivoTrueOrderByNombre().stream().map(AreaDto::de).toList();
    }

    /** Sin padreId devuelve las sedes; con padreId, los hijos de ese nodo (ubicación en cascada). */
    @GetMapping("/ubicaciones")
    public List<UbicacionDto> ubicaciones(@RequestParam(required = false) Long padreId) {
        var lista = padreId == null
                ? ubicaciones.findByPadreIsNullAndActivoTrueOrderByNombre()
                : ubicaciones.findByPadreIdAndActivoTrueOrderByNombre(padreId);
        return lista.stream().sorted(Ubicacion.ORDEN_NATURAL).map(UbicacionDto::de).toList();
    }
}

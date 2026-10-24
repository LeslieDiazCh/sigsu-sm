package pe.edu.unmsm.sigsu.catalogos.api;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.ActivoRequest;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.AreaAdminDto;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.AreaRequest;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.CategoriaAdminDto;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.CategoriaRequest;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.ConfiguracionDto;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.ConfiguracionRequest;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.EstadoRequest;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.PrioridadAdminDto;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.PrioridadRequest;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.UbicacionAdminDto;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.UbicacionRequest;
import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.EstadoDto;
import pe.edu.unmsm.sigsu.catalogos.aplicacion.AdminCatalogoService;
import pe.edu.unmsm.sigsu.comun.seguridad.SesionActual;

/** A-03 a A-08. No hay DELETE: se desactiva. Solo ADMINISTRADOR. */
@RestController
@RequestMapping("/api/v1/admin")
public class AdminCatalogosController {

    private final AdminCatalogoService servicio;
    private final SesionActual sesion;

    public AdminCatalogosController(AdminCatalogoService servicio, SesionActual sesion) {
        this.servicio = servicio;
        this.sesion = sesion;
    }

    private Long admin() {
        return sesion.obtener().id();
    }

    @GetMapping("/categorias")
    public List<CategoriaAdminDto> categorias() {
        return servicio.categorias();
    }

    @PostMapping("/categorias")
    public ResponseEntity<CategoriaAdminDto> crearCategoria(@Valid @RequestBody CategoriaRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servicio.guardarCategoria(null, req, admin()));
    }

    @PutMapping("/categorias/{id}")
    public CategoriaAdminDto editarCategoria(@PathVariable Long id, @Valid @RequestBody CategoriaRequest req) {
        return servicio.guardarCategoria(id, req, admin());
    }

    @PatchMapping("/categorias/{id}/activo")
    public CategoriaAdminDto activarCategoria(@PathVariable Long id, @RequestBody ActivoRequest req) {
        return servicio.activarCategoria(id, req.activo(), admin());
    }

    @GetMapping("/prioridades")
    public List<PrioridadAdminDto> prioridades() {
        return servicio.prioridades();
    }

    @PostMapping("/prioridades")
    public ResponseEntity<PrioridadAdminDto> crearPrioridad(@Valid @RequestBody PrioridadRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servicio.guardarPrioridad(null, req, admin()));
    }

    @PutMapping("/prioridades/{id}")
    public PrioridadAdminDto editarPrioridad(@PathVariable Long id, @Valid @RequestBody PrioridadRequest req) {
        return servicio.guardarPrioridad(id, req, admin());
    }

    @PatchMapping("/prioridades/{id}/activo")
    public PrioridadAdminDto activarPrioridad(@PathVariable Long id, @RequestBody ActivoRequest req) {
        return servicio.activarPrioridad(id, req.activo(), admin());
    }

    @PutMapping("/estados/{codigo}")
    public EstadoDto editarEstado(@PathVariable String codigo, @Valid @RequestBody EstadoRequest req) {
        return servicio.guardarEstado(codigo, req, admin());
    }

    @GetMapping("/areas")
    public List<AreaAdminDto> areas() {
        return servicio.areas();
    }

    @PostMapping("/areas")
    public ResponseEntity<AreaAdminDto> crearArea(@Valid @RequestBody AreaRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servicio.guardarArea(null, req, admin()));
    }

    @PutMapping("/areas/{id}")
    public AreaAdminDto editarArea(@PathVariable Long id, @Valid @RequestBody AreaRequest req) {
        return servicio.guardarArea(id, req, admin());
    }

    @PatchMapping("/areas/{id}/activo")
    public AreaAdminDto activarArea(@PathVariable Long id, @RequestBody ActivoRequest req) {
        return servicio.activarArea(id, req.activo(), admin());
    }

    @GetMapping("/ubicaciones")
    public List<UbicacionAdminDto> ubicaciones() {
        return servicio.ubicaciones();
    }

    @PostMapping("/ubicaciones")
    public ResponseEntity<UbicacionAdminDto> crearUbicacion(@Valid @RequestBody UbicacionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servicio.crearUbicacion(req, admin()));
    }

    @PutMapping("/ubicaciones/{id}")
    public UbicacionAdminDto renombrarUbicacion(@PathVariable Long id, @Valid @RequestBody UbicacionRequest req) {
        return servicio.renombrarUbicacion(id, req, admin());
    }

    @PatchMapping("/ubicaciones/{id}/activo")
    public UbicacionAdminDto activarUbicacion(@PathVariable Long id, @RequestBody ActivoRequest req) {
        return servicio.activarUbicacion(id, req.activo(), admin());
    }

    @GetMapping("/configuracion")
    public List<ConfiguracionDto> configuracion() {
        return servicio.configuracion();
    }

    @PutMapping("/configuracion/{clave}")
    public ConfiguracionDto guardarConfiguracion(@PathVariable String clave, @Valid @RequestBody ConfiguracionRequest req) {
        return servicio.guardarConfiguracion(clave, req.valor(), admin());
    }
}

package pe.edu.unmsm.sigsu.usuarios.api;

import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import pe.edu.unmsm.sigsu.comun.seguridad.SesionActual;
import pe.edu.unmsm.sigsu.comun.web.Pagina;
import pe.edu.unmsm.sigsu.usuarios.api.AdminUsuarioDtos.CambiarEstadoRequest;
import pe.edu.unmsm.sigsu.usuarios.api.AdminUsuarioDtos.ContrasenaTemporalDto;
import pe.edu.unmsm.sigsu.usuarios.api.AdminUsuarioDtos.GuardarUsuarioRequest;
import pe.edu.unmsm.sigsu.usuarios.api.AdminUsuarioDtos.RolDto;
import pe.edu.unmsm.sigsu.usuarios.api.AdminUsuarioDtos.UsuarioAdminDto;
import pe.edu.unmsm.sigsu.usuarios.aplicacion.GestionUsuariosService;
import pe.edu.unmsm.sigsu.usuarios.dominio.EstadoCuenta;
import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;

/** A-01, A-02 y A-10. Solo ADMINISTRADOR (regla de ruta /api/v1/admin/** en SecurityConfig). */
@RestController
@RequestMapping("/api/v1/admin")
public class AdminUsuariosController {

    private final GestionUsuariosService servicio;
    private final SesionActual sesion;

    public AdminUsuariosController(GestionUsuariosService servicio, SesionActual sesion) {
        this.servicio = servicio;
        this.sesion = sesion;
    }

    @GetMapping("/usuarios")
    public Pagina<UsuarioAdminDto> listar(@RequestParam(required = false) Rol rol,
            @RequestParam(required = false) EstadoCuenta estado, @RequestParam(required = false) Long areaId,
            @RequestParam(required = false) String q, @RequestParam(defaultValue = "0") int pagina,
            @RequestParam(defaultValue = "15") int tamano) {
        return servicio.listar(rol, estado, areaId, q,
                PageRequest.of(Math.max(0, pagina), Math.min(Math.max(1, tamano), 100), Sort.by("nombres", "apellidos", "id")));
    }

    @GetMapping("/usuarios/{id}")
    public UsuarioAdminDto obtener(@PathVariable Long id) {
        return servicio.obtener(id);
    }

    @PostMapping("/usuarios")
    public ResponseEntity<ContrasenaTemporalDto> crear(@Valid @RequestBody GuardarUsuarioRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servicio.crear(req, sesion.obtener().id()));
    }

    @PutMapping("/usuarios/{id}")
    public UsuarioAdminDto actualizar(@PathVariable Long id, @Valid @RequestBody GuardarUsuarioRequest req) {
        return servicio.actualizar(id, req, sesion.obtener().id());
    }

    @PatchMapping("/usuarios/{id}/estado")
    public UsuarioAdminDto cambiarEstado(@PathVariable Long id, @RequestBody CambiarEstadoRequest req) {
        return servicio.cambiarEstado(id, req.activo(), sesion.obtener().id());
    }

    @PostMapping("/usuarios/{id}/restablecer-contrasena")
    public ContrasenaTemporalDto restablecer(@PathVariable Long id) {
        return servicio.restablecer(id, sesion.obtener().id());
    }

    @GetMapping("/roles")
    public List<RolDto> roles() {
        return servicio.roles();
    }
}

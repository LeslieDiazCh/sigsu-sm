package pe.edu.unmsm.sigsu.usuarios.api;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import pe.edu.unmsm.sigsu.comun.seguridad.SesionActual;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.ActualizarPerfilRequest;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.AvatarRequest;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.CambiarContrasenaRequest;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.UsuarioDto;
import pe.edu.unmsm.sigsu.usuarios.aplicacion.PerfilService;

/** C-04 Mi perfil. También sirve para que el frontend sepa si hay una sesión activa. */
@RestController
@RequestMapping("/api/v1/perfil")
public class PerfilController {

    private final PerfilService servicio;
    private final SesionActual sesion;

    public PerfilController(PerfilService servicio, SesionActual sesion) {
        this.servicio = servicio;
        this.sesion = sesion;
    }

    @GetMapping
    public UsuarioDto obtener() {
        return servicio.obtener(sesion.obtener().id());
    }

    @PatchMapping
    public UsuarioDto actualizar(@Valid @RequestBody ActualizarPerfilRequest req) {
        return servicio.actualizar(sesion.obtener().id(), req);
    }

    @PutMapping("/contrasena")
    public ResponseEntity<Void> cambiarContrasena(@Valid @RequestBody CambiarContrasenaRequest req) {
        servicio.cambiarContrasena(sesion.obtener().id(), req);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/avatar")
    public UsuarioDto cambiarAvatar(@Valid @RequestBody AvatarRequest req) {
        return servicio.cambiarAvatar(sesion.obtener().id(), req);
    }
}

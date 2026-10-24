package pe.edu.unmsm.sigsu.notificaciones.api;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import pe.edu.unmsm.sigsu.comun.error.ApiException;
import pe.edu.unmsm.sigsu.comun.seguridad.SesionActual;
import pe.edu.unmsm.sigsu.notificaciones.datos.NotificacionRepository;
import pe.edu.unmsm.sigsu.notificaciones.dominio.Notificacion;

/** C-05 Notificaciones. */
@RestController
@RequestMapping("/api/v1/notificaciones")
public class NotificacionController {

    public record NotificacionDto(Long id, String titulo, String mensaje, String enlace, boolean leida, LocalDateTime fecha) {
        static NotificacionDto de(Notificacion n) {
            return new NotificacionDto(n.getId(), n.getTitulo(), n.getMensaje(), n.getEnlace(), n.isLeida(), n.getFecha());
        }
    }

    public record BandejaDto(long noLeidas, List<NotificacionDto> items) {
    }

    private final NotificacionRepository repo;
    private final SesionActual sesion;

    public NotificacionController(NotificacionRepository repo, SesionActual sesion) {
        this.repo = repo;
        this.sesion = sesion;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public BandejaDto listar() {
        Long id = sesion.obtener().id();
        return new BandejaDto(repo.countByUsuarioIdAndLeidaFalse(id),
                repo.recientes(id, PageRequest.of(0, 30)).stream().map(NotificacionDto::de).toList());
    }

    @PatchMapping("/{id}/leida")
    @Transactional
    public ResponseEntity<Void> marcar(@PathVariable Long id) {
        Long usuarioId = sesion.obtener().id();
        Notificacion n = repo.findById(id).filter(x -> x.getUsuarioId().equals(usuarioId))
                .orElseThrow(() -> ApiException.noEncontrado("No encontramos esa notificación."));
        n.setLeida(true);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/leer-todas")
    @Transactional
    public ResponseEntity<Void> marcarTodas() {
        repo.marcarTodas(sesion.obtener().id());
        return ResponseEntity.noContent().build();
    }
}

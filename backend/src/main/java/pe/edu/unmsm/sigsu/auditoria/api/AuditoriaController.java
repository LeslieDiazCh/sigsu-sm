package pe.edu.unmsm.sigsu.auditoria.api;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.persistence.criteria.Predicate;
import pe.edu.unmsm.sigsu.auditoria.datos.AuditoriaRepository;
import pe.edu.unmsm.sigsu.auditoria.dominio.Auditoria;
import pe.edu.unmsm.sigsu.comun.web.Pagina;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.UsuarioResumen;
import pe.edu.unmsm.sigsu.usuarios.datos.UsuarioRepository;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/** A-09 Auditoría: acciones administrativas, ingresos fallidos y bloqueos. Solo ADMINISTRADOR. */
@RestController
@RequestMapping("/api/v1/admin/auditoria")
public class AuditoriaController {

    public record AuditoriaDto(Long id, UsuarioResumen usuario, String accion, String entidad, String entidadId,
            String detalle, String ip, LocalDateTime fecha) {
    }

    private final AuditoriaRepository repo;
    private final UsuarioRepository usuarios;

    public AuditoriaController(AuditoriaRepository repo, UsuarioRepository usuarios) {
        this.repo = repo;
        this.usuarios = usuarios;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public Pagina<AuditoriaDto> listar(@RequestParam(required = false) Long usuarioId,
            @RequestParam(required = false) String accion,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta,
            @RequestParam(defaultValue = "0") int pagina, @RequestParam(defaultValue = "20") int tamano) {
        Specification<Auditoria> spec = (root, query, cb) -> {
            List<Predicate> p = new ArrayList<>();
            if (usuarioId != null) {
                p.add(cb.equal(root.get("usuarioId"), usuarioId));
            }
            if (accion != null && !accion.isBlank()) {
                p.add(cb.like(root.get("accion"), accion.trim().toUpperCase() + "%"));
            }
            if (desde != null) {
                p.add(cb.greaterThanOrEqualTo(root.get("fecha"), desde.atStartOfDay()));
            }
            if (hasta != null) {
                p.add(cb.lessThan(root.get("fecha"), hasta.plusDays(1).atStartOfDay()));
            }
            return cb.and(p.toArray(Predicate[]::new));
        };
        Page<Auditoria> page = repo.findAll(spec,
                PageRequest.of(Math.max(0, pagina), Math.min(Math.max(1, tamano), 100), Sort.by(Sort.Direction.DESC, "fecha", "id")));
        Map<Long, Usuario> nombres = usuarios.findAllById(page.getContent().stream().map(Auditoria::getUsuarioId)
                .filter(java.util.Objects::nonNull).distinct().toList()).stream()
                .collect(Collectors.toMap(Usuario::getId, Function.identity()));
        return Pagina.de(page, a -> new AuditoriaDto(a.getId(), UsuarioResumen.de(nombres.get(a.getUsuarioId())),
                a.getAccion(), a.getEntidad(), a.getEntidadId(), a.getDetalle(), a.getIp(), a.getFecha()));
    }

    /** Acciones distintas registradas, para el filtro. */
    @GetMapping("/acciones")
    @Transactional(readOnly = true)
    public List<String> acciones() {
        return repo.accionesDistintas();
    }
}

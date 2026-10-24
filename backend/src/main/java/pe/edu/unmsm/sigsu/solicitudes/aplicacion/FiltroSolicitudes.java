package pe.edu.unmsm.sigsu.solicitudes.aplicacion;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Subquery;
import pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Seguidor;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Solicitud;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/**
 * Filtros combinables de las listas (S-04, T-01, U-02, U-04).
 * El alcance por rol se aplica siempre, sin importar qué filtros envíe el cliente.
 */
public record FiltroSolicitudes(
        String vista,
        List<EstadoSolicitud> estados,
        Long categoriaId,
        Long prioridadId,
        Long tecnicoId,
        Long areaId,
        String q,
        Boolean vencidas,
        LocalDate desde,
        LocalDate hasta) {

    public Specification<Solicitud> comoSpec(Usuario u, LocalDateTime ahora) {
        return (root, query, cb) -> {
            List<Predicate> p = new ArrayList<>();

            switch (u.getRol()) {
                case SOLICITANTE -> {
                    if ("SIGUIENDO".equalsIgnoreCase(vista)) {
                        Subquery<Long> sq = query.subquery(Long.class);
                        var seg = sq.from(Seguidor.class);
                        sq.select(seg.get("solicitudId")).where(cb.equal(seg.get("usuarioId"), u.getId()));
                        p.add(root.get("id").in(sq));
                    } else {
                        p.add(cb.equal(root.get("solicitante").get("id"), u.getId()));
                    }
                }
                case TECNICO -> p.add(cb.equal(root.get("tecnico").get("id"), u.getId()));
                case SUPERVISOR -> {
                    List<Long> areas = u.getAreas().stream().map(a -> a.getId()).toList();
                    p.add(areas.isEmpty() ? cb.disjunction() : root.get("categoria").get("area").get("id").in(areas));
                }
                case ADMINISTRADOR -> {
                    // ve todo, solo lectura
                }
            }

            if (estados != null && !estados.isEmpty()) {
                p.add(root.get("estado").in(estados));
            }
            if (categoriaId != null) {
                p.add(cb.equal(root.get("categoria").get("id"), categoriaId));
            }
            if (prioridadId != null) {
                p.add(cb.equal(root.get("prioridad").get("id"), prioridadId));
            }
            if (tecnicoId != null) {
                p.add(cb.equal(root.get("tecnico").get("id"), tecnicoId));
            }
            if (areaId != null) {
                p.add(cb.equal(root.get("categoria").get("area").get("id"), areaId));
            }
            if (q != null && !q.isBlank()) {
                String patron = "%" + q.trim().toLowerCase(Locale.ROOT) + "%";
                p.add(cb.or(cb.like(cb.lower(root.get("codigo")), patron),
                        cb.like(cb.lower(root.get("descripcion")), patron)));
            }
            if (Boolean.TRUE.equals(vencidas)) {
                p.add(root.get("estado").in(EstadoSolicitud.PENDIENTES));
                p.add(cb.lessThan(root.get("fechaLimite"), ahora));
            }
            if (desde != null) {
                p.add(cb.greaterThanOrEqualTo(root.get("fechaRegistro"), desde.atStartOfDay()));
            }
            if (hasta != null) {
                p.add(cb.lessThan(root.get("fechaRegistro"), hasta.plusDays(1).atStartOfDay()));
            }
            return cb.and(p.toArray(Predicate[]::new));
        };
    }
}

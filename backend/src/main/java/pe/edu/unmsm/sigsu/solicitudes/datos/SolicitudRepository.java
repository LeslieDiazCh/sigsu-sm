package pe.edu.unmsm.sigsu.solicitudes.datos;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Solicitud;

public interface SolicitudRepository extends JpaRepository<Solicitud, Long>, JpaSpecificationExecutor<Solicitud> {

    @EntityGraph(attributePaths = { "categoria", "categoria.area", "prioridad", "solicitante", "tecnico", "ubicacion" })
    Optional<Solicitud> findByCodigo(String codigo);

    /** Listas paginadas: trae las relaciones que muestra cada fila en una sola consulta. */
    @Override
    @EntityGraph(attributePaths = { "categoria", "prioridad", "solicitante", "tecnico", "ubicacion" })
    Page<Solicitud> findAll(Specification<Solicitud> spec, Pageable pageable);

    /** Posibles duplicados: misma categoría y mismo ambiente, aún sin cerrar. */
    @EntityGraph(attributePaths = { "categoria" })
    List<Solicitud> findTop5ByUbicacionIdAndCategoriaIdAndEstadoNotOrderByFechaRegistroDesc(
            Long ubicacionId, Long categoriaId, EstadoSolicitud estado);

    /** Carga de cada técnico: [tecnicoId, pendientes, vencidas]. */
    @Query("""
            select s.tecnico.id, count(s), sum(case when s.fechaLimite < :ahora then 1 else 0 end)
            from Solicitud s
            where s.tecnico.id in :ids and s.estado in :estados
            group by s.tecnico.id
            """)
    List<Object[]> cargaPorTecnico(@Param("ids") Collection<Long> ids,
            @Param("estados") Collection<EstadoSolicitud> estados, @Param("ahora") LocalDateTime ahora);

    long countByTecnicoIdAndEstadoIn(Long tecnicoId, Collection<EstadoSolicitud> estados);

    long countByEstadoIn(Collection<EstadoSolicitud> estados);

    long countByEstadoInAndFechaLimiteBefore(Collection<EstadoSolicitud> estados, LocalDateTime ahora);

    long countBySolicitanteIdAndEstadoIn(Long solicitanteId, Collection<EstadoSolicitud> estados);

    long countBySolicitanteIdAndEstadoAndFechaCierreAfter(Long solicitanteId, EstadoSolicitud estado, LocalDateTime desde);

    @Query("select count(s) from Solicitud s where s.estado = :estado and s.categoria.area.id in :areas")
    long contarPorEstadoEnAreas(@Param("estado") EstadoSolicitud estado, @Param("areas") Collection<Long> areas);

    List<Solicitud> findByEstadoAndFechaResolucionBefore(EstadoSolicitud estado, LocalDateTime limite);

    @EntityGraph(attributePaths = { "prioridad" })
    List<Solicitud> findByEstadoIn(Collection<EstadoSolicitud> estados);
}

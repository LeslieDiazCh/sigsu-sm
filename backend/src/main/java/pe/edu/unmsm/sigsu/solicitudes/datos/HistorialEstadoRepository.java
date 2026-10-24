package pe.edu.unmsm.sigsu.solicitudes.datos;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import pe.edu.unmsm.sigsu.solicitudes.dominio.HistorialEstado;

public interface HistorialEstadoRepository extends JpaRepository<HistorialEstado, Long> {

    @EntityGraph(attributePaths = "usuario")
    List<HistorialEstado> findBySolicitudIdOrderByFechaAscIdAsc(Long solicitudId);

    boolean existsBySolicitudIdAndUsuarioId(Long solicitudId, Long usuarioId);
}

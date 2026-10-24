package pe.edu.unmsm.sigsu.solicitudes.datos;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import pe.edu.unmsm.sigsu.solicitudes.dominio.Evidencia;

public interface EvidenciaRepository extends JpaRepository<Evidencia, Long> {

    @EntityGraph(attributePaths = "autor")
    List<Evidencia> findBySolicitudIdOrderByFechaAscIdAsc(Long solicitudId);

    long countBySolicitudId(Long solicitudId);
}

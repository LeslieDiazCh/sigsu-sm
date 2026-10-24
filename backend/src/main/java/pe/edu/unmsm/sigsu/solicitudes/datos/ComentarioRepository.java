package pe.edu.unmsm.sigsu.solicitudes.datos;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import pe.edu.unmsm.sigsu.solicitudes.dominio.Comentario;

public interface ComentarioRepository extends JpaRepository<Comentario, Long> {

    @EntityGraph(attributePaths = "autor")
    List<Comentario> findBySolicitudIdOrderByFechaAscIdAsc(Long solicitudId);
}

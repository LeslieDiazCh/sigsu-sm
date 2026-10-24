package pe.edu.unmsm.sigsu.catalogos.datos;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import pe.edu.unmsm.sigsu.catalogos.dominio.Prioridad;

public interface PrioridadRepository extends JpaRepository<Prioridad, Long> {

    List<Prioridad> findByActivoTrueOrderByOrden();

    Optional<Prioridad> findByCodigo(String codigo);

    List<Prioridad> findAllByOrderByOrden();
}

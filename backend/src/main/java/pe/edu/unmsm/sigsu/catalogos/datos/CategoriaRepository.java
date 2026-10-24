package pe.edu.unmsm.sigsu.catalogos.datos;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import pe.edu.unmsm.sigsu.catalogos.dominio.Categoria;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    @EntityGraph(attributePaths = { "area", "prioridad" })
    List<Categoria> findByActivoTrueOrderByNombre();

    @EntityGraph(attributePaths = { "area", "prioridad" })
    List<Categoria> findAllByOrderByNombre();

    java.util.Optional<Categoria> findByNombreIgnoreCase(String nombre);

    long countByAreaIdAndActivoTrue(Long areaId);

    boolean existsByPrioridadIdAndActivoTrue(Long prioridadId);
}

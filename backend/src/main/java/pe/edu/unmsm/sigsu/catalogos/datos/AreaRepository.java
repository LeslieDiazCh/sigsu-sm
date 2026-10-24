package pe.edu.unmsm.sigsu.catalogos.datos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import pe.edu.unmsm.sigsu.catalogos.dominio.Area;

public interface AreaRepository extends JpaRepository<Area, Long> {

    List<Area> findByActivoTrueOrderByNombre();

    List<Area> findAllByOrderByNombre();

    java.util.Optional<Area> findByNombreIgnoreCase(String nombre);
}

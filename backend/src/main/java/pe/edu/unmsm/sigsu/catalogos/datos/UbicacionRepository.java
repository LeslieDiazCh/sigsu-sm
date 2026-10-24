package pe.edu.unmsm.sigsu.catalogos.datos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import pe.edu.unmsm.sigsu.catalogos.dominio.Ubicacion;

public interface UbicacionRepository extends JpaRepository<Ubicacion, Long> {

    List<Ubicacion> findByPadreIsNullAndActivoTrueOrderByNombre();

    List<Ubicacion> findByPadreIdAndActivoTrueOrderByNombre(Long padreId);
}

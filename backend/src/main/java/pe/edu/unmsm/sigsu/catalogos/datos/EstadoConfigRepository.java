package pe.edu.unmsm.sigsu.catalogos.datos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import pe.edu.unmsm.sigsu.catalogos.dominio.EstadoConfig;

public interface EstadoConfigRepository extends JpaRepository<EstadoConfig, String> {

    List<EstadoConfig> findAllByOrderByOrden();
}

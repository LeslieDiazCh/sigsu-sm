package pe.edu.unmsm.sigsu.catalogos.datos;

import org.springframework.data.jpa.repository.JpaRepository;

import pe.edu.unmsm.sigsu.catalogos.dominio.Configuracion;

public interface ConfiguracionRepository extends JpaRepository<Configuracion, String> {
}

package pe.edu.unmsm.sigsu.auditoria.datos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import pe.edu.unmsm.sigsu.auditoria.dominio.Auditoria;

public interface AuditoriaRepository extends JpaRepository<Auditoria, Long>, JpaSpecificationExecutor<Auditoria> {

    @Query("select distinct a.accion from Auditoria a order by a.accion")
    List<String> accionesDistintas();
}

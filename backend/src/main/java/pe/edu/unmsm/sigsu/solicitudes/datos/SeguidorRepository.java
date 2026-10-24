package pe.edu.unmsm.sigsu.solicitudes.datos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import pe.edu.unmsm.sigsu.solicitudes.dominio.Seguidor;

public interface SeguidorRepository extends JpaRepository<Seguidor, Long> {

    boolean existsBySolicitudIdAndUsuarioId(Long solicitudId, Long usuarioId);

    @Modifying
    @Query("delete from Seguidor s where s.solicitudId = :solicitudId and s.usuarioId = :usuarioId")
    int eliminar(@Param("solicitudId") Long solicitudId, @Param("usuarioId") Long usuarioId);

    @Query("select s.usuarioId from Seguidor s where s.solicitudId = :solicitudId")
    List<Long> usuariosQueSiguen(@Param("solicitudId") Long solicitudId);
}

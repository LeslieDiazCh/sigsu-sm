package pe.edu.unmsm.sigsu.notificaciones.datos;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import pe.edu.unmsm.sigsu.notificaciones.dominio.Notificacion;

public interface NotificacionRepository extends JpaRepository<Notificacion, Long> {

    /** No leídas primero, luego las más recientes. */
    @Query("select n from Notificacion n where n.usuarioId = :usuarioId order by n.leida asc, n.fecha desc, n.id desc")
    List<Notificacion> recientes(@Param("usuarioId") Long usuarioId, Pageable pageable);

    long countByUsuarioIdAndLeidaFalse(Long usuarioId);

    @Modifying
    @Query("update Notificacion n set n.leida = true where n.usuarioId = :usuarioId and n.leida = false")
    int marcarTodas(@Param("usuarioId") Long usuarioId);
}

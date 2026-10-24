package pe.edu.unmsm.sigsu.notificaciones.aplicacion;

import java.time.Clock;
import java.time.LocalDateTime;

import org.springframework.stereotype.Component;

import pe.edu.unmsm.sigsu.notificaciones.datos.NotificacionRepository;
import pe.edu.unmsm.sigsu.notificaciones.dominio.Notificacion;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/** C-05: la campana de notificaciones dentro del sistema. */
@Component
public class CanalEnApp implements CanalNotificacion {

    private final NotificacionRepository repo;
    private final Clock reloj;

    public CanalEnApp(NotificacionRepository repo, Clock reloj) {
        this.repo = repo;
        this.reloj = reloj;
    }

    @Override
    public void entregar(Usuario destinatario, Mensaje m) {
        repo.save(new Notificacion(destinatario.getId(), m.titulo(), m.cuerpo(), m.enlace(), LocalDateTime.now(reloj)));
    }
}

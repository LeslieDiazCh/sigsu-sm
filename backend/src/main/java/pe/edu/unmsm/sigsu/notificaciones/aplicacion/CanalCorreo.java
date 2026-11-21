package pe.edu.unmsm.sigsu.notificaciones.aplicacion;

import org.springframework.stereotype.Component;

import pe.edu.unmsm.sigsu.comun.config.AppProperties;
import pe.edu.unmsm.sigsu.comun.correo.EmailSender;
import pe.edu.unmsm.sigsu.comun.correo.PlantillaCorreo;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/** Envía por correo solo los eventos clave y las alertas de vencimiento, para no saturar la bandeja. */
@Component
public class CanalCorreo implements CanalNotificacion {

    private final EmailSender correo;
    private final AppProperties props;

    public CanalCorreo(EmailSender correo, AppProperties props) {
        this.correo = correo;
        this.props = props;
    }

    @Override
    public void entregar(Usuario destinatario, Mensaje m) {
        if (!m.enviarCorreo()) {
            return;
        }
        String enlace = m.enlace() == null ? null : props.frontendUrl() + m.enlace();
        correo.enviar(destinatario.getCorreo(), m.titulo() + " · SIGSU-SM",
                PlantillaCorreo.construir(props.frontendUrl(), m.titulo(), m.cuerpo(), "Ver solicitud", enlace));
    }
}

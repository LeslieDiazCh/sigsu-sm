package pe.edu.unmsm.sigsu.usuarios.aplicacion;

import java.time.Clock;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

import org.springframework.stereotype.Component;

import pe.edu.unmsm.sigsu.comun.config.AppProperties;
import pe.edu.unmsm.sigsu.comun.correo.EmailSender;
import pe.edu.unmsm.sigsu.comun.correo.PlantillaCorreo;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/**
 * Correos de seguridad de la cuenta (HU-01, HU-04, HU-06). Solo los recibe el dueño del correo, así que no
 * revelan a un tercero si la cuenta existe. El envío es asíncrono: un fallo del correo no interrumpe la operación.
 */
@Component
public class AvisosSeguridad {

    private static final DateTimeFormatter FECHA = DateTimeFormatter.ofPattern("dd/MM/yyyy 'a las' HH:mm");

    private final EmailSender correo;
    private final AppProperties props;
    private final Clock reloj;

    public AvisosSeguridad(EmailSender correo, AppProperties props, Clock reloj) {
        this.correo = correo;
        this.props = props;
        this.reloj = reloj;
    }

    /** Se bloqueó la cuenta por intentos fallidos. */
    public void cuentaBloqueada(Usuario u, int intentos, long minutos) {
        correo.enviar(u.getCorreo(), "Bloqueamos tu cuenta por seguridad · SIGSU-SM",
                PlantillaCorreo.construir(props.frontendUrl(), "Bloqueamos tu cuenta por seguridad",
                        "Hola " + u.getNombres() + ", el " + ahora() + " hubo " + intentos
                                + " intentos fallidos de ingreso a tu cuenta, así que la bloqueamos " + minutos
                                + " minutos. Si fuiste tú, espera y vuelve a intentarlo. Si no fuiste tú, cambia tu "
                                + "contraseña ahora.",
                        "Cambiar mi contraseña", props.frontendUrl() + "/recuperar"));
    }

    /** Se cambió o se restableció la contraseña. */
    public void contrasenaCambiada(Usuario u) {
        correo.enviar(u.getCorreo(), "Tu contraseña se cambió · SIGSU-SM",
                PlantillaCorreo.construir(props.frontendUrl(), "Tu contraseña se cambió",
                        "Hola " + u.getNombres() + ", la contraseña de tu cuenta se cambió el " + ahora()
                                + ". Si fuiste tú, no necesitas hacer nada. Si no fuiste tú, recupera tu cuenta de "
                                + "inmediato.",
                        "Recuperar mi cuenta", props.frontendUrl() + "/recuperar"));
    }

    private String ahora() {
        return LocalDateTime.now(reloj).format(FECHA);
    }
}

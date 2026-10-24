package pe.edu.unmsm.sigsu.comun.correo;

/**
 * Punto de extensión para el correo.
 * Desarrollo: Mailpit (no envía nada real). Producción: SMTP del proveedor transaccional.
 */
public interface EmailSender {

    void enviar(String para, String asunto, String html);
}

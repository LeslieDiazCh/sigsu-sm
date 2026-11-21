package pe.edu.unmsm.sigsu.comun.correo;

import org.springframework.web.util.HtmlUtils;

/**
 * Plantilla HTML única para todos los correos: logo, título, mensaje y un botón opcional.
 * Usa tablas y estilos en línea porque es lo que muestran bien Gmail y Outlook, y escapa el texto
 * para evitar inyección de HTML.
 */
public final class PlantillaCorreo {

    private PlantillaCorreo() {
    }

    /**
     * @param urlBase dirección pública del frontend; de ahí se carga el logo
     * @param enlace  destino del botón, o null si el correo no lleva botón
     */
    public static String construir(String urlBase, String titulo, String mensaje, String textoBoton, String enlace) {
        String boton = enlace == null ? "" : """
                <tr><td style="padding:24px 0 8px">
                  <a href="%s" style="background:#6D5DFC;color:#ffffff;text-decoration:none;padding:13px 24px;
                     border-radius:12px;font-weight:700;display:inline-block">%s</a>
                </td></tr>
                <tr><td style="color:#8E8AA8;font-size:12px;line-height:1.5;word-break:break-all">
                  Si el botón no funciona, copia este enlace en tu navegador:<br>%s
                </td></tr>
                """.formatted(HtmlUtils.htmlEscape(enlace), HtmlUtils.htmlEscape(textoBoton), HtmlUtils.htmlEscape(enlace));
        return """
                <!doctype html>
                <html lang="es">
                <body style="margin:0;background:#F4F1FF;font-family:'Segoe UI',Arial,sans-serif">
                <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="background:#F4F1FF;padding:32px 12px">
                  <tr><td align="center">
                    <table role="presentation" width="100%%" cellpadding="0" cellspacing="0"
                           style="max-width:540px;background:#ffffff;border-radius:20px;overflow:hidden">
                      <tr><td style="background:#1B3358;padding:20px 32px">
                        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
                          <td style="padding-right:12px"><img src="%s/marca/logo-sigsu-blanco.png" width="34" height="38" alt=""
                               style="display:block;border:0"></td>
                          <td style="color:#ffffff;font-size:18px;font-weight:800;letter-spacing:.02em">SIGSU-SM</td>
                        </tr></table>
                      </td></tr>
                      <tr><td style="padding:32px">
                        <table role="presentation" width="100%%" cellpadding="0" cellspacing="0">
                          <tr><td style="color:#1C1A33;font-size:22px;font-weight:800;line-height:1.3;padding-bottom:12px">%s</td></tr>
                          <tr><td style="color:#5B5875;font-size:15px;line-height:1.6">%s</td></tr>
                          %s
                        </table>
                      </td></tr>
                      <tr><td style="background:#FAF9FF;color:#8E8AA8;font-size:12px;line-height:1.5;padding:18px 32px">
                        Sistema Integral de Gestión de Servicios Universitarios · Universidad Nacional Mayor de San Marcos<br>
                        Este es un mensaje automático; no respondas a este correo.
                      </td></tr>
                    </table>
                  </td></tr>
                </table>
                </body>
                </html>
                """.formatted(HtmlUtils.htmlEscape(urlBase), HtmlUtils.htmlEscape(titulo), HtmlUtils.htmlEscape(mensaje), boton);
    }
}

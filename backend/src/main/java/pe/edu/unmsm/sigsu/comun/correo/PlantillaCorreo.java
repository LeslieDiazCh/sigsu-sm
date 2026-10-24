package pe.edu.unmsm.sigsu.comun.correo;

import org.springframework.web.util.HtmlUtils;

/** Plantilla HTML simple y consistente para todos los correos. Escapa el texto para evitar inyección de HTML. */
public final class PlantillaCorreo {

    private PlantillaCorreo() {
    }

    public static String construir(String titulo, String mensaje, String textoBoton, String enlace) {
        String boton = enlace == null ? "" : """
                <p style="margin:28px 0"><a href="%s" style="background:#6D5DFC;color:#fff;text-decoration:none;
                padding:12px 22px;border-radius:12px;font-weight:600;display:inline-block">%s</a></p>
                <p style="color:#8E8AA8;font-size:12px">Si el botón no funciona, copia este enlace: %s</p>
                """.formatted(HtmlUtils.htmlEscape(enlace), HtmlUtils.htmlEscape(textoBoton), HtmlUtils.htmlEscape(enlace));
        return """
                <div style="font-family:Segoe UI,Arial,sans-serif;background:#F4F1FF;padding:32px">
                  <div style="max-width:520px;margin:auto;background:#fff;border-radius:20px;padding:32px;
                       box-shadow:0 10px 30px rgba(76,59,214,.08)">
                    <p style="color:#6D5DFC;font-weight:700;letter-spacing:.04em;margin:0 0 16px">SIGSU-SM</p>
                    <h1 style="color:#1C1A33;font-size:22px;margin:0 0 12px">%s</h1>
                    <p style="color:#5B5875;line-height:1.6;margin:0">%s</p>
                    %s
                    <p style="color:#8E8AA8;font-size:12px;margin-top:32px">Universidad Nacional Mayor de San Marcos ·
                    Sistema Integral de Gestión de Servicios Universitarios</p>
                  </div>
                </div>
                """.formatted(HtmlUtils.htmlEscape(titulo), HtmlUtils.htmlEscape(mensaje), boton);
    }
}

package pe.edu.unmsm.sigsu.comun.config;

import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** Configuración propia de SIGSU-SM. Los valores sensibles llegan por variables de entorno. */
@ConfigurationProperties(prefix = "app")
public record AppProperties(
        String frontendUrl,
        String uploadsDir,
        List<String> dominiosPermitidos,
        String mailFrom,
        boolean cookieSegura,
        String demoPassword,
        int limiteIntentosPorMinuto,
        Jwt jwt,
        Asistente asistente) {

    public record Jwt(String secret, int duracionHoras) {
    }

    /** Asistente: sin clave de Gemini responde solo el modo guiado. */
    public record Asistente(String geminiApiKey, String geminiModelo, int mensajesPorMinuto) {
    }
}

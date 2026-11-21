package pe.edu.unmsm.sigsu.comun.correo;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

import pe.edu.unmsm.sigsu.comun.config.AppProperties;
import tools.jackson.databind.ObjectMapper;

/**
 * Envío por la API HTTPS de Brevo. Se usa en la nube, donde el plan gratuito de la plataforma bloquea
 * los puertos SMTP. Se activa solo si existe la variable BREVO_API_KEY; si no, se usa {@link SmtpEmailSender}.
 */
@Component
@ConditionalOnExpression("!'${BREVO_API_KEY:}'.isBlank()")
public class BrevoApiEmailSender implements EmailSender {

    private static final Logger log = LoggerFactory.getLogger(BrevoApiEmailSender.class);
    private static final URI API = URI.create("https://api.brevo.com/v3/smtp/email");

    private final String apiKey;
    private final AppProperties props;
    private final ObjectMapper json;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();

    public BrevoApiEmailSender(@Value("${BREVO_API_KEY}") String apiKey, AppProperties props, ObjectMapper json) {
        this.apiKey = apiKey.strip();
        this.props = props;
        this.json = json;
    }

    /** Asíncrono: si el proveedor falla, la operación del usuario no se interrumpe. */
    @Async
    @Override
    public void enviar(String para, String asunto, String html) {
        try {
            String cuerpo = json.writeValueAsString(Map.of(
                    "sender", Map.of("name", "SIGSU-SM", "email", props.mailFrom()),
                    "to", List.of(Map.of("email", para)),
                    "subject", asunto,
                    "htmlContent", html));
            HttpRequest req = HttpRequest.newBuilder(API)
                    .timeout(Duration.ofSeconds(15))
                    .header("api-key", apiKey)
                    .header("Content-Type", "application/json")
                    .header("Accept", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(cuerpo))
                    .build();
            HttpResponse<String> res = http.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() / 100 == 2) {
                log.info("Correo enviado: '{}'", asunto);
            } else {
                log.warn("Brevo rechazó el correo '{}': HTTP {}", asunto, res.statusCode());
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } catch (Exception e) {
            log.warn("No se pudo enviar el correo '{}': {}", asunto, e.getMessage());
        }
    }
}

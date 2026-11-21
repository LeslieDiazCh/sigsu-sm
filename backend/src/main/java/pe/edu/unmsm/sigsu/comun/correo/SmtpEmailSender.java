package pe.edu.unmsm.sigsu.comun.correo;

import java.nio.charset.StandardCharsets;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

import jakarta.mail.internet.MimeMessage;
import pe.edu.unmsm.sigsu.comun.config.AppProperties;

/** Envío por SMTP (Mailpit en desarrollo). Si existe BREVO_API_KEY se usa {@link BrevoApiEmailSender}. */
@Component
@ConditionalOnExpression("'${BREVO_API_KEY:}'.isBlank()")
public class SmtpEmailSender implements EmailSender {

    private static final Logger log = LoggerFactory.getLogger(SmtpEmailSender.class);

    private final JavaMailSender mailSender;
    private final AppProperties props;

    public SmtpEmailSender(JavaMailSender mailSender, AppProperties props) {
        this.mailSender = mailSender;
        this.props = props;
    }

    /** Asíncrono: si el servidor de correo falla, la operación del usuario no se interrumpe. */
    @Async
    @Override
    public void enviar(String para, String asunto, String html) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, false, StandardCharsets.UTF_8.name());
            helper.setFrom(props.mailFrom(), "SIGSU-SM");
            helper.setTo(para);
            helper.setSubject(asunto);
            helper.setText(html, true);
            mailSender.send(msg);
            log.info("Correo enviado: '{}'", asunto);
        } catch (Exception e) {
            log.warn("No se pudo enviar el correo '{}': {}", asunto, e.getMessage());
        }
    }
}

package pe.edu.unmsm.sigsu.comun.seguridad;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;

import org.springframework.http.ResponseCookie;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import pe.edu.unmsm.sigsu.comun.config.AppProperties;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/** Emite el JWT de sesión y construye la cookie que lo transporta. */
@Service
public class TokenServicio {

    public static final String COOKIE = "SIGSU_SESION";

    private final JwtEncoder encoder;
    private final AppProperties props;
    private final Clock reloj;

    public TokenServicio(JwtEncoder encoder, AppProperties props, Clock reloj) {
        this.encoder = encoder;
        this.props = props;
        this.reloj = reloj;
    }

    public String emitir(Usuario usuario) {
        Instant ahora = reloj.instant();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("sigsu")
                .subject(String.valueOf(usuario.getId()))
                .issuedAt(ahora)
                .expiresAt(ahora.plus(duracion()))
                .claim("rol", usuario.getRol().name())
                .claim("nombre", usuario.getNombreCompleto())
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    public ResponseCookie cookieSesion(String token) {
        return base(token).maxAge(duracion()).build();
    }

    public ResponseCookie cookieCierre() {
        return base("").maxAge(0).build();
    }

    private ResponseCookie.ResponseCookieBuilder base(String valor) {
        return ResponseCookie.from(COOKIE, valor)
                .httpOnly(true)
                .secure(props.cookieSegura())
                .sameSite("Strict")
                .path("/");
    }

    private Duration duracion() {
        return Duration.ofHours(props.jwt().duracionHoras());
    }
}

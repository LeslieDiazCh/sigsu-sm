package pe.edu.unmsm.sigsu.comun.seguridad;

import java.util.Set;

import org.springframework.security.oauth2.server.resource.web.BearerTokenResolver;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;

/**
 * Lee el JWT desde la cookie HttpOnly (JavaScript no puede leerla, lo que protege contra XSS).
 * En los endpoints públicos de autenticación se ignora, para que una cookie vencida no impida iniciar sesión.
 */
public class CookieTokenResolver implements BearerTokenResolver {

    static final Set<String> RUTAS_PUBLICAS = Set.of(
            "/api/v1/auth/login",
            "/api/v1/auth/logout",
            "/api/v1/auth/registro",
            "/api/v1/auth/verificar-correo",
            "/api/v1/auth/reenviar-verificacion",
            "/api/v1/auth/recuperar",
            "/api/v1/auth/restablecer");

    @Override
    public String resolve(HttpServletRequest request) {
        if (RUTAS_PUBLICAS.contains(request.getRequestURI())) {
            return null;
        }
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return null;
        }
        for (Cookie c : cookies) {
            if (TokenServicio.COOKIE.equals(c.getName()) && !c.getValue().isBlank()) {
                return c.getValue();
            }
        }
        return null;
    }
}

package pe.edu.unmsm.sigsu.comun.seguridad;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Límite de peticiones por IP en las rutas de acceso público que se pueden abusar: inicio de sesión, registro,
 * recuperación de contraseña y reenvío de verificación. Complementa el bloqueo por cuenta tras 3 intentos fallidos:
 * frena a quien prueba muchas cuentas distintas o envía correos masivos. Ventana fija en memoria (una instancia).
 */
class LimiteIntentosFilter extends OncePerRequestFilter {

    private static final Set<String> RUTAS = Set.of(
            "/api/v1/auth/login", "/api/v1/auth/registro", "/api/v1/auth/recuperar", "/api/v1/auth/reenviar-verificacion");

    private record Ventana(long inicio, int cuenta) {
    }

    private final int maximo;
    private final long duracionMs;
    private final Map<String, Ventana> ventanas = new ConcurrentHashMap<>();

    LimiteIntentosFilter(int maximo, Duration duracion) {
        this.maximo = maximo;
        this.duracionMs = duracion.toMillis();
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest req) {
        return !"POST".equals(req.getMethod()) || !RUTAS.contains(req.getRequestURI());
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain cadena)
            throws ServletException, IOException {
        long ahora = System.currentTimeMillis();
        if (ventanas.size() > 10_000) {
            ventanas.values().removeIf(v -> ahora - v.inicio() > duracionMs);
        }
        String clave = req.getRemoteAddr() + req.getRequestURI();
        Ventana v = ventanas.merge(clave, new Ventana(ahora, 1),
                (actual, nueva) -> ahora - actual.inicio() > duracionMs ? nueva : new Ventana(actual.inicio(), actual.cuenta() + 1));
        if (v.cuenta() > maximo) {
            long espera = Math.max(1, (v.inicio() + duracionMs - ahora) / 1000);
            res.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            res.setHeader("Retry-After", String.valueOf(espera));
            res.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
            res.setCharacterEncoding("UTF-8");
            res.getWriter().write("{\"status\":429,\"title\":\"Too Many Requests\",\"codigo\":\"DEMASIADOS_INTENTOS\","
                    + "\"mensaje\":\"Hiciste demasiados intentos seguidos. Espera " + espera + " segundos e inténtalo de nuevo.\"}");
            return;
        }
        cadena.doFilter(req, res);
    }
}

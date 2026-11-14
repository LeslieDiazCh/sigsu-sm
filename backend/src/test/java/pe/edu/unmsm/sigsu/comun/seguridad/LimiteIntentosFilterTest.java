package pe.edu.unmsm.sigsu.comun.seguridad;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

/** Límite de intentos por IP en las rutas públicas de acceso (OWASP A07: fallas de identificación). */
class LimiteIntentosFilterTest {

    private static MockHttpServletResponse enviar(LimiteIntentosFilter filtro, String metodo, String ruta, String ip) throws Exception {
        var req = new MockHttpServletRequest(metodo, ruta);
        req.setRemoteAddr(ip);
        var res = new MockHttpServletResponse();
        filtro.doFilter(req, res, new MockFilterChain());
        return res;
    }

    @Test
    @DisplayName("Pasado el máximo de intentos por minuto responde 429 con el tiempo de espera")
    void superaElLimite() throws Exception {
        var filtro = new LimiteIntentosFilter(3, Duration.ofMinutes(1));
        for (int i = 0; i < 3; i++) {
            assertThat(enviar(filtro, "POST", "/api/v1/auth/login", "10.0.0.1").getStatus()).isEqualTo(200);
        }
        var bloqueada = enviar(filtro, "POST", "/api/v1/auth/login", "10.0.0.1");
        assertThat(bloqueada.getStatus()).isEqualTo(429);
        assertThat(bloqueada.getHeader("Retry-After")).isNotNull();
        assertThat(bloqueada.getContentAsString()).contains("DEMASIADOS_INTENTOS");
    }

    @Test
    @DisplayName("Cada IP tiene su propio contador")
    void porIp() throws Exception {
        var filtro = new LimiteIntentosFilter(1, Duration.ofMinutes(1));
        enviar(filtro, "POST", "/api/v1/auth/login", "10.0.0.1");
        assertThat(enviar(filtro, "POST", "/api/v1/auth/login", "10.0.0.2").getStatus()).isEqualTo(200);
    }

    @Test
    @DisplayName("No limita las demás rutas ni las consultas")
    void soloRutasDeAcceso() throws Exception {
        var filtro = new LimiteIntentosFilter(1, Duration.ofMinutes(1));
        for (int i = 0; i < 5; i++) {
            assertThat(enviar(filtro, "POST", "/api/v1/solicitudes", "10.0.0.1").getStatus()).isEqualTo(200);
            assertThat(enviar(filtro, "GET", "/api/v1/auth/login", "10.0.0.1").getStatus()).isEqualTo(200);
        }
    }
}

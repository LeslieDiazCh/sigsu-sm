package pe.edu.unmsm.sigsu.comun.seguridad;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import jakarta.servlet.http.Cookie;
import pe.edu.unmsm.sigsu.PruebaIntegracion;

/**
 * Defensas OWASP de la API: token CSRF y cabeceras de seguridad (RNF-01).
 * Usa un contexto propio: el ayudante csrf() de las otras pruebas reemplaza el repositorio CSRF del contexto
 * compartido por uno de prueba, y aquí se necesita el comportamiento real del servidor.
 */
@TestPropertySource(properties = "app.limite-intentos-por-minuto=9999")
class SeguridadApiTest extends PruebaIntegracion {

    @Autowired
    private WebApplicationContext contexto;

    /** MockMvc sin el token CSRF automático: se comporta como una página de otro sitio. */
    private MockMvc sinToken;

    @BeforeEach
    void preparar() {
        sinToken = MockMvcBuilders.webAppContextSetup(contexto).apply(SecurityMockMvcConfigurers.springSecurity()).build();
    }

    @Test
    @DisplayName("Una petición que cambia datos sin token CSRF se rechaza (403)")
    void sinTokenCsrf() throws Exception {
        sinToken.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json("correo", VALERIA, "contrasena", CLAVE)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Flujo del navegador: la cookie XSRF-TOKEN devuelta en la cabecera X-XSRF-TOKEN permite iniciar sesión")
    void tokenDesdeLaCookie() throws Exception {
        var primera = sinToken.perform(get("/api/v1/perfil")).andReturn().getResponse();
        Cookie xsrf = primera.getCookie("XSRF-TOKEN");
        assertThat(xsrf).isNotNull();
        assertThat(xsrf.isHttpOnly()).as("el frontend necesita leerla").isFalse();
        assertThat(xsrf.getAttribute("SameSite")).isEqualTo("Strict");

        sinToken.perform(post("/api/v1/auth/login").cookie(xsrf).header("X-XSRF-TOKEN", xsrf.getValue())
                .contentType(MediaType.APPLICATION_JSON).content(json("correo", VALERIA, "contrasena", CLAVE)))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Las respuestas llevan las cabeceras de seguridad")
    void cabecerasDeSeguridad() throws Exception {
        sinToken.perform(get("/api/v1/perfil"))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string("X-Frame-Options", "DENY"))
                .andExpect(header().string("Referrer-Policy", "strict-origin-when-cross-origin"))
                .andExpect(header().exists("Content-Security-Policy"))
                .andExpect(header().exists("Permissions-Policy"));
    }
}

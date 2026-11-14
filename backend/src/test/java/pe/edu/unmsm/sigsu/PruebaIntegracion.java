package pe.edu.unmsm.sigsu;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.MockMvcBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import jakarta.servlet.http.Cookie;
import pe.edu.unmsm.sigsu.comun.correo.EmailSender;

/**
 * Base de las pruebas de integración y de API: la aplicación completa sobre un MySQL efímero (Testcontainers),
 * con las cuentas demo del perfil "test" y el envío de correo reemplazado por un simulado.
 * Cada petición lleva un token CSRF válido, como las que envía el frontend.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import({ TestcontainersConfiguration.class, PruebaIntegracion.ConCsrf.class })
public abstract class PruebaIntegracion {

    @TestConfiguration(proxyBeanMethods = false)
    static class ConCsrf {
        @Bean
        MockMvcBuilderCustomizer peticionesConCsrf() {
            return builder -> builder.defaultRequest(get("/").with(csrf()));
        }
    }

    protected static final String CLAVE = "Prueba-SIGSU-2026";
    protected static final String COOKIE = "SIGSU_SESION";

    protected static final String VALERIA = "valeria.castro@unmsm.edu.pe";
    protected static final String MARTIN = "martin.paredes@unmsm.edu.pe";
    protected static final String JORGE = "jorge.salazar@unmsm.edu.pe";
    protected static final String CARMEN = "carmen.rojas@unmsm.edu.pe";
    protected static final String ANA = "ana.torres@unmsm.edu.pe";
    protected static final String DIEGO = "diego.mendoza@unmsm.edu.pe";
    protected static final String ADMIN = "admin@unmsm.edu.pe";

    @Autowired
    protected MockMvc mvc;

    @MockitoBean
    protected EmailSender correo;

    /** Inicia sesión y devuelve la cookie con el JWT. */
    protected Cookie ingresar(String correoUsuario) throws Exception {
        var res = mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json("correo", correoUsuario, "contrasena", CLAVE)))
                .andExpect(status().isOk())
                .andReturn();
        return res.getResponse().getCookie(COOKIE);
    }

    /** Petición con JSON y la cookie de sesión. */
    protected static MockHttpServletRequestBuilder conJson(MockHttpServletRequestBuilder req, Cookie sesion, String cuerpo) {
        return req.cookie(sesion).contentType(MediaType.APPLICATION_JSON).content(cuerpo);
    }

    /** JSON plano a partir de pares clave, valor (cadenas entre comillas, números y booleanos tal cual). */
    protected static String json(Object... pares) {
        var sb = new StringBuilder("{");
        for (int i = 0; i < pares.length; i += 2) {
            if (i > 0) {
                sb.append(',');
            }
            sb.append('"').append(pares[i]).append("\":");
            Object v = pares[i + 1];
            sb.append(v instanceof String s ? "\"" + s.replace("\"", "\\\"") + "\"" : String.valueOf(v));
        }
        return sb.append('}').toString();
    }
}

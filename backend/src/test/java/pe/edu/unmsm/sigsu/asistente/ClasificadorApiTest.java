package pe.edu.unmsm.sigsu.asistente;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.jayway.jsonpath.JsonPath;

import jakarta.servlet.http.Cookie;
import pe.edu.unmsm.sigsu.PruebaIntegracion;

/**
 * HU-42 Completar la solicitud desde un texto libre. En las pruebas no hay clave de IA, así que propone el motor
 * de palabras clave (escenario "Propuesta sin servicio de IA"); el contrato de la respuesta es el mismo con IA.
 */
class ClasificadorApiTest extends PruebaIntegracion {

    private String clasificar(Cookie quien, String texto, int estadoHttp) throws Exception {
        return mvc.perform(conJson(post("/api/v1/asistente/clasificar"), quien, json("texto", texto)))
                .andExpect(status().is(estadoHttp))
                .andReturn().getResponse().getContentAsString();
    }

    @Test
    @DisplayName("Completar la solicitud desde un texto libre: categoría, ambiente con su cascada e 'impide usar' marcado")
    void completarDesdeTextoLibre() throws Exception {
        String r = clasificar(ingresar(MARTIN), "el proyector del aula 205 del pabellón nuevo no prende y estoy en clase", 200);

        assertThat((String) JsonPath.read(r, "$.categoria")).isEqualTo("Proyector y multimedia");
        assertThat(((Number) JsonPath.read(r, "$.ubicacion.ambienteId")).longValue()).isEqualTo(3125L);
        assertThat((String) JsonPath.read(r, "$.ubicacion.ruta")).contains("Pabellón nuevo").contains("Aula 205 NP");
        assertThat((Object) JsonPath.read(r, "$.ubicacion.sedeId")).isNotNull();
        assertThat((Object) JsonPath.read(r, "$.ubicacion.pisoId")).isNotNull();
        assertThat((Boolean) JsonPath.read(r, "$.impideUso")).isTrue();
    }

    @Test
    @DisplayName("Propuesta sin servicio de IA: propone 'Red e Internet' con reglas y lo indica")
    void propuestaSinIa() throws Exception {
        String r = clasificar(ingresar(VALERIA), "no hay internet en el laboratorio 3", 200);

        assertThat((String) JsonPath.read(r, "$.categoria")).isEqualTo("Red e Internet");
        assertThat((String) JsonPath.read(r, "$.ubicacion.ruta")).contains("Laboratorio 3");
        assertThat((String) JsonPath.read(r, "$.motor")).isEqualTo("REGLAS");
    }

    @Test
    @DisplayName("Texto sin una categoría reconocible: no propone categoría")
    void textoSinCategoria() throws Exception {
        String r = clasificar(ingresar(VALERIA), "quisiera saber cómo estará el clima el fin de semana", 200);

        assertThat((Object) JsonPath.read(r, "$.categoriaId")).isNull();
        assertThat((Object) JsonPath.read(r, "$.ubicacion")).isNull();
    }

    @Test
    @DisplayName("Solo los solicitantes usan la propuesta y el texto debe tener entre 20 y 500 caracteres")
    void validacionYPermisos() throws Exception {
        clasificar(ingresar(ANA), "el proyector del aula 205 no prende", 403);
        String r = clasificar(ingresar(VALERIA), "no hay luz", 400);
        assertThat((String) JsonPath.read(r, "$.errores.texto")).isEqualTo("Escribe entre 20 y 500 caracteres.");
    }
}

package pe.edu.unmsm.sigsu.asistente;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.jayway.jsonpath.JsonPath;

import jakarta.servlet.http.Cookie;
import pe.edu.unmsm.sigsu.PruebaIntegracion;

/** HU-40 Asistente (EP-04). En las pruebas no hay clave de IA, así que responde el modo guiado. */
class AsistenteApiTest extends PruebaIntegracion {

    private String preguntar(Cookie quien, String mensaje, int estadoHttp) throws Exception {
        return mvc.perform(conJson(post("/api/v1/asistente/mensajes"), quien, json("mensaje", mensaje)))
                .andExpect(status().is(estadoHttp))
                .andReturn().getResponse().getContentAsString();
    }

    private String registrarComoValeria(Cookie valeria) throws Exception {
        String categorias = mvc.perform(get("/api/v1/categorias").cookie(valeria)).andReturn().getResponse().getContentAsString();
        long redInternet = ((List<Number>) JsonPath.read(categorias, "$[?(@.nombre == 'Red e Internet')].id")).get(0).longValue();
        String cuerpo = mvc.perform(conJson(post("/api/v1/solicitudes"), valeria,
                json("categoriaId", redInternet, "ubicacionId", 1005, "descripcion", "El wifi del laboratorio no conecta desde ayer.")))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return JsonPath.read(cuerpo, "$.codigo");
    }

    @Test
    @DisplayName("Consultar el estado de mis solicitudes: responde con su estado y un enlace a cada una")
    void estadoDeMisSolicitudes() throws Exception {
        Cookie valeria = ingresar(VALERIA);
        String codigo = registrarComoValeria(valeria);

        String respuesta = preguntar(valeria, "¿Cómo van mis solicitudes?", 200);
        assertThat((String) JsonPath.read(respuesta, "$.respuesta")).contains(codigo).contains("Registrada");
        assertThat((List<String>) JsonPath.read(respuesta, "$.enlaces[*].ruta")).contains("/solicitudes/" + codigo);
        assertThat((String) JsonPath.read(respuesta, "$.motor")).isEqualTo("GUIADO");
    }

    @Test
    @DisplayName("No revela solicitudes ajenas: otra persona que pregunta por el código no obtiene sus datos")
    void noRevelaSolicitudesAjenas() throws Exception {
        String codigo = registrarComoValeria(ingresar(VALERIA));

        String respuesta = preguntar(ingresar(MARTIN), "¿En qué estado está " + codigo + "?", 200);
        assertThat((String) JsonPath.read(respuesta, "$.respuesta")).contains("No encuentro").doesNotContain("Red e Internet");
        assertThat((List<String>) JsonPath.read(respuesta, "$.enlaces[*].ruta")).doesNotContain("/solicitudes/" + codigo);
    }

    @Test
    @DisplayName("La dueña sí puede preguntar por su solicitud por código")
    void consultaPorCodigo() throws Exception {
        Cookie valeria = ingresar(VALERIA);
        String codigo = registrarComoValeria(valeria);

        String respuesta = preguntar(valeria, "estado de " + codigo.toLowerCase(), 200);
        assertThat((String) JsonPath.read(respuesta, "$.respuesta")).contains(codigo).contains("Red e Internet");
    }

    @Test
    @DisplayName("Modo guiado sin servicio de IA: explica cómo registrar y enlaza a Registrar solicitud")
    void comoRegistrar() throws Exception {
        String respuesta = preguntar(ingresar(VALERIA), "¿Cómo registro una nueva solicitud?", 200);
        assertThat((String) JsonPath.read(respuesta, "$.respuesta")).contains("3 pasos");
        assertThat((List<String>) JsonPath.read(respuesta, "$.enlaces[*].ruta")).contains("/solicitudes/nueva");
    }

    @Test
    @DisplayName("Mensaje demasiado largo: 400 con el error junto al campo")
    void mensajeDemasiadoLargo() throws Exception {
        mvc.perform(conJson(post("/api/v1/asistente/mensajes"), ingresar(VALERIA), json("mensaje", "a".repeat(501))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores.mensaje").value("El mensaje debe tener como máximo 500 caracteres."));
    }

    @Test
    @DisplayName("El asistente exige sesión")
    void exigeSesion() throws Exception {
        mvc.perform(post("/api/v1/asistente/mensajes").contentType("application/json").content(json("mensaje", "hola")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Pasado el límite de mensajes por minuto responde 429")
    void limiteDeMensajes() throws Exception {
        Cookie lucia = ingresar("lucia.ramos@unmsm.edu.pe");
        for (int i = 0; i < 20; i++) {
            preguntar(lucia, "hola", 200);
        }
        preguntar(lucia, "hola", 429);
    }
}

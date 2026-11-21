package pe.edu.unmsm.sigsu.solicitudes;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import org.springframework.mock.web.MockMultipartFile;

import com.jayway.jsonpath.JsonPath;

import jakarta.servlet.http.Cookie;
import pe.edu.unmsm.sigsu.PruebaIntegracion;

/**
 * Flujo de demostración del enunciado: iniciar sesión → registrar → guardar en MySQL → consultar → cambiar estado.
 * Escenarios de EP-02 y EP-03 (HU-07, HU-11, HU-12, HU-14, HU-17, HU-19 y HU-20).
 */
class FlujoSolicitudApiTest extends PruebaIntegracion {

    /** Laboratorio 3, piso 3 del Pabellón antiguo de la FISI (V2 y V4 de las migraciones). */
    private static final long LABORATORIO_3 = 1005;

    private Cookie valeria;
    private Cookie jorge;
    private Cookie ana;
    private long redInternet;
    private long prioridadMedia;
    private long idAna;

    @BeforeEach
    void preparar() throws Exception {
        valeria = ingresar(VALERIA);
        jorge = ingresar(JORGE);
        ana = ingresar(ANA);
        String categorias = mvc.perform(get("/api/v1/categorias").cookie(valeria)).andReturn().getResponse().getContentAsString();
        redInternet = ((List<Number>) JsonPath.read(categorias, "$[?(@.nombre == 'Red e Internet')].id")).get(0).longValue();
        String prioridades = mvc.perform(get("/api/v1/prioridades").cookie(valeria)).andReturn().getResponse().getContentAsString();
        prioridadMedia = ((List<Number>) JsonPath.read(prioridades, "$[?(@.codigo == 'MEDIA')].id")).get(0).longValue();
        String perfilAna = mvc.perform(get("/api/v1/perfil").cookie(ana)).andReturn().getResponse().getContentAsString();
        idAna = ((Number) JsonPath.read(perfilAna, "$.id")).longValue();
    }

    private String registrar(String descripcion) throws Exception {
        String cuerpo = mvc.perform(conJson(post("/api/v1/solicitudes"), valeria,
                json("categoriaId", redInternet, "ubicacionId", LABORATORIO_3, "descripcion", descripcion, "impideUso", false)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.codigo").value(org.hamcrest.Matchers.matchesPattern("SOL-\\d{4}-\\d{6}")))
                .andExpect(jsonPath("$.estado").value("REGISTRADA"))
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(cuerpo, "$.codigo");
    }

    private void transicion(Cookie quien, String codigo, String cuerpo, int estadoHttp) throws Exception {
        mvc.perform(conJson(post("/api/v1/solicitudes/" + codigo + "/transiciones"), quien, cuerpo))
                .andExpect(status().is(estadoHttp));
    }

    @Test
    @DisplayName("Recorrido completo de los 6 estados con su historial")
    void recorridoCompleto() throws Exception {
        String codigo = registrar("El wifi del laboratorio se desconecta cada pocos minutos.");

        transicion(jorge, codigo, json("accion", "EVALUAR"), 200);
        transicion(jorge, codigo, json("accion", "ASIGNAR", "prioridadId", prioridadMedia, "tecnicoId", idAna), 200);
        transicion(ana, codigo, json("accion", "INICIAR"), 200);
        transicion(ana, codigo, json("accion", "RESOLVER",
                "notaSolucion", "Se reinició el punto de acceso y se cambió el canal."), 200);
        transicion(valeria, codigo, json("accion", "CONFIRMAR", "calificacion", 5), 200);

        String detalle = mvc.perform(get("/api/v1/solicitudes/" + codigo).cookie(valeria))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("CERRADA"))
                .andExpect(jsonPath("$.calificacion").value(5))
                .andExpect(jsonPath("$.tecnico.id").value(idAna))
                .andReturn().getResponse().getContentAsString();
        List<String> estados = JsonPath.read(detalle, "$.historial[*].estadoNuevo");
        assertThat(estados).contains("EN_EVALUACION", "ASIGNADA", "EN_ATENCION", "RESUELTA", "CERRADA");
    }

    @Test
    @DisplayName("Datos incompletos: 400 con el mensaje junto al campo y sin registrar")
    void datosIncompletos() throws Exception {
        mvc.perform(conJson(post("/api/v1/solicitudes"), valeria,
                json("categoriaId", redInternet, "ubicacionId", LABORATORIO_3, "descripcion", "Muy corto")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores.descripcion").exists());
    }

    @Test
    @DisplayName("Un paso fuera de orden se rechaza con 409")
    void transicionFueraDeOrden() throws Exception {
        String codigo = registrar("El proyector del laboratorio no muestra imagen.");
        transicion(jorge, codigo, json("accion", "ASIGNAR", "prioridadId", prioridadMedia, "tecnicoId", idAna), 409);
    }

    @Test
    @DisplayName("La solicitante ve su solicitud, pero su rol no puede evaluarla (403)")
    void rolIncorrecto() throws Exception {
        String codigo = registrar("No hay conexión a internet en el laboratorio 3.");
        transicion(valeria, codigo, json("accion", "EVALUAR"), 403);
    }

    @Test
    @DisplayName("Una solicitud ajena no se puede ver: responde 404")
    void solicitudAjena() throws Exception {
        String codigo = registrar("El punto de red de la mesa 4 no funciona.");
        mvc.perform(get("/api/v1/solicitudes/" + codigo).cookie(ingresar(MARTIN))).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Para el supervisor de otra área la solicitud no existe (404)")
    void supervisorDeOtraArea() throws Exception {
        String codigo = registrar("El wifi del segundo piso está muy lento.");
        transicion(ingresar(CARMEN), codigo, json("accion", "EVALUAR"), 404);
    }

    @Test
    @DisplayName("Solo el técnico asignado la atiende; para otro técnico no existe (404)")
    void soloTecnicoAsignado() throws Exception {
        String codigo = registrar("La red cableada del laboratorio se cae por las tardes.");
        transicion(jorge, codigo, json("accion", "EVALUAR"), 200);
        transicion(jorge, codigo, json("accion", "ASIGNAR", "prioridadId", prioridadMedia, "tecnicoId", idAna), 200);
        transicion(ingresar(DIEGO), codigo, json("accion", "INICIAR"), 404);
        transicion(ana, codigo, json("accion", "INICIAR"), 200);
    }

    @Test
    @DisplayName("La solución exige una nota de al menos 20 caracteres")
    void notaDeSolucionObligatoria() throws Exception {
        String codigo = registrar("El access point del laboratorio parpadea en rojo.");
        transicion(jorge, codigo, json("accion", "EVALUAR"), 200);
        transicion(jorge, codigo, json("accion", "ASIGNAR", "prioridadId", prioridadMedia, "tecnicoId", idAna), 200);
        transicion(ana, codigo, json("accion", "INICIAR"), 200);
        transicion(ana, codigo, json("accion", "RESOLVER", "notaSolucion", "Listo."), 400);
    }

    @Test
    @DisplayName("Si impide usar el ambiente, la prioridad sube un nivel: Alta pasa a Urgente (2 h) y Media a Alta (24 h)")
    void prioridadUrgente() throws Exception {
        String categorias = mvc.perform(get("/api/v1/categorias").cookie(valeria)).andReturn().getResponse().getContentAsString();
        long equipos = ((List<Number>) JsonPath.read(categorias, "$[?(@.nombre == 'Equipos de cómputo')].id")).get(0).longValue();

        // Red e Internet es Alta por defecto → Urgente
        String urgente = mvc.perform(conJson(post("/api/v1/solicitudes"), valeria,
                json("categoriaId", redInternet, "ubicacionId", LABORATORIO_3,
                        "descripcion", "No hay Internet en el laboratorio y la clase empieza ahora.", "impideUso", true)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.prioridad.codigo").value("URGENTE"))
                .andReturn().getResponse().getContentAsString();
        assertThat(horasDePlazo(urgente)).isEqualTo(2);

        // Equipos de cómputo es Media por defecto → Alta
        String alta = mvc.perform(conJson(post("/api/v1/solicitudes"), valeria,
                json("categoriaId", equipos, "ubicacionId", LABORATORIO_3,
                        "descripcion", "Ninguna computadora del laboratorio enciende desde la mañana.", "impideUso", true)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.prioridad.codigo").value("ALTA"))
                .andReturn().getResponse().getContentAsString();
        assertThat(horasDePlazo(alta)).isEqualTo(24);
    }

    private static long horasDePlazo(String solicitud) {
        java.time.LocalDateTime registro = java.time.LocalDateTime.parse(JsonPath.read(solicitud, "$.fechaRegistro"));
        java.time.LocalDateTime limite = java.time.LocalDateTime.parse(JsonPath.read(solicitud, "$.fechaLimite"));
        return java.time.Duration.between(registro, limite).toHours();
    }

    @Test
    @DisplayName("La evidencia se guarda en la base de datos y se descarga igual que se subió")
    void evidenciaEnBaseDeDatos() throws Exception {
        String codigo = registrar("El monitor del laboratorio muestra rayas de colores.");
        // PNG mínimo válido: el servidor valida la firma real del archivo, no la extensión
        byte[] png = java.util.Base64.getDecoder().decode(
                "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==");
        String cuerpo = mvc.perform(multipart("/api/v1/solicitudes/" + codigo + "/evidencias")
                        .file(new MockMultipartFile("archivo", "monitor.png", "image/png", png)).cookie(valeria))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long id = ((Number) JsonPath.read(cuerpo, "$.id")).longValue();

        byte[] descargado = mvc.perform(get("/api/v1/evidencias/" + id).cookie(valeria))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsByteArray();
        assertThat(descargado).isEqualTo(png);
        // Para quien no puede ver la solicitud, la evidencia no existe
        mvc.perform(get("/api/v1/evidencias/" + id).cookie(ingresar(MARTIN))).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Ubicaciones reales de la FISI en orden natural (Laboratorio 6 antes que Laboratorio 10)")
    void ubicacionesFisi() throws Exception {
        String edificios = mvc.perform(get("/api/v1/ubicaciones").param("padreId", "1").cookie(valeria))
                .andReturn().getResponse().getContentAsString();
        assertThat((List<String>) JsonPath.read(edificios, "$[*].nombre"))
                .contains("FISI – Pabellón antiguo", "FISI – Pabellón nuevo", "FISI – Áreas comunes");
        String piso3Nuevo = mvc.perform(get("/api/v1/ubicaciones").param("padreId", "152").cookie(valeria))
                .andReturn().getResponse().getContentAsString();
        assertThat((List<String>) JsonPath.read(piso3Nuevo, "$[*].nombre")).containsExactly(
                "Laboratorio 6", "Laboratorio 7", "Laboratorio 8", "Laboratorio 9", "Laboratorio 10", "Servicios higiénicos");
    }

    @Test
    @DisplayName("Rechazar la solución la devuelve a En atención y suma una reapertura")
    void rechazarSolucion() throws Exception {
        String codigo = registrar("Se pierde la conexión al usar la VPN de la universidad.");
        transicion(jorge, codigo, json("accion", "EVALUAR"), 200);
        transicion(jorge, codigo, json("accion", "ASIGNAR", "prioridadId", prioridadMedia, "tecnicoId", idAna), 200);
        transicion(ana, codigo, json("accion", "INICIAR"), 200);
        transicion(ana, codigo, json("accion", "RESOLVER", "notaSolucion", "Se actualizó el cliente VPN del equipo."), 200);
        transicion(valeria, codigo, json("accion", "RECHAZAR", "motivo", "Sigue desconectándose cada rato."), 200);

        mvc.perform(get("/api/v1/solicitudes/" + codigo).cookie(valeria))
                .andExpect(jsonPath("$.estado").value("EN_ATENCION"))
                .andExpect(jsonPath("$.reaperturas").value(1));
    }
}

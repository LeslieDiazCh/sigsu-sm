package pe.edu.unmsm.sigsu.solicitudes;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.jayway.jsonpath.JsonPath;

import jakarta.servlet.http.Cookie;
import pe.edu.unmsm.sigsu.PruebaIntegracion;

/**
 * HU-41 Asignación inmediata de urgencias: una solicitud Urgente pasa directo al técnico con menos carga.
 * (La regla que la vuelve Urgente es de HU-07 y la prueba FlujoSolicitudApiTest.prioridadUrgente.)
 */
class UrgenciasApiTest extends PruebaIntegracion {

    /** Aula 205 del Pabellón nuevo de la FISI (migración V4). */
    private static final long AULA_205_NP = 3125;

    private Cookie martin;
    private String categorias;

    @BeforeEach
    void preparar() throws Exception {
        martin = ingresar(MARTIN);
        categorias = mvc.perform(get("/api/v1/categorias").cookie(martin)).andReturn().getResponse().getContentAsString();
    }

    private long categoria(String nombre) {
        return ((List<Number>) JsonPath.read(categorias, "$[?(@.nombre == '" + nombre + "')].id")).get(0).longValue();
    }

    private String registrar(long categoriaId, boolean impideUso, String descripcion) throws Exception {
        return mvc.perform(conJson(post("/api/v1/solicitudes"), martin, json("categoriaId", categoriaId, "ubicacionId",
                AULA_205_NP, "descripcion", descripcion, "impideUso", impideUso)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
    }

    @Test
    @DisplayName("Asignación inmediata de una falla urgente al técnico con menos carga, hecha por el sistema")
    void asignacionInmediataDeUnaUrgencia() throws Exception {
        long soporte = ((List<Number>) JsonPath.read(categorias, "$[?(@.nombre == 'Proyector y multimedia')].area.id")).get(0).longValue();
        String tecnicos = mvc.perform(get("/api/v1/gestion/tecnicos").param("areaId", String.valueOf(soporte)).cookie(ingresar(JORGE)))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        assertThat((List<Object>) JsonPath.read(tecnicos, "$[*]")).hasSizeGreaterThanOrEqualTo(2);
        long sugerido = ((List<Number>) JsonPath.read(tecnicos, "$[?(@.sugerido == true)].id")).get(0).longValue();

        String detalle = registrar(categoria("Proyector y multimedia"), true,
                "El proyector no enciende y estoy en plena clase con los estudiantes.");

        assertThat((String) JsonPath.read(detalle, "$.prioridad.codigo")).isEqualTo("URGENTE");
        assertThat((String) JsonPath.read(detalle, "$.estado")).isEqualTo("ASIGNADA");
        assertThat(((Number) JsonPath.read(detalle, "$.tecnico.id")).longValue()).isEqualTo(sugerido);
        List<Map<String, Object>> historial = JsonPath.read(detalle, "$.historial");
        assertThat(historial).extracting(h -> h.get("accion")).containsExactly("REGISTRAR", "ASIGNAR_AUTOMATICO");
        Map<String, Object> automatico = historial.get(1);
        assertThat(automatico.get("usuario")).isNull();
        assertThat((String) automatico.get("motivo")).startsWith("Asignación automática por urgencia");
    }

    @Test
    @DisplayName("Una solicitud no urgente sigue el flujo normal: queda Registrada y sin técnico")
    void noUrgenteSigueElFlujoNormal() throws Exception {
        String detalle = registrar(categoria("Proyector y multimedia"), false,
                "El control remoto del proyector no funciona y no cambia la fuente.");

        assertThat((String) JsonPath.read(detalle, "$.prioridad.codigo")).isEqualTo("ALTA");
        assertThat((String) JsonPath.read(detalle, "$.estado")).isEqualTo("REGISTRADA");
        assertThat((Object) JsonPath.read(detalle, "$.tecnico")).isNull();
    }

    @Test
    @DisplayName("Urgencia sin técnicos disponibles: queda Registrada y sin técnico")
    void urgenciaSinTecnicosDisponibles() throws Exception {
        Cookie admin = ingresar(ADMIN);
        String sufijo = String.valueOf(System.nanoTime() % 100000);
        String area = mvc.perform(conJson(post("/api/v1/admin/areas"), admin, json("nombre", "Laboratorios de prueba " + sufijo)))
                .andExpect(status().is2xxSuccessful()).andReturn().getResponse().getContentAsString();
        long areaId = ((Number) JsonPath.read(area, "$.id")).longValue();
        String prioridades = mvc.perform(get("/api/v1/prioridades").cookie(admin)).andReturn().getResponse().getContentAsString();
        long alta = ((List<Number>) JsonPath.read(prioridades, "$[?(@.codigo == 'ALTA')].id")).get(0).longValue();
        String categoria = mvc.perform(conJson(post("/api/v1/admin/categorias"), admin, json("nombre", "Equipos de prueba " + sufijo,
                "ejemplos", "Equipos especiales del laboratorio", "icono", "monitor", "tipo", "SERVICIO", "areaId", areaId,
                "prioridadId", alta)))
                .andExpect(status().is2xxSuccessful()).andReturn().getResponse().getContentAsString();
        long categoriaId = ((Number) JsonPath.read(categoria, "$.id")).longValue();

        String detalle = registrar(categoriaId, true, "El equipo especial del laboratorio no enciende y estoy en clase.");

        assertThat((String) JsonPath.read(detalle, "$.prioridad.codigo")).isEqualTo("URGENTE");
        assertThat((String) JsonPath.read(detalle, "$.estado")).isEqualTo("REGISTRADA");
        assertThat((Object) JsonPath.read(detalle, "$.tecnico")).isNull();
    }
}

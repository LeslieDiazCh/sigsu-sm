package pe.edu.unmsm.sigsu.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import pe.edu.unmsm.sigsu.PruebaIntegracion;

/** HU-01 Iniciar sesión y reglas de acceso por rol (EP-01_acceso-y-cuentas.feature). */
class AutenticacionApiTest extends PruebaIntegracion {

    @Test
    @DisplayName("Inicio de sesión correcto: entrega la cookie HttpOnly y el perfil con su rol")
    void inicioCorrecto() throws Exception {
        var res = mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json("correo", JORGE, "contrasena", CLAVE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rol").value("SUPERVISOR"))
                .andReturn();

        var cookie = res.getResponse().getCookie(COOKIE);
        assertThat(cookie).isNotNull();
        assertThat(cookie.isHttpOnly()).isTrue();

        mvc.perform(get("/api/v1/perfil").cookie(cookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.correo").value(JORGE));
    }

    @Test
    @DisplayName("Credenciales incorrectas: 401 con un mensaje que no revela si el correo existe")
    void credencialesIncorrectas() throws Exception {
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json("correo", "nadie@unmsm.edu.pe", "contrasena", "otra-clave")))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.mensaje").value("Correo o contraseña incorrectos."));
    }

    @Test
    @DisplayName("Correo con formato inválido: 400 con el error junto al campo")
    void correoInvalido() throws Exception {
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json("correo", "no-es-un-correo", "contrasena", CLAVE)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores.correo").exists())
                .andExpect(jsonPath("$.traceId").exists());
    }

    @Test
    @DisplayName("Tres intentos fallidos bloquean la cuenta (423), aunque luego la contraseña sea correcta")
    void bloqueoTrasTresIntentos() throws Exception {
        String cuenta = "raul.vargas@unmsm.edu.pe";
        for (int i = 0; i < 2; i++) {
            mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                    .content(json("correo", cuenta, "contrasena", "clave-equivocada")))
                    .andExpect(status().isUnauthorized());
        }
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json("correo", cuenta, "contrasena", "clave-equivocada")))
                .andExpect(status().isLocked());
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json("correo", cuenta, "contrasena", CLAVE)))
                .andExpect(status().isLocked())
                .andExpect(jsonPath("$.codigo").value("CUENTA_BLOQUEADA"));
        // El dueño de la cuenta recibe el correo de advertencia
        verify(correo).enviar(eq(cuenta), contains("Bloqueamos tu cuenta"), anyString());
    }

    @Test
    @DisplayName("Cambiar la contraseña envía un correo de aviso al dueño de la cuenta (HU-06)")
    void avisoDeCambioDeContrasena() throws Exception {
        String cuenta = "pedro.huaman@unmsm.edu.pe";
        mvc.perform(conJson(put("/api/v1/perfil/contrasena"), ingresar(cuenta), json("actual", CLAVE, "nueva", "Otra-Clave-2026")))
                .andExpect(status().is2xxSuccessful());
        verify(correo).enviar(eq(cuenta), contains("Tu contraseña se cambió"), anyString());
    }

    @Test
    @DisplayName("Sin sesión no se accede a la API (401)")
    void sinSesion() throws Exception {
        mvc.perform(get("/api/v1/solicitudes")).andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Un solicitante no entra a la administración ni al dashboard (403)")
    void autorizacionPorRol() throws Exception {
        var valeria = ingresar(VALERIA);
        mvc.perform(get("/api/v1/admin/usuarios").cookie(valeria)).andExpect(status().isForbidden());
        mvc.perform(get("/api/v1/indicadores").cookie(valeria)).andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("El administrador sí accede a la gestión de usuarios")
    void administradorAccede() throws Exception {
        mvc.perform(get("/api/v1/admin/usuarios").cookie(ingresar(ADMIN))).andExpect(status().isOk());
    }
}

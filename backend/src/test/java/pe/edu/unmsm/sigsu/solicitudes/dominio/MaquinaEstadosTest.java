package pe.edu.unmsm.sigsu.solicitudes.dominio;

import static org.assertj.core.api.Assertions.assertThat;
import static pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud.ASIGNADA;
import static pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud.CERRADA;
import static pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud.EN_ATENCION;
import static pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud.EN_EVALUACION;
import static pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud.REGISTRADA;
import static pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud.RESUELTA;

import java.util.Arrays;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;

/** Reglas del flujo de 6 estados (HU-14, HU-15 y HU-17 a HU-21; ESP-06, transiciones). */
class MaquinaEstadosTest {

    @ParameterizedTest(name = "{0}: {1} → {2} por {3}")
    @CsvSource({
            "EVALUAR,   REGISTRADA,    EN_EVALUACION, SUPERVISOR",
            "ASIGNAR,   EN_EVALUACION, ASIGNADA,      SUPERVISOR",
            "CERRAR,    EN_EVALUACION, CERRADA,       SUPERVISOR",
            "INICIAR,   ASIGNADA,      EN_ATENCION,   TECNICO",
            "DEVOLVER,  ASIGNADA,      EN_EVALUACION, TECNICO",
            "RESOLVER,  EN_ATENCION,   RESUELTA,      TECNICO",
            "CONFIRMAR, RESUELTA,      CERRADA,       SOLICITANTE",
            "RECHAZAR,  RESUELTA,      EN_ATENCION,   SOLICITANTE",
    })
    @DisplayName("Cada acción tiene un estado de origen, uno de destino y un único rol")
    void reglaDeCadaAccion(AccionSolicitud accion, EstadoSolicitud desde, EstadoSolicitud hacia, Rol rol) {
        var regla = MaquinaEstados.regla(accion);
        assertThat(regla.desde()).isEqualTo(desde);
        assertThat(regla.hacia()).isEqualTo(hacia);
        assertThat(regla.rol()).isEqualTo(rol);
    }

    @Test
    @DisplayName("Todas las acciones del flujo tienen regla")
    void todasLasAccionesTienenRegla() {
        assertThat(Arrays.stream(AccionSolicitud.values()).map(MaquinaEstados::regla)).doesNotContainNull();
    }

    @Test
    @DisplayName("El supervisor solo puede evaluar una solicitud registrada")
    void supervisorEnRegistrada() {
        assertThat(MaquinaEstados.disponibles(REGISTRADA, Rol.SUPERVISOR)).containsExactly(AccionSolicitud.EVALUAR);
    }

    @Test
    @DisplayName("El solicitante confirma o rechaza una solicitud resuelta")
    void solicitanteEnResuelta() {
        assertThat(MaquinaEstados.disponibles(RESUELTA, Rol.SOLICITANTE))
                .containsExactlyInAnyOrder(AccionSolicitud.CONFIRMAR, AccionSolicitud.RECHAZAR);
    }

    @Test
    @DisplayName("El técnico inicia o devuelve una solicitud asignada")
    void tecnicoEnAsignada() {
        assertThat(MaquinaEstados.disponibles(ASIGNADA, Rol.TECNICO))
                .containsExactlyInAnyOrder(AccionSolicitud.INICIAR, AccionSolicitud.DEVOLVER);
    }

    @Test
    @DisplayName("Ningún rol puede saltarse pasos ni actuar sobre una solicitud cerrada")
    void sinAccionesFueraDeOrden() {
        assertThat(MaquinaEstados.disponibles(REGISTRADA, Rol.TECNICO)).isEmpty();
        assertThat(MaquinaEstados.disponibles(REGISTRADA, Rol.SOLICITANTE)).isEmpty();
        assertThat(MaquinaEstados.disponibles(EN_ATENCION, Rol.SUPERVISOR)).isEmpty();
        for (Rol rol : Rol.values()) {
            assertThat(MaquinaEstados.disponibles(CERRADA, rol)).isEmpty();
        }
    }

    @Test
    @DisplayName("El administrador no participa en el flujo de estados")
    void administradorSinAcciones() {
        for (EstadoSolicitud estado : EstadoSolicitud.values()) {
            assertThat(MaquinaEstados.disponibles(estado, Rol.ADMINISTRADOR)).isEmpty();
        }
        assertThat(MaquinaEstados.disponibles(EN_EVALUACION, Rol.SUPERVISOR))
                .containsExactlyInAnyOrder(AccionSolicitud.ASIGNAR, AccionSolicitud.CERRAR);
    }
}

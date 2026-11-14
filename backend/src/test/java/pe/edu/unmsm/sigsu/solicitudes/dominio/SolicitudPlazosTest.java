package pe.edu.unmsm.sigsu.solicitudes.dominio;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDateTime;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import pe.edu.unmsm.sigsu.catalogos.dominio.Prioridad;

/** Plazos por prioridad, vencidas y por vencer (HU-14, HU-22, HU-26 y HU-27; ESP-06, reglas de plazos). */
class SolicitudPlazosTest {

    private static final LocalDateTime REGISTRO = LocalDateTime.of(2026, 11, 2, 9, 0);

    private Solicitud solicitud;

    @BeforeEach
    void preparar() {
        solicitud = new Solicitud();
        solicitud.setFechaRegistro(REGISTRO);
        solicitud.setEstado(EstadoSolicitud.ASIGNADA);
        solicitud.aplicarPrioridad(prioridad(48));
    }

    private static Prioridad prioridad(int horas) {
        Prioridad p = new Prioridad();
        p.setPlazoHoras(horas);
        return p;
    }

    @Test
    @DisplayName("La fecha límite es la fecha de registro más el plazo de la prioridad")
    void fechaLimiteSegunPrioridad() {
        assertThat(solicitud.getFechaLimite()).isEqualTo(REGISTRO.plusHours(48));
    }

    @Test
    @DisplayName("Cambiar la prioridad recalcula la fecha límite desde el registro")
    void cambioDePrioridadRecalcula() {
        solicitud.aplicarPrioridad(prioridad(8));
        assertThat(solicitud.getFechaLimite()).isEqualTo(REGISTRO.plusHours(8));
    }

    @Test
    @DisplayName("Una solicitud pendiente pasada su fecha límite está vencida")
    void vencida() {
        assertThat(solicitud.estaVencida(REGISTRO.plusHours(47))).isFalse();
        assertThat(solicitud.estaVencida(REGISTRO.plusHours(49))).isTrue();
    }

    @Test
    @DisplayName("Una solicitud resuelta o cerrada nunca cuenta como vencida")
    void resueltaNoVence() {
        solicitud.setEstado(EstadoSolicitud.RESUELTA);
        assertThat(solicitud.estaVencida(REGISTRO.plusDays(30))).isFalse();
        solicitud.setEstado(EstadoSolicitud.CERRADA);
        assertThat(solicitud.estaVencida(REGISTRO.plusDays(30))).isFalse();
    }

    @Test
    @DisplayName("Está por vencer cuando le queda menos del porcentaje indicado del plazo")
    void porVencer() {
        // Plazo de 48 h: el 20 % son 9,6 h
        assertThat(solicitud.estaPorVencer(REGISTRO.plusHours(30), 20)).isFalse();
        assertThat(solicitud.estaPorVencer(REGISTRO.plusHours(40), 20)).isTrue();
        assertThat(solicitud.estaPorVencer(REGISTRO.plusHours(50), 20)).as("ya vencida").isFalse();
    }
}

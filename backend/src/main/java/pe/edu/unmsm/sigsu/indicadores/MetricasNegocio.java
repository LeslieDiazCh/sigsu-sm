package pe.edu.unmsm.sigsu.indicadores;

import java.time.Clock;
import java.time.LocalDateTime;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import pe.edu.unmsm.sigsu.solicitudes.datos.SolicitudRepository;
import pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.SolicitudEvento;

/**
 * Métricas de negocio para Prometheus (observabilidad): cuántas solicitudes están pendientes y vencidas ahora,
 * y cuántos eventos del flujo ocurren por tipo. Sobre ellas se definen las alertas (infra/observabilidad/alertas.yml).
 */
@Component
public class MetricasNegocio {

    private final MeterRegistry registro;

    public MetricasNegocio(MeterRegistry registro, SolicitudRepository solicitudes, Clock reloj) {
        this.registro = registro;
        Gauge.builder("sigsu.solicitudes.pendientes", () -> solicitudes.countByEstadoIn(EstadoSolicitud.PENDIENTES))
                .description("Solicitudes sin resolver")
                .register(registro);
        Gauge.builder("sigsu.solicitudes.vencidas",
                () -> solicitudes.countByEstadoInAndFechaLimiteBefore(EstadoSolicitud.PENDIENTES, LocalDateTime.now(reloj)))
                .description("Solicitudes pendientes que superaron su fecha límite")
                .register(registro);
    }

    @EventListener
    public void alOcurrir(SolicitudEvento evento) {
        registro.counter("sigsu.solicitudes.eventos", "tipo", evento.tipo().name()).increment();
    }
}

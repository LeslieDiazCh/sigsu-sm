package pe.edu.unmsm.sigsu.solicitudes.aplicacion;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDateTime;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.unmsm.sigsu.catalogos.aplicacion.ConfiguracionService;
import pe.edu.unmsm.sigsu.solicitudes.datos.HistorialEstadoRepository;
import pe.edu.unmsm.sigsu.solicitudes.datos.SolicitudRepository;
import pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.HistorialEstado;
import pe.edu.unmsm.sigsu.solicitudes.dominio.MotivoCierre;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Solicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.SolicitudEvento;

/** Funciones automáticas: cierre de resueltas sin respuesta (D5) y avisos de vencimiento. */
@Component
public class TareasProgramadas {

    private static final Logger log = LoggerFactory.getLogger(TareasProgramadas.class);

    private final SolicitudRepository solicitudes;
    private final HistorialEstadoRepository historial;
    private final ConfiguracionService config;
    private final ApplicationEventPublisher eventos;
    private final Clock reloj;

    public TareasProgramadas(SolicitudRepository solicitudes, HistorialEstadoRepository historial,
            ConfiguracionService config, ApplicationEventPublisher eventos, Clock reloj) {
        this.solicitudes = solicitudes;
        this.historial = historial;
        this.config = config;
        this.eventos = eventos;
        this.reloj = reloj;
    }

    /** Resuelta + N días hábiles (lunes a viernes) sin respuesta del solicitante → Cerrada. */
    @Scheduled(initialDelayString = "PT1M", fixedDelayString = "PT10M")
    @Transactional
    public void cerrarResueltasSinRespuesta() {
        LocalDateTime ahora = LocalDateTime.now(reloj);
        int dias = config.entero(ConfiguracionService.DIAS_CIERRE_AUTOMATICO, 3);
        LocalDateTime limite = restarDiasHabiles(ahora, dias);
        for (Solicitud s : solicitudes.findByEstadoAndFechaResolucionBefore(EstadoSolicitud.RESUELTA, limite)) {
            s.setEstado(EstadoSolicitud.CERRADA);
            s.setMotivoCierre(MotivoCierre.AUTOMATICA);
            s.setDetalleCierre("Cerrada automáticamente: pasaron " + dias + " días hábiles sin respuesta del solicitante.");
            s.setFechaCierre(ahora);
            s.tocar(ahora);
            historial.save(new HistorialEstado(s, "CIERRE_AUTOMATICO", EstadoSolicitud.RESUELTA, EstadoSolicitud.CERRADA,
                    null, s.getDetalleCierre(), ahora));
            eventos.publishEvent(new SolicitudEvento(s.getId(), SolicitudEvento.Tipo.CERRADA, null, s.getDetalleCierre()));
            log.info("Cierre automático de {}", s.getCodigo());
        }
    }

    /** Avisa una sola vez cuando una solicitud está por vencer y cuando vence. */
    @Scheduled(initialDelayString = "PT30S", fixedDelayString = "PT5M")
    @Transactional
    public void avisarVencimientos() {
        LocalDateTime ahora = LocalDateTime.now(reloj);
        int porcentaje = config.entero(ConfiguracionService.PORCENTAJE_POR_VENCER, 20);
        for (Solicitud s : solicitudes.findByEstadoIn(EstadoSolicitud.PENDIENTES)) {
            if (!s.isAvisoVencida() && s.estaVencida(ahora)) {
                s.setAvisoVencida(true);
                s.setAvisoPorVencer(true);
                eventos.publishEvent(new SolicitudEvento(s.getId(), SolicitudEvento.Tipo.VENCIDA, null, null));
            } else if (!s.isAvisoPorVencer() && s.estaPorVencer(ahora, porcentaje)) {
                s.setAvisoPorVencer(true);
                eventos.publishEvent(new SolicitudEvento(s.getId(), SolicitudEvento.Tipo.POR_VENCER, null, null));
            }
        }
    }

    static LocalDateTime restarDiasHabiles(LocalDateTime desde, int dias) {
        LocalDateTime f = desde;
        int restantes = dias;
        while (restantes > 0) {
            f = f.minusDays(1);
            if (f.getDayOfWeek() != DayOfWeek.SATURDAY && f.getDayOfWeek() != DayOfWeek.SUNDAY) {
                restantes--;
            }
        }
        return f;
    }
}

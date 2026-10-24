package pe.edu.unmsm.sigsu.solicitudes.dominio;

import java.util.EnumSet;
import java.util.Set;

/** Los 6 estados del enunciado, en orden. */
public enum EstadoSolicitud {
    REGISTRADA,
    EN_EVALUACION,
    ASIGNADA,
    EN_ATENCION,
    RESUELTA,
    CERRADA;

    /** Pendientes = aún no atendidas (indicador 2 y base de "vencidas"). */
    public static final Set<EstadoSolicitud> PENDIENTES = EnumSet.of(REGISTRADA, EN_EVALUACION, ASIGNADA, EN_ATENCION);

    public boolean esPendiente() {
        return PENDIENTES.contains(this);
    }
}

package pe.edu.unmsm.sigsu.solicitudes.dominio;

/**
 * Evento de dominio publicado después de confirmar la transacción.
 * Notificaciones (y, en el futuro, el asistente u otros canales) reaccionan a él
 * sin que el módulo de solicitudes los conozca.
 */
public record SolicitudEvento(Long solicitudId, Tipo tipo, Long actorId, String detalle) {

    public enum Tipo {
        REGISTRADA,
        EN_EVALUACION,
        ASIGNADA,
        DEVUELTA,
        EN_ATENCION,
        RESUELTA,
        RECHAZADA,
        CERRADA,
        REASIGNADA,
        PRIORIDAD_CAMBIADA,
        COMENTARIO,
        POR_VENCER,
        VENCIDA
    }
}

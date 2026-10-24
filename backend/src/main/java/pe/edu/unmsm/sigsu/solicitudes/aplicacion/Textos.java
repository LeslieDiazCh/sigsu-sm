package pe.edu.unmsm.sigsu.solicitudes.aplicacion;

import pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud;

/** Textos en el lenguaje del usuario para mensajes y notificaciones. */
public final class Textos {

    private Textos() {
    }

    public static String estado(EstadoSolicitud e) {
        return switch (e) {
            case REGISTRADA -> "Registrada";
            case EN_EVALUACION -> "En evaluación";
            case ASIGNADA -> "Asignada";
            case EN_ATENCION -> "En atención";
            case RESUELTA -> "Resuelta";
            case CERRADA -> "Cerrada";
        };
    }
}

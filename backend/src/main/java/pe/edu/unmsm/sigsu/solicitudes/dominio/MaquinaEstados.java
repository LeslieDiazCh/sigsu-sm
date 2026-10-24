package pe.edu.unmsm.sigsu.solicitudes.dominio;

import static pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud.ASIGNADA;
import static pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud.CERRADA;
import static pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud.EN_ATENCION;
import static pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud.EN_EVALUACION;
import static pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud.REGISTRADA;
import static pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud.RESUELTA;

import java.util.EnumMap;
import java.util.Map;

import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;

/**
 * Única fuente de verdad del flujo de estados (sección 6.1 de la arquitectura).
 * Cada acción tiene un estado de origen, un estado destino y el único rol que puede ejecutarla.
 * Cualquier otra combinación se rechaza con 409, aunque alguien llame directo a la API.
 */
public final class MaquinaEstados {

    public record Regla(EstadoSolicitud desde, EstadoSolicitud hacia, Rol rol) {
    }

    private static final Map<AccionSolicitud, Regla> REGLAS = new EnumMap<>(AccionSolicitud.class);

    static {
        REGLAS.put(AccionSolicitud.EVALUAR, new Regla(REGISTRADA, EN_EVALUACION, Rol.SUPERVISOR));
        REGLAS.put(AccionSolicitud.ASIGNAR, new Regla(EN_EVALUACION, ASIGNADA, Rol.SUPERVISOR));
        REGLAS.put(AccionSolicitud.CERRAR, new Regla(EN_EVALUACION, CERRADA, Rol.SUPERVISOR));
        REGLAS.put(AccionSolicitud.INICIAR, new Regla(ASIGNADA, EN_ATENCION, Rol.TECNICO));
        REGLAS.put(AccionSolicitud.DEVOLVER, new Regla(ASIGNADA, EN_EVALUACION, Rol.TECNICO));
        REGLAS.put(AccionSolicitud.RESOLVER, new Regla(EN_ATENCION, RESUELTA, Rol.TECNICO));
        REGLAS.put(AccionSolicitud.CONFIRMAR, new Regla(RESUELTA, CERRADA, Rol.SOLICITANTE));
        REGLAS.put(AccionSolicitud.RECHAZAR, new Regla(RESUELTA, EN_ATENCION, Rol.SOLICITANTE));
    }

    private MaquinaEstados() {
    }

    public static Regla regla(AccionSolicitud accion) {
        return REGLAS.get(accion);
    }

    /** Acciones que el rol puede ejecutar desde el estado actual (sin considerar la propiedad). */
    public static java.util.List<AccionSolicitud> disponibles(EstadoSolicitud estado, Rol rol) {
        return REGLAS.entrySet().stream()
                .filter(e -> e.getValue().desde() == estado && e.getValue().rol() == rol)
                .map(Map.Entry::getKey)
                .toList();
    }
}

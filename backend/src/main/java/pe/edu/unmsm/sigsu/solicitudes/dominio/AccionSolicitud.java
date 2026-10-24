package pe.edu.unmsm.sigsu.solicitudes.dominio;

/** Acciones que mueven una solicitud entre estados (ver MaquinaEstados). */
public enum AccionSolicitud {
    EVALUAR,
    ASIGNAR,
    CERRAR,
    INICIAR,
    DEVOLVER,
    RESOLVER,
    CONFIRMAR,
    RECHAZAR
}

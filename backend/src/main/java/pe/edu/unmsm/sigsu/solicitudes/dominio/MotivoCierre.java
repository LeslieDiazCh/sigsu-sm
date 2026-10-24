package pe.edu.unmsm.sigsu.solicitudes.dominio;

public enum MotivoCierre {
    /** El solicitante confirmó la solución. */
    CONFIRMADA,
    /** Pasaron los días hábiles configurados sin respuesta del solicitante. */
    AUTOMATICA,
    /** El supervisor la vinculó a otra solicitud con el mismo problema. */
    DUPLICADA,
    /** El supervisor la descartó con un motivo. */
    IMPROCEDENTE;

    public boolean conSolucion() {
        return this == CONFIRMADA || this == AUTOMATICA;
    }
}

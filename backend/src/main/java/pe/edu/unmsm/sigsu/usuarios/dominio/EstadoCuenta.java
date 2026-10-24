package pe.edu.unmsm.sigsu.usuarios.dominio;

public enum EstadoCuenta {
    /** Creó su cuenta pero aún no abrió el enlace de verificación del correo. */
    PENDIENTE_VERIFICACION,
    ACTIVO,
    INACTIVO
}

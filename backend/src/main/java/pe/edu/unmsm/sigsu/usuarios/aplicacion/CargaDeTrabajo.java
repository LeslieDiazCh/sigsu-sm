package pe.edu.unmsm.sigsu.usuarios.aplicacion;

/**
 * Puerto que el módulo de usuarios necesita para aplicar sus reglas; lo implementa el módulo de solicitudes.
 * Así usuarios no depende de solicitudes (inversión de dependencias).
 */
public interface CargaDeTrabajo {

    /** Solicitudes abiertas (Asignada o En atención) que tiene el técnico. */
    long abiertasDelTecnico(Long usuarioId);
}

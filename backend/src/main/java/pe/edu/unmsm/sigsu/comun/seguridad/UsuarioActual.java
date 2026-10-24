package pe.edu.unmsm.sigsu.comun.seguridad;

import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;

/** Quién hace la petición, tomado del JWT validado. */
public record UsuarioActual(Long id, Rol rol, String nombre) {

    public boolean es(Rol r) {
        return rol == r;
    }
}

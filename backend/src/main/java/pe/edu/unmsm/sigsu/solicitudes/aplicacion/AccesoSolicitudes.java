package pe.edu.unmsm.sigsu.solicitudes.aplicacion;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import pe.edu.unmsm.sigsu.comun.error.ApiException;
import pe.edu.unmsm.sigsu.comun.seguridad.UsuarioActual;
import pe.edu.unmsm.sigsu.solicitudes.datos.HistorialEstadoRepository;
import pe.edu.unmsm.sigsu.solicitudes.datos.SeguidorRepository;
import pe.edu.unmsm.sigsu.solicitudes.datos.SolicitudRepository;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Solicitud;
import pe.edu.unmsm.sigsu.usuarios.datos.UsuarioRepository;
import pe.edu.unmsm.sigsu.usuarios.dominio.EstadoCuenta;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/**
 * Autorización por propiedad (segundo nivel, además del rol):
 * - Solicitante: las suyas y las que sigue.
 * - Técnico: las que tiene asignadas o en las que participó.
 * - Supervisor: las de sus áreas.
 * - Administrador: todas, solo lectura.
 * Una solicitud ajena responde 404, para no confirmar que existe.
 */
@Component
public class AccesoSolicitudes {

    private final SolicitudRepository solicitudes;
    private final UsuarioRepository usuarios;
    private final SeguidorRepository seguidores;
    private final HistorialEstadoRepository historial;

    public AccesoSolicitudes(SolicitudRepository solicitudes, UsuarioRepository usuarios,
            SeguidorRepository seguidores, HistorialEstadoRepository historial) {
        this.solicitudes = solicitudes;
        this.usuarios = usuarios;
        this.seguidores = seguidores;
        this.historial = historial;
    }

    public Usuario usuario(UsuarioActual actual) {
        return usuarios.findWithAreasById(actual.id())
                .filter(u -> u.getEstado() == EstadoCuenta.ACTIVO)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "NO_AUTENTICADO",
                        "Tu sesión ya no es válida. Ingresa de nuevo."));
    }

    public Solicitud visible(String codigo, Usuario u) {
        return solicitudes.findByCodigo(codigo == null ? "" : codigo.trim().toUpperCase())
                .filter(s -> puedeVer(s, u))
                .orElseThrow(() -> ApiException.noEncontrado(
                        "No encontramos la solicitud " + codigo + ". Verifica el código e inténtalo de nuevo."));
    }

    /**
     * Para seguir una solicitud ajena desde el aviso de duplicado: el solicitante puede verla
     * si aún está abierta (el aviso ya le mostró su código y estado).
     */
    public Solicitud visibleOAbierta(String codigo, Usuario u) {
        return solicitudes.findByCodigo(codigo == null ? "" : codigo.trim().toUpperCase())
                .filter(s -> puedeVer(s, u) || s.getEstado() != pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud.CERRADA)
                .orElseThrow(() -> ApiException.noEncontrado("No encontramos una solicitud abierta con el código " + codigo + "."));
    }

    public boolean puedeVer(Solicitud s, Usuario u) {
        return switch (u.getRol()) {
            case SOLICITANTE -> esSolicitante(s, u) || sigue(s, u);
            case TECNICO -> esTecnicoAsignado(s, u) || historial.existsBySolicitudIdAndUsuarioId(s.getId(), u.getId());
            case SUPERVISOR -> esSupervisorDelArea(s, u);
            case ADMINISTRADOR -> true;
        };
    }

    public boolean esSolicitante(Solicitud s, Usuario u) {
        return s.getSolicitante().getId().equals(u.getId());
    }

    public boolean esTecnicoAsignado(Solicitud s, Usuario u) {
        return s.getTecnico() != null && s.getTecnico().getId().equals(u.getId());
    }

    public boolean esSupervisorDelArea(Solicitud s, Usuario u) {
        return u.getRol() == pe.edu.unmsm.sigsu.usuarios.dominio.Rol.SUPERVISOR
                && u.perteneceAArea(s.getCategoria().getArea().getId());
    }

    public boolean sigue(Solicitud s, Usuario u) {
        return seguidores.existsBySolicitudIdAndUsuarioId(s.getId(), u.getId());
    }
}

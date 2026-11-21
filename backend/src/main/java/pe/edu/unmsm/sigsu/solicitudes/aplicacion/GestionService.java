package pe.edu.unmsm.sigsu.solicitudes.aplicacion;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.unmsm.sigsu.catalogos.datos.PrioridadRepository;
import pe.edu.unmsm.sigsu.catalogos.dominio.Prioridad;
import pe.edu.unmsm.sigsu.comun.error.ApiException;
import pe.edu.unmsm.sigsu.comun.seguridad.UsuarioActual;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.CambioPrioridadRequest;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.ReasignarRequest;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.TecnicoCargaDto;
import pe.edu.unmsm.sigsu.solicitudes.datos.HistorialEstadoRepository;
import pe.edu.unmsm.sigsu.solicitudes.datos.SolicitudRepository;
import pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.HistorialEstado;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Solicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.SolicitudEvento;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.AvatarDto;
import pe.edu.unmsm.sigsu.usuarios.datos.UsuarioRepository;
import pe.edu.unmsm.sigsu.usuarios.dominio.EstadoCuenta;
import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/** Funciones del supervisor que no cambian el estado: técnicos con carga (D4), reasignar y repriorizar. */
@Service
public class GestionService {

    private static final List<EstadoSolicitud> EN_CURSO = List.of(EstadoSolicitud.ASIGNADA, EstadoSolicitud.EN_ATENCION);

    private final SolicitudRepository solicitudes;
    private final UsuarioRepository usuarios;
    private final PrioridadRepository prioridades;
    private final HistorialEstadoRepository historial;
    private final AccesoSolicitudes acceso;
    private final ApplicationEventPublisher eventos;
    private final Clock reloj;

    public GestionService(SolicitudRepository solicitudes, UsuarioRepository usuarios, PrioridadRepository prioridades,
            HistorialEstadoRepository historial, AccesoSolicitudes acceso, ApplicationEventPublisher eventos, Clock reloj) {
        this.solicitudes = solicitudes;
        this.usuarios = usuarios;
        this.prioridades = prioridades;
        this.historial = historial;
        this.acceso = acceso;
        this.eventos = eventos;
        this.reloj = reloj;
    }

    /** Técnicos del área con su carga; el de menor carga va marcado como sugerido. */
    @Transactional(readOnly = true)
    public List<TecnicoCargaDto> tecnicosConCarga(Long areaId, UsuarioActual actual) {
        Usuario u = acceso.usuario(actual);
        if (u.getRol() != Rol.ADMINISTRADOR && !(u.getRol() == Rol.SUPERVISOR && u.perteneceAArea(areaId))) {
            throw ApiException.prohibido("Solo puedes ver los técnicos de las áreas que supervisas.");
        }
        List<Usuario> tecnicos = usuarios.findByRolAndArea(Rol.TECNICO, areaId, EstadoCuenta.ACTIVO);
        if (tecnicos.isEmpty()) {
            return List.of();
        }
        Map<Long, long[]> carga = carga(tecnicos);
        Usuario sugerido = menosCargado(tecnicos, carga).orElse(null);
        return tecnicos.stream().map(t -> {
            long[] c = carga.getOrDefault(t.getId(), new long[2]);
            return new TecnicoCargaDto(t.getId(), t.getNombreCompleto(),
                    new AvatarDto(t.getAvatarEstilo(), t.getAvatarSemilla()), c[0], c[1], t == sugerido);
        }).toList();
    }

    /**
     * HU-41: técnico activo del área con menos solicitudes en curso (en empate, el de menos vencidas).
     * Es la misma regla del "Sugerido" que ve el supervisor; la usa la asignación automática de urgencias.
     */
    @Transactional(readOnly = true)
    public Optional<Usuario> tecnicoSugerido(Long areaId) {
        List<Usuario> tecnicos = usuarios.findByRolAndArea(Rol.TECNICO, areaId, EstadoCuenta.ACTIVO);
        return tecnicos.isEmpty() ? Optional.empty() : menosCargado(tecnicos, carga(tecnicos));
    }

    /** id del técnico → [solicitudes en curso, vencidas]. */
    private Map<Long, long[]> carga(List<Usuario> tecnicos) {
        Map<Long, long[]> carga = new HashMap<>();
        for (Object[] fila : solicitudes.cargaPorTecnico(tecnicos.stream().map(Usuario::getId).toList(), EN_CURSO,
                LocalDateTime.now(reloj))) {
            carga.put((Long) fila[0], new long[] { ((Number) fila[1]).longValue(),
                    fila[2] == null ? 0 : ((Number) fila[2]).longValue() });
        }
        return carga;
    }

    private static Optional<Usuario> menosCargado(List<Usuario> tecnicos, Map<Long, long[]> carga) {
        return tecnicos.stream()
                .min(Comparator.<Usuario>comparingLong(t -> carga.getOrDefault(t.getId(), new long[2])[0])
                        .thenComparingLong(t -> carga.getOrDefault(t.getId(), new long[2])[1])
                        .thenComparingLong(Usuario::getId));
    }

    @Transactional
    public void cambiarPrioridad(String codigo, CambioPrioridadRequest req, UsuarioActual actual) {
        Usuario u = acceso.usuario(actual);
        Solicitud s = supervisable(codigo, u);
        Prioridad p = prioridades.findById(req.prioridadId()).filter(Prioridad::isActivo)
                .orElseThrow(() -> ApiException.validacion("prioridadId", "Elige una prioridad disponible."));
        if (p.getId().equals(s.getPrioridad().getId())) {
            throw ApiException.validacion("prioridadId", "La solicitud ya tiene esa prioridad.");
        }
        String anterior = s.getPrioridad().getNombre();
        s.aplicarPrioridad(p);
        registrar(s, u, "CAMBIAR_PRIORIDAD", "Prioridad: " + anterior + " → " + p.getNombre() + " · " + req.motivo().trim(),
                SolicitudEvento.Tipo.PRIORIDAD_CAMBIADA);
    }

    @Transactional
    public void reasignar(String codigo, ReasignarRequest req, UsuarioActual actual) {
        Usuario u = acceso.usuario(actual);
        Solicitud s = supervisable(codigo, u);
        if (!EN_CURSO.contains(s.getEstado())) {
            throw ApiException.conflicto("Solo se puede reasignar una solicitud Asignada o En atención.");
        }
        Usuario nuevo = tecnicoDelArea(req.tecnicoId(), s.getCategoria().getArea().getId());
        if (s.getTecnico() != null && s.getTecnico().getId().equals(nuevo.getId())) {
            throw ApiException.validacion("tecnicoId", "Ese técnico ya está a cargo de la solicitud.");
        }
        String anterior = s.getTecnico() == null ? "sin técnico" : s.getTecnico().getNombreCompleto();
        Long anteriorId = s.getTecnico() == null ? null : s.getTecnico().getId();
        s.setTecnico(nuevo);
        registrar(s, u, "REASIGNAR", "Técnico: " + anterior + " → " + nuevo.getNombreCompleto() + " · " + req.motivo().trim(),
                SolicitudEvento.Tipo.REASIGNADA, anteriorId == null ? null : String.valueOf(anteriorId));
    }

    /** Técnico activo que pertenece al área de la categoría. */
    Usuario tecnicoDelArea(Long tecnicoId, Long areaId) {
        return usuarios.findWithAreasById(tecnicoId)
                .filter(t -> t.getRol() == Rol.TECNICO && t.getEstado() == EstadoCuenta.ACTIVO && t.perteneceAArea(areaId))
                .orElseThrow(() -> ApiException.validacion("tecnicoId",
                        "Elige un técnico activo del área responsable de esta categoría."));
    }

    private Solicitud supervisable(String codigo, Usuario u) {
        Solicitud s = acceso.visible(codigo, u);
        if (!acceso.esSupervisorDelArea(s, u)) {
            throw ApiException.prohibido("Solo el supervisor del área puede gestionar esta solicitud.");
        }
        if (!s.getEstado().esPendiente()) {
            throw ApiException.conflicto("La solicitud ya fue resuelta o cerrada; no se puede modificar.");
        }
        return s;
    }

    private void registrar(Solicitud s, Usuario u, String accion, String motivo, SolicitudEvento.Tipo tipo) {
        registrar(s, u, accion, motivo, tipo, motivo);
    }

    private void registrar(Solicitud s, Usuario u, String accion, String motivo, SolicitudEvento.Tipo tipo, String detalleEvento) {
        LocalDateTime ahora = LocalDateTime.now(reloj);
        s.tocar(ahora);
        historial.save(new HistorialEstado(s, accion, s.getEstado(), s.getEstado(), u, motivo, ahora));
        eventos.publishEvent(new SolicitudEvento(s.getId(), tipo, u.getId(), detalleEvento));
    }
}

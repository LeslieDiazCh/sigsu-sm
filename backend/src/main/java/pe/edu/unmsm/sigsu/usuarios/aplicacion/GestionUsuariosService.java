package pe.edu.unmsm.sigsu.usuarios.aplicacion;

import java.security.SecureRandom;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.criteria.Predicate;
import pe.edu.unmsm.sigsu.auditoria.aplicacion.AuditoriaService;
import pe.edu.unmsm.sigsu.catalogos.datos.AreaRepository;
import pe.edu.unmsm.sigsu.catalogos.dominio.Area;
import pe.edu.unmsm.sigsu.comun.config.AppProperties;
import pe.edu.unmsm.sigsu.comun.error.ApiException;
import pe.edu.unmsm.sigsu.comun.web.Pagina;
import pe.edu.unmsm.sigsu.usuarios.api.AdminUsuarioDtos.ContrasenaTemporalDto;
import pe.edu.unmsm.sigsu.usuarios.api.AdminUsuarioDtos.GuardarUsuarioRequest;
import pe.edu.unmsm.sigsu.usuarios.api.AdminUsuarioDtos.RolDto;
import pe.edu.unmsm.sigsu.usuarios.api.AdminUsuarioDtos.UsuarioAdminDto;
import pe.edu.unmsm.sigsu.usuarios.datos.UsuarioRepository;
import pe.edu.unmsm.sigsu.usuarios.dominio.EstadoCuenta;
import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/**
 * A-01, A-02 y A-10. Reglas:
 * - Técnico: exactamente un área. Supervisor: una o más. Solicitante y administrador: ninguna.
 * - No se desactiva ni se cambia el rol de un técnico con solicitudes abiertas (el supervisor reasigna antes).
 * - Nunca queda el sistema sin un administrador activo; nadie se desactiva ni se cambia el rol a sí mismo.
 */
@Service
@Transactional
public class GestionUsuariosService {

    private static final String CARACTERES = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UsuarioRepository usuarios;
    private final AreaRepository areas;
    private final CargaDeTrabajo carga;
    private final PasswordEncoder encoder;
    private final AuditoriaService auditoria;
    private final AppProperties props;
    private final Clock reloj;

    public GestionUsuariosService(UsuarioRepository usuarios, AreaRepository areas, CargaDeTrabajo carga,
            PasswordEncoder encoder, AuditoriaService auditoria, AppProperties props, Clock reloj) {
        this.usuarios = usuarios;
        this.areas = areas;
        this.carga = carga;
        this.encoder = encoder;
        this.auditoria = auditoria;
        this.props = props;
        this.reloj = reloj;
    }

    @Transactional(readOnly = true)
    public Pagina<UsuarioAdminDto> listar(Rol rol, EstadoCuenta estado, Long areaId, String q, Pageable pageable) {
        Specification<Usuario> spec = (root, query, cb) -> {
            List<Predicate> p = new ArrayList<>();
            if (rol != null) {
                p.add(cb.equal(root.get("rol"), rol));
            }
            if (estado != null) {
                p.add(cb.equal(root.get("estado"), estado));
            }
            if (areaId != null) {
                p.add(cb.equal(root.join("areas").get("id"), areaId));
                query.distinct(true);
            }
            if (q != null && !q.isBlank()) {
                String patron = "%" + q.trim().toLowerCase(Locale.ROOT) + "%";
                p.add(cb.or(cb.like(cb.lower(root.get("nombres")), patron), cb.like(cb.lower(root.get("apellidos")), patron),
                        cb.like(cb.lower(root.get("correo")), patron)));
            }
            return cb.and(p.toArray(Predicate[]::new));
        };
        return Pagina.de(usuarios.findAll(spec, pageable), UsuarioAdminDto::de);
    }

    @Transactional(readOnly = true)
    public UsuarioAdminDto obtener(Long id) {
        return UsuarioAdminDto.de(cargar(id));
    }

    /** Crea la cuenta activa con una contraseña temporal que se muestra una sola vez. */
    public ContrasenaTemporalDto crear(GuardarUsuarioRequest req, Long adminId) {
        String correo = normalizarCorreo(req.correo());
        if (usuarios.existsByCorreoIgnoreCase(correo)) {
            throw new ApiException(HttpStatus.CONFLICT, "CORREO_REGISTRADO", "Ya existe una cuenta con ese correo.",
                    java.util.Map.of("correo", "Ya existe una cuenta con ese correo."));
        }
        Usuario u = new Usuario();
        u.setCorreo(correo);
        u.setAvatarEstilo(Avatares.ESTILO_POR_DEFECTO);
        u.setAvatarSemilla(Avatares.semillaAleatoria());
        u.setEstado(EstadoCuenta.ACTIVO);
        u.setCreadoEn(LocalDateTime.now(reloj));
        aplicarDatos(u, req);
        String temporal = contrasenaTemporal();
        u.setContrasenaHash(encoder.encode(temporal));
        u.setContrasenaTemporal(true);
        usuarios.save(u);
        auditoria.registrar(adminId, "USUARIO_CREADO", "usuario", String.valueOf(u.getId()),
                u.getCorreo() + " · rol " + u.getRol());
        return new ContrasenaTemporalDto(temporal, UsuarioAdminDto.de(u));
    }

    public UsuarioAdminDto actualizar(Long id, GuardarUsuarioRequest req, Long adminId) {
        Usuario u = cargar(id);
        String correo = normalizarCorreo(req.correo());
        if (!correo.equalsIgnoreCase(u.getCorreo()) && usuarios.existsByCorreoIgnoreCase(correo)) {
            throw ApiException.validacion("correo", "Ya existe una cuenta con ese correo.");
        }
        if (req.rol() != u.getRol()) {
            if (u.getId().equals(adminId)) {
                throw ApiException.validacion("rol", "No puedes cambiar tu propio rol.");
            }
            verificarPuedeDejarRol(u);
        }
        String antes = resumen(u);
        u.setCorreo(correo);
        aplicarDatos(u, req);
        auditoria.registrar(adminId, "USUARIO_EDITADO", "usuario", String.valueOf(id), antes + " → " + resumen(u));
        return UsuarioAdminDto.de(u);
    }

    public UsuarioAdminDto cambiarEstado(Long id, boolean activo, Long adminId) {
        Usuario u = cargar(id);
        if (!activo) {
            if (u.getId().equals(adminId)) {
                throw ApiException.conflicto("No puedes desactivar tu propia cuenta.");
            }
            verificarPuedeDejarRol(u);
        }
        EstadoCuenta nuevo = activo ? EstadoCuenta.ACTIVO : EstadoCuenta.INACTIVO;
        if (u.getEstado() != nuevo) {
            u.setEstado(nuevo);
            auditoria.registrar(adminId, activo ? "USUARIO_ACTIVADO" : "USUARIO_DESACTIVADO", "usuario",
                    String.valueOf(id), u.getCorreo());
        }
        return UsuarioAdminDto.de(u);
    }

    public ContrasenaTemporalDto restablecer(Long id, Long adminId) {
        Usuario u = cargar(id);
        String temporal = contrasenaTemporal();
        u.setContrasenaHash(encoder.encode(temporal));
        u.setContrasenaTemporal(true);
        u.setIntentosFallidos(0);
        u.setBloqueadoHasta(null);
        if (u.getEstado() == EstadoCuenta.PENDIENTE_VERIFICACION) {
            u.setEstado(EstadoCuenta.ACTIVO);
        }
        auditoria.registrar(adminId, "CONTRASENA_TEMPORAL", "usuario", String.valueOf(id), u.getCorreo());
        return new ContrasenaTemporalDto(temporal, UsuarioAdminDto.de(u));
    }

    @Transactional(readOnly = true)
    public List<RolDto> roles() {
        return List.of(
                rol(Rol.SOLICITANTE, "Solicitante",
                        "Estudiantes, docentes y personal administrativo que registran consultas y solicitudes.",
                        List.of("Registrar solicitudes y consultas", "Ver sus solicitudes y las que sigue",
                                "Comentar y adjuntar evidencias", "Confirmar o rechazar la solución y calificarla")),
                rol(Rol.TECNICO, "Técnico", "Atiende las solicitudes que le asignan en su área.",
                        List.of("Ver solo las solicitudes asignadas", "Iniciar la atención", "Devolver al supervisor con motivo",
                                "Registrar la solución", "Comentarios internos")),
                rol(Rol.SUPERVISOR, "Supervisor", "Evalúa, prioriza, asigna y supervisa las solicitudes de sus áreas.",
                        List.of("Evaluar y asignar técnicos", "Cambiar prioridad y reasignar con motivo",
                                "Cerrar duplicadas o improcedentes", "Dashboard e indicadores de sus áreas", "Ver la carga del equipo")),
                rol(Rol.ADMINISTRADOR, "Administrador", "Gestiona usuarios, catálogos y configuración. No cambia estados de solicitudes.",
                        List.of("Gestionar usuarios y roles", "Gestionar categorías, prioridades, estados, áreas y ubicaciones",
                                "Configuración general", "Auditoría", "Ver todas las solicitudes y el dashboard general (solo lectura)")));
    }

    private RolDto rol(Rol r, String nombre, String descripcion, List<String> permisos) {
        return new RolDto(r.name(), nombre, descripcion, usuarios.countByRol(r), usuarios.countByRolAndEstado(r, EstadoCuenta.ACTIVO), permisos);
    }

    private void aplicarDatos(Usuario u, GuardarUsuarioRequest req) {
        Set<Long> ids = req.areaIds() == null ? Set.of() : req.areaIds();
        switch (req.rol()) {
            case TECNICO -> {
                if (ids.size() != 1) {
                    throw ApiException.validacion("areaIds", "Un técnico pertenece a exactamente un área.");
                }
            }
            case SUPERVISOR -> {
                if (ids.isEmpty()) {
                    throw ApiException.validacion("areaIds", "Elige al menos un área para el supervisor.");
                }
            }
            case SOLICITANTE -> {
                if (req.tipoSolicitante() == null) {
                    throw ApiException.validacion("tipoSolicitante", "Indica si es estudiante, docente o personal administrativo.");
                }
            }
            case ADMINISTRADOR -> {
                // sin áreas
            }
        }
        Set<Area> nuevas = new HashSet<>();
        if (req.rol() == Rol.TECNICO || req.rol() == Rol.SUPERVISOR) {
            for (Long id : ids) {
                nuevas.add(areas.findById(id).filter(Area::isActivo)
                        .orElseThrow(() -> ApiException.validacion("areaIds", "Elige áreas activas.")));
            }
        }
        u.setNombres(req.nombres().trim());
        u.setApellidos(req.apellidos().trim());
        u.setRol(req.rol());
        u.setTipoSolicitante(req.rol() == Rol.SOLICITANTE ? req.tipoSolicitante() : null);
        u.setDependencia(vacio(req.dependencia()));
        u.setTelefono(vacio(req.telefono()));
        u.getAreas().clear();
        u.getAreas().addAll(nuevas);
    }

    private void verificarPuedeDejarRol(Usuario u) {
        if (u.getRol() == Rol.TECNICO) {
            long abiertas = carga.abiertasDelTecnico(u.getId());
            if (abiertas > 0) {
                throw ApiException.conflicto("Tiene " + abiertas
                        + " solicitud(es) abierta(s). El supervisor debe reasignarlas antes de continuar.");
            }
        }
        if (u.getRol() == Rol.ADMINISTRADOR && u.getEstado() == EstadoCuenta.ACTIVO
                && usuarios.countByRolAndEstado(Rol.ADMINISTRADOR, EstadoCuenta.ACTIVO) <= 1) {
            throw ApiException.conflicto("Es el único administrador activo; el sistema no puede quedarse sin uno.");
        }
    }

    private String normalizarCorreo(String correo) {
        String c = correo.trim().toLowerCase(Locale.ROOT);
        String dominio = c.substring(c.indexOf('@') + 1);
        if (props.dominiosPermitidos().stream().noneMatch(d -> d.trim().equalsIgnoreCase(dominio))) {
            throw ApiException.validacion("correo", "Usa un correo institucional (@" + String.join(", @", props.dominiosPermitidos()) + ").");
        }
        return c;
    }

    private Usuario cargar(Long id) {
        return usuarios.findWithAreasById(id).orElseThrow(() -> ApiException.noEncontrado("No encontramos ese usuario."));
    }

    private static String contrasenaTemporal() {
        StringBuilder sb = new StringBuilder("Sm-");
        for (int i = 0; i < 10; i++) {
            sb.append(CARACTERES.charAt(RANDOM.nextInt(CARACTERES.length())));
        }
        return sb.toString();
    }

    private static String resumen(Usuario u) {
        return u.getRol() + " " + u.getCorreo() + " áreas=" + u.getAreas().stream().map(Area::getNombre).sorted().toList();
    }

    private static String vacio(String v) {
        return v == null || v.isBlank() ? null : v.trim();
    }
}

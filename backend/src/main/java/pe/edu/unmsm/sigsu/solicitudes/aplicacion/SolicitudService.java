package pe.edu.unmsm.sigsu.solicitudes.aplicacion;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.AreaDto;
import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.PrioridadDto;
import pe.edu.unmsm.sigsu.catalogos.datos.CategoriaRepository;
import pe.edu.unmsm.sigsu.catalogos.datos.PrioridadRepository;
import pe.edu.unmsm.sigsu.catalogos.datos.UbicacionRepository;
import pe.edu.unmsm.sigsu.catalogos.dominio.Categoria;
import pe.edu.unmsm.sigsu.catalogos.dominio.NivelUbicacion;
import pe.edu.unmsm.sigsu.catalogos.dominio.Prioridad;
import pe.edu.unmsm.sigsu.catalogos.dominio.Ubicacion;
import pe.edu.unmsm.sigsu.comun.error.ApiException;
import pe.edu.unmsm.sigsu.comun.seguridad.UsuarioActual;
import pe.edu.unmsm.sigsu.comun.web.Pagina;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.ContactoDto;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.DuplicadoDto;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.PermisosDto;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.RegistrarSolicitudRequest;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.ResumenSolicitanteDto;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.SolicitudDetalle;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.SolicitudResumen;
import pe.edu.unmsm.sigsu.solicitudes.datos.ComentarioRepository;
import pe.edu.unmsm.sigsu.solicitudes.datos.EvidenciaRepository;
import pe.edu.unmsm.sigsu.solicitudes.datos.HistorialEstadoRepository;
import pe.edu.unmsm.sigsu.solicitudes.datos.SolicitudRepository;
import pe.edu.unmsm.sigsu.solicitudes.dominio.AccionSolicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.HistorialEstado;
import pe.edu.unmsm.sigsu.solicitudes.dominio.MaquinaEstados;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Solicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.SolicitudEvento;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.UsuarioResumen;
import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/** Registro y consulta de solicitudes (S-01 a S-05 y las listas del personal). */
@Service
@Transactional(readOnly = true)
public class SolicitudService {

    /** Código de la prioridad que activa la asignación automática (HU-41). */
    public static final String URGENTE = "URGENTE";
    public static final String ASIGNAR_AUTOMATICO = "ASIGNAR_AUTOMATICO";

    private final SolicitudRepository solicitudes;
    private final CategoriaRepository categorias;
    private final UbicacionRepository ubicaciones;
    private final PrioridadRepository prioridades;
    private final HistorialEstadoRepository historial;
    private final ComentarioRepository comentarios;
    private final EvidenciaRepository evidencias;
    private final AccesoSolicitudes acceso;
    private final CodigoSolicitud codigos;
    private final SolicitudMapper mapper;
    private final GestionService gestion;
    private final ApplicationEventPublisher eventos;
    private final Clock reloj;

    public SolicitudService(SolicitudRepository solicitudes, CategoriaRepository categorias,
            UbicacionRepository ubicaciones, PrioridadRepository prioridades, HistorialEstadoRepository historial,
            ComentarioRepository comentarios, EvidenciaRepository evidencias, AccesoSolicitudes acceso,
            CodigoSolicitud codigos, SolicitudMapper mapper, GestionService gestion, ApplicationEventPublisher eventos,
            Clock reloj) {
        this.gestion = gestion;
        this.solicitudes = solicitudes;
        this.categorias = categorias;
        this.ubicaciones = ubicaciones;
        this.prioridades = prioridades;
        this.historial = historial;
        this.comentarios = comentarios;
        this.evidencias = evidencias;
        this.acceso = acceso;
        this.codigos = codigos;
        this.mapper = mapper;
        this.eventos = eventos;
        this.reloj = reloj;
    }

    /**
     * HU: "Como estudiante, quiero registrar una solicitud de mantenimiento para informar un problema".
     * Genera un código único, deja el estado "Registrada" y calcula la fecha límite según la prioridad sugerida (D6).
     */
    @Transactional
    public String registrar(RegistrarSolicitudRequest req, UsuarioActual actual) {
        Usuario u = acceso.usuario(actual);
        if (u.getRol() != Rol.SOLICITANTE) {
            throw ApiException.prohibido("Solo los solicitantes registran solicitudes desde el portal.");
        }
        Categoria categoria = categorias.findById(req.categoriaId()).filter(Categoria::isActivo)
                .orElseThrow(() -> ApiException.validacion("categoriaId", "Elige una categoría disponible."));
        Ubicacion ambiente = ubicaciones.findById(req.ubicacionId())
                .filter(x -> x.isActivo() && x.getNivel() == NivelUbicacion.AMBIENTE)
                .orElseThrow(() -> ApiException.validacion("ubicacionId",
                        "Selecciona el ambiente (sede, edificio, piso y ambiente)."));

        Prioridad prioridad = prioridadSugerida(categoria.getPrioridad(), req.impideUso());

        LocalDateTime ahora = LocalDateTime.now(reloj);
        Solicitud s = new Solicitud();
        s.setCodigo(codigos.siguiente(ahora.getYear()));
        s.setSolicitante(u);
        s.setCategoria(categoria);
        s.setUbicacion(ambiente);
        s.setReferencia(vacioANulo(req.referencia()));
        s.setDescripcion(req.descripcion().trim());
        s.setImpideUso(req.impideUso());
        s.setEstado(EstadoSolicitud.REGISTRADA);
        s.setFechaRegistro(ahora);
        s.aplicarPrioridad(prioridad);
        s.tocar(ahora);
        solicitudes.save(s);

        historial.save(new HistorialEstado(s, "REGISTRAR", null, EstadoSolicitud.REGISTRADA, u, null, ahora));

        // HU-41: una urgencia pasa directo al técnico con menos carga. La decide una regla fija, no la IA.
        Usuario tecnico = URGENTE.equals(prioridad.getCodigo())
                ? gestion.tecnicoSugerido(categoria.getArea().getId()).orElse(null)
                : null;
        if (tecnico != null) {
            s.setTecnico(tecnico);
            s.setEstado(EstadoSolicitud.ASIGNADA);
            historial.save(new HistorialEstado(s, ASIGNAR_AUTOMATICO, EstadoSolicitud.REGISTRADA, EstadoSolicitud.ASIGNADA,
                    null, "Asignación automática por urgencia · Técnico: " + tecnico.getNombreCompleto()
                            + " · Prioridad: " + prioridad.getNombre(), ahora));
        }
        eventos.publishEvent(new SolicitudEvento(s.getId(), SolicitudEvento.Tipo.REGISTRADA, u.getId(),
                URGENTE.equals(prioridad.getCodigo()) ? URGENTE : null));
        if (tecnico != null) {
            eventos.publishEvent(new SolicitudEvento(s.getId(), SolicitudEvento.Tipo.ASIGNADA, null, ASIGNAR_AUTOMATICO));
        }
        return s.getCodigo();
    }

    public Pagina<SolicitudResumen> listar(FiltroSolicitudes filtro, Pageable pageable, UsuarioActual actual) {
        Usuario u = acceso.usuario(actual);
        var spec = filtro.comoSpec(u, LocalDateTime.now(reloj));
        return Pagina.de(solicitudes.findAll(spec, pageable), mapper::resumen);
    }

    public SolicitudDetalle detalle(String codigo, UsuarioActual actual) {
        Usuario u = acceso.usuario(actual);
        Solicitud s = acceso.visible(codigo, u);
        LocalDateTime ahora = LocalDateTime.now(reloj);

        boolean esSolicitante = acceso.esSolicitante(s, u);
        boolean esTecnico = acceso.esTecnicoAsignado(s, u);
        boolean esSupervisor = acceso.esSupervisorDelArea(s, u);
        boolean esPersonal = u.getRol() != Rol.SOLICITANTE;
        boolean abierta = s.getEstado() != EstadoSolicitud.CERRADA;

        List<String> acciones = new ArrayList<>();
        for (AccionSolicitud a : MaquinaEstados.disponibles(s.getEstado(), u.getRol())) {
            boolean responsable = switch (u.getRol()) {
                case SOLICITANTE -> esSolicitante;
                case TECNICO -> esTecnico;
                case SUPERVISOR -> esSupervisor;
                case ADMINISTRADOR -> false;
            };
            if (responsable) {
                acciones.add(a.name());
            }
        }
        boolean participa = esSolicitante || esTecnico || esSupervisor;
        PermisosDto permisos = new PermisosDto(acciones, abierta && participa, abierta && (esTecnico || esSupervisor),
                abierta && participa, esSupervisor && s.getEstado().esPendiente(), esSolicitante,
                !esSolicitante && acceso.sigue(s, u));

        var listaComentarios = comentarios.findBySolicitudIdOrderByFechaAscIdAsc(s.getId()).stream()
                .filter(c -> esPersonal || !c.isInterno())
                .map(mapper::comentario).toList();

        ContactoDto contacto = esPersonal
                ? new ContactoDto(s.getSolicitante().getCorreo(), s.getSolicitante().getTelefono(),
                        s.getSolicitante().getTipoSolicitante() == null ? null : s.getSolicitante().getTipoSolicitante().name(),
                        s.getSolicitante().getDependencia())
                : null;

        return new SolicitudDetalle(s.getCodigo(), mapper.categoria(s.getCategoria()), AreaDto.de(s.getCategoria().getArea()),
                s.getUbicacion().ruta(), s.getUbicacion().getId(), s.getReferencia(), s.getDescripcion(), s.isImpideUso(),
                s.getEstado().name(), PrioridadDto.de(s.getPrioridad()), UsuarioResumen.de(s.getSolicitante()), contacto,
                UsuarioResumen.de(s.getTecnico()), s.getIndicaciones(), s.getNotaSolucion(), s.getFechaRegistro(),
                s.getFechaLimite(), s.getFechaResolucion(), s.getFechaCierre(),
                s.getMotivoCierre() == null ? null : s.getMotivoCierre().name(), s.getDetalleCierre(),
                s.getDuplicadaDe() == null ? null : s.getDuplicadaDe().getCodigo(), s.getCalificacion(),
                s.getComentarioCalificacion(), s.getReaperturas(), s.estaVencida(ahora),
                s.estaPorVencer(ahora, mapper.porcentajePorVencer()), s.getVersion(),
                historial.findBySolicitudIdOrderByFechaAscIdAsc(s.getId()).stream().map(mapper::historial).toList(),
                listaComentarios,
                evidencias.findBySolicitudIdOrderByFechaAscIdAsc(s.getId()).stream().map(mapper::evidencia).toList(),
                permisos);
    }

    /** Aviso de posible duplicado al registrar: mismo ambiente y categoría, aún sin cerrar. */
    public List<DuplicadoDto> posiblesDuplicados(Long ubicacionId, Long categoriaId, UsuarioActual actual) {
        Usuario u = acceso.usuario(actual);
        return solicitudes.findTop5ByUbicacionIdAndCategoriaIdAndEstadoNotOrderByFechaRegistroDesc(
                ubicacionId, categoriaId, EstadoSolicitud.CERRADA).stream()
                .map(s -> new DuplicadoDto(s.getCodigo(), s.getEstado().name(), s.getCategoria().getNombre(),
                        s.getFechaRegistro(), acceso.esSolicitante(s, u), acceso.sigue(s, u)))
                .toList();
    }

    /** Contadores de S-01 Inicio. */
    public ResumenSolicitanteDto resumenSolicitante(UsuarioActual actual) {
        Long id = actual.id();
        LocalDateTime inicioMes = LocalDateTime.now(reloj).withDayOfMonth(1).toLocalDate().atStartOfDay();
        return new ResumenSolicitanteDto(
                solicitudes.countBySolicitanteIdAndEstadoIn(id, EstadoSolicitud.PENDIENTES),
                solicitudes.countBySolicitanteIdAndEstadoIn(id, List.of(EstadoSolicitud.RESUELTA)),
                solicitudes.countBySolicitanteIdAndEstadoAndFechaCierreAfter(id, EstadoSolicitud.CERRADA, inicioMes));
    }

    static String vacioANulo(String v) {
        return v == null || v.isBlank() ? null : v.trim();
    }

    /**
     * D6: la prioridad la sugiere el sistema según la categoría. Si el problema impide usar el ambiente, sube un
     * nivel, como mínimo a Alta: una categoría Alta pasa a Urgente (se atiende el mismo día).
     */
    Prioridad prioridadSugerida(Prioridad deCategoria, boolean impideUso) {
        if (!impideUso) {
            return deCategoria;
        }
        String destino = "ALTA".equals(deCategoria.getCodigo()) || "URGENTE".equals(deCategoria.getCodigo()) ? "URGENTE" : "ALTA";
        return prioridades.findByCodigo(destino).filter(Prioridad::isActivo).orElse(deCategoria);
    }
}

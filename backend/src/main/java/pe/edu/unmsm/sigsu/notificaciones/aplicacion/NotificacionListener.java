package pe.edu.unmsm.sigsu.notificaciones.aplicacion;

import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionalEventListener;

import pe.edu.unmsm.sigsu.solicitudes.datos.SeguidorRepository;
import pe.edu.unmsm.sigsu.solicitudes.datos.SolicitudRepository;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Solicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.SolicitudEvento;
import pe.edu.unmsm.sigsu.usuarios.datos.UsuarioRepository;
import pe.edu.unmsm.sigsu.usuarios.dominio.EstadoCuenta;
import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/**
 * Traduce cada evento de solicitudes en notificaciones (tabla de la sección 12 de vistas).
 * Se ejecuta después de confirmar la transacción y en segundo plano: si el correo falla,
 * la operación del usuario ya quedó guardada.
 */
@Component
public class NotificacionListener {

    private static final Logger log = LoggerFactory.getLogger(NotificacionListener.class);
    private static final DateTimeFormatter FECHA = DateTimeFormatter.ofPattern("dd/MM HH:mm");

    private final SolicitudRepository solicitudes;
    private final UsuarioRepository usuarios;
    private final SeguidorRepository seguidores;
    private final List<CanalNotificacion> canales;

    public NotificacionListener(SolicitudRepository solicitudes, UsuarioRepository usuarios,
            SeguidorRepository seguidores, List<CanalNotificacion> canales) {
        this.solicitudes = solicitudes;
        this.usuarios = usuarios;
        this.seguidores = seguidores;
        this.canales = canales;
    }

    @Async
    @TransactionalEventListener
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void alOcurrir(SolicitudEvento e) {
        try {
            Solicitud s = solicitudes.findById(e.solicitudId()).orElse(null);
            if (s == null) {
                return;
            }
            Map<Long, Mensaje> envios = new LinkedHashMap<>();
            String cod = s.getCodigo();
            String enlace = "/solicitudes/" + cod;
            Usuario solicitante = s.getSolicitante();
            Usuario tecnico = s.getTecnico();
            String area = s.getCategoria().getArea().getNombre();

            switch (e.tipo()) {
                case REGISTRADA -> {
                    boolean urgente = "URGENTE".equals(e.detalle());
                    if (urgente && tecnico != null) {
                        // HU-41: ya se asignó sola; un único aviso al solicitante con el responsable.
                        paraSolicitanteYSeguidores(envios, s, new Mensaje("Registramos tu solicitud urgente " + cod,
                                "Ya está a cargo de " + tecnico.getNombreCompleto() + ", " + area + ". Plazo de atención: "
                                        + s.getPrioridad().getPlazoHoras() + " h.", enlace, true));
                    } else {
                        paraSolicitanteYSeguidores(envios, s, new Mensaje("Registramos tu solicitud " + cod,
                                "Un supervisor de " + area + " la evaluará. Te avisaremos cada cambio.", enlace, true));
                    }
                    String detalle = cod + " · " + s.getCategoria().getNombre() + " · " + s.getUbicacion().rutaCorta();
                    for (Usuario sup : supervisores(s)) {
                        if (!urgente) {
                            envios.put(sup.getId(), new Mensaje("Nueva solicitud por evaluar en " + area, detalle, enlace, false));
                        } else if (tecnico != null) {
                            envios.put(sup.getId(), new Mensaje("Urgencia asignada automáticamente en " + area,
                                    detalle + " · a cargo de " + tecnico.getNombreCompleto() + ". Puedes reasignarla.", enlace, false));
                        } else {
                            envios.put(sup.getId(), new Mensaje("Urgente: " + cod + " no tiene técnico disponible",
                                    detalle + " · El área no tiene técnicos activos; asígnala cuanto antes.", enlace, true));
                        }
                    }
                }
                case EN_EVALUACION -> paraSolicitanteYSeguidores(envios, s, new Mensaje(cod + " está en evaluación",
                        "Un supervisor está revisando tu solicitud.", enlace, false));
                case ASIGNADA -> {
                    if (tecnico != null) {
                        envios.put(tecnico.getId(), new Mensaje("Te asignaron " + cod,
                                s.getPrioridad().getNombre() + " · vence " + s.getFechaLimite().format(FECHA) + " · "
                                        + s.getUbicacion().rutaCorta(), enlace, true));
                        // En la asignación automática el solicitante ya lo supo con el aviso de registro.
                        if (!"ASIGNAR_AUTOMATICO".equals(e.detalle())) {
                            paraSolicitanteYSeguidores(envios, s, new Mensaje("Tu solicitud " + cod + " ya tiene responsable",
                                    "Está a cargo de " + tecnico.getNombreCompleto() + ", " + area + ".", enlace, true));
                        }
                    }
                }
                case DEVUELTA -> {
                    for (Usuario sup : supervisores(s)) {
                        envios.put(sup.getId(), new Mensaje("Devolvieron " + cod + " para reevaluar",
                                Objects.requireNonNullElse(e.detalle(), ""), enlace, false));
                    }
                }
                case EN_ATENCION -> paraSolicitanteYSeguidores(envios, s, new Mensaje("Están atendiendo " + cod,
                        "Un técnico ya está trabajando en tu solicitud.", enlace, false));
                case RESUELTA -> paraSolicitanteYSeguidores(envios, s, new Mensaje("¿Se solucionó " + cod + "?",
                        "El técnico registró la solución. Confírmala en los próximos 3 días hábiles.", enlace, true));
                case RECHAZADA -> {
                    Mensaje m = new Mensaje("Reabrieron " + cod, "El solicitante indica: "
                            + Objects.requireNonNullElse(e.detalle(), ""), enlace, false);
                    if (tecnico != null) {
                        envios.put(tecnico.getId(), new Mensaje(m.titulo(), m.cuerpo(), enlace, true));
                    }
                    for (Usuario sup : supervisores(s)) {
                        envios.put(sup.getId(), m);
                    }
                }
                case CERRADA -> {
                    Mensaje m = new Mensaje(cod + " se cerró", Objects.requireNonNullElse(s.getDetalleCierre(), ""), enlace, true);
                    paraSolicitanteYSeguidores(envios, s, m);
                    if (tecnico != null) {
                        envios.put(tecnico.getId(), new Mensaje(m.titulo(), m.cuerpo(), enlace, false));
                    }
                }
                case REASIGNADA -> {
                    if (tecnico != null) {
                        envios.put(tecnico.getId(), new Mensaje("Te asignaron " + cod,
                                "Reasignada por el supervisor · " + s.getUbicacion().rutaCorta(), enlace, true));
                    }
                    if (e.detalle() != null) {
                        try {
                            Long anterior = Long.valueOf(e.detalle());
                            envios.put(anterior, new Mensaje(cod + " fue reasignada",
                                    "El supervisor la asignó a otro técnico.", enlace, false));
                        } catch (NumberFormatException ignorado) {
                            // el detalle no es un id
                        }
                    }
                    if (tecnico != null) {
                        paraSolicitanteYSeguidores(envios, s, new Mensaje(cod + " cambió de responsable",
                                "Ahora está a cargo de " + tecnico.getNombreCompleto() + ".", enlace, false));
                    }
                }
                case PRIORIDAD_CAMBIADA -> {
                    if (tecnico != null) {
                        envios.put(tecnico.getId(), new Mensaje("Cambió la prioridad de " + cod,
                                s.getPrioridad().getNombre() + " · vence " + s.getFechaLimite().format(FECHA), enlace, false));
                    }
                }
                case COMENTARIO -> {
                    Mensaje m = new Mensaje("Nuevo comentario en " + cod, "Entra para leerlo y responder.", enlace, false);
                    if (e.actorId() != null && e.actorId().equals(solicitante.getId())) {
                        if (tecnico != null) {
                            envios.put(tecnico.getId(), m);
                        } else {
                            supervisores(s).forEach(sup -> envios.put(sup.getId(), m));
                        }
                    } else {
                        envios.put(solicitante.getId(), m);
                        if (tecnico != null && !tecnico.getId().equals(e.actorId())) {
                            envios.put(tecnico.getId(), m);
                        }
                    }
                }
                case POR_VENCER -> {
                    Mensaje m = new Mensaje(cod + " está por vencer", "Vence el " + s.getFechaLimite().format(FECHA) + ". Atiéndela antes de esa fecha.", enlace, true);
                    if (tecnico != null) {
                        envios.put(tecnico.getId(), m);
                    } else {
                        supervisores(s).forEach(sup -> envios.put(sup.getId(), m));
                    }
                }
                case VENCIDA -> {
                    Mensaje m = new Mensaje(cod + " está vencida", "Su fecha límite era el " + s.getFechaLimite().format(FECHA) + ".", enlace, true);
                    if (tecnico != null) {
                        envios.put(tecnico.getId(), m);
                    }
                    supervisores(s).forEach(sup -> envios.put(sup.getId(), m));
                }
            }

            // Quien hizo la acción no se notifica a sí mismo, salvo la constancia de registro con su código.
            if (e.actorId() != null && e.tipo() != SolicitudEvento.Tipo.REGISTRADA) {
                envios.remove(e.actorId());
            }
            envios.forEach((usuarioId, mensaje) -> usuarios.findById(usuarioId).ifPresent(u -> {
                for (CanalNotificacion canal : canales) {
                    canal.entregar(u, mensaje);
                }
            }));
        } catch (Exception ex) {
            log.error("No se pudieron generar las notificaciones del evento {}", e, ex);
        }
    }

    private void paraSolicitanteYSeguidores(Map<Long, Mensaje> envios, Solicitud s, Mensaje m) {
        envios.put(s.getSolicitante().getId(), m);
        for (Long id : seguidores.usuariosQueSiguen(s.getId())) {
            envios.putIfAbsent(id, new Mensaje(m.titulo(), m.cuerpo(), m.enlace(), false));
        }
    }

    private List<Usuario> supervisores(Solicitud s) {
        return usuarios.findByRolAndArea(Rol.SUPERVISOR, s.getCategoria().getArea().getId(), EstadoCuenta.ACTIVO);
    }
}

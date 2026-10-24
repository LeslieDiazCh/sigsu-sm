package pe.edu.unmsm.sigsu.solicitudes.aplicacion;

import java.time.Clock;
import java.time.LocalDateTime;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.unmsm.sigsu.catalogos.datos.CategoriaRepository;
import pe.edu.unmsm.sigsu.catalogos.datos.PrioridadRepository;
import pe.edu.unmsm.sigsu.catalogos.dominio.Categoria;
import pe.edu.unmsm.sigsu.catalogos.dominio.Prioridad;
import pe.edu.unmsm.sigsu.comun.error.ApiException;
import pe.edu.unmsm.sigsu.comun.seguridad.UsuarioActual;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.TransicionRequest;
import pe.edu.unmsm.sigsu.solicitudes.datos.HistorialEstadoRepository;
import pe.edu.unmsm.sigsu.solicitudes.datos.SeguidorRepository;
import pe.edu.unmsm.sigsu.solicitudes.datos.SolicitudRepository;
import pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.HistorialEstado;
import pe.edu.unmsm.sigsu.solicitudes.dominio.MaquinaEstados;
import pe.edu.unmsm.sigsu.solicitudes.dominio.MotivoCierre;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Seguidor;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Solicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.SolicitudEvento;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/**
 * Aplica una transición validando, en este orden:
 * 1) que el rol pueda ejecutar la acción, 2) que el estado actual lo permita (409 si no),
 * 3) que la persona sea responsable de la solicitud y 4) los datos que exige cada acción.
 * Luego guarda el historial y publica el evento.
 */
@Service
public class TransicionService {

    private final SolicitudRepository solicitudes;
    private final CategoriaRepository categorias;
    private final PrioridadRepository prioridades;
    private final HistorialEstadoRepository historial;
    private final SeguidorRepository seguidores;
    private final AccesoSolicitudes acceso;
    private final GestionService gestion;
    private final ApplicationEventPublisher eventos;
    private final Clock reloj;

    public TransicionService(SolicitudRepository solicitudes, CategoriaRepository categorias,
            PrioridadRepository prioridades, HistorialEstadoRepository historial, SeguidorRepository seguidores,
            AccesoSolicitudes acceso, GestionService gestion, ApplicationEventPublisher eventos, Clock reloj) {
        this.solicitudes = solicitudes;
        this.categorias = categorias;
        this.prioridades = prioridades;
        this.historial = historial;
        this.seguidores = seguidores;
        this.acceso = acceso;
        this.gestion = gestion;
        this.eventos = eventos;
        this.reloj = reloj;
    }

    @Transactional
    public void aplicar(String codigo, TransicionRequest req, UsuarioActual actual) {
        Usuario u = acceso.usuario(actual);
        Solicitud s = acceso.visible(codigo, u);
        MaquinaEstados.Regla regla = MaquinaEstados.regla(req.accion());

        if (u.getRol() != regla.rol()) {
            throw ApiException.prohibido("Tu rol no puede realizar esta acción sobre la solicitud.");
        }
        if (s.getEstado() != regla.desde()) {
            throw ApiException.conflicto("La solicitud " + s.getCodigo() + " está en estado \""
                    + Textos.estado(s.getEstado()) + "\" y ya no admite esta acción. Recarga la página para ver su estado actual.");
        }
        verificarResponsable(s, u);

        LocalDateTime ahora = LocalDateTime.now(reloj);
        EstadoSolicitud anterior = s.getEstado();
        String motivo;
        SolicitudEvento.Tipo tipo;

        switch (req.accion()) {
            case EVALUAR -> {
                motivo = null;
                tipo = SolicitudEvento.Tipo.EN_EVALUACION;
            }
            case ASIGNAR -> {
                motivo = asignar(s, req, u);
                tipo = SolicitudEvento.Tipo.ASIGNADA;
            }
            case CERRAR -> {
                motivo = cerrarPorSupervisor(s, req, ahora);
                tipo = SolicitudEvento.Tipo.CERRADA;
            }
            case INICIAR -> {
                motivo = null;
                tipo = SolicitudEvento.Tipo.EN_ATENCION;
            }
            case DEVOLVER -> {
                motivo = obligatorio(req.motivo(), 10, "motivo",
                        "Explica al supervisor por qué devuelves la solicitud (mínimo 10 caracteres).");
                s.setTecnico(null);
                tipo = SolicitudEvento.Tipo.DEVUELTA;
            }
            case RESOLVER -> {
                motivo = obligatorio(req.notaSolucion(), 20, "notaSolucion",
                        "Describe la solución aplicada (mínimo 20 caracteres) para que el solicitante pueda confirmarla.");
                s.setNotaSolucion(motivo);
                s.setFechaResolucion(ahora);
                tipo = SolicitudEvento.Tipo.RESUELTA;
            }
            case CONFIRMAR -> {
                motivo = confirmar(s, req, ahora);
                tipo = SolicitudEvento.Tipo.CERRADA;
            }
            case RECHAZAR -> {
                motivo = obligatorio(req.motivo(), 10, "motivo",
                        "Cuéntanos qué sigue fallando (mínimo 10 caracteres) para que el técnico lo revise.");
                s.setReaperturas(s.getReaperturas() + 1);
                tipo = SolicitudEvento.Tipo.RECHAZADA;
            }
            default -> throw ApiException.negocio("Acción no reconocida.");
        }

        s.setEstado(regla.hacia());
        s.tocar(ahora);
        historial.save(new HistorialEstado(s, req.accion().name(), anterior, regla.hacia(), u, motivo, ahora));
        eventos.publishEvent(new SolicitudEvento(s.getId(), tipo, u.getId(), motivo));
    }

    private void verificarResponsable(Solicitud s, Usuario u) {
        switch (u.getRol()) {
            case SUPERVISOR -> {
                if (!acceso.esSupervisorDelArea(s, u)) {
                    throw ApiException.prohibido("Esta solicitud pertenece a un área que no supervisas.");
                }
            }
            case TECNICO -> {
                if (!acceso.esTecnicoAsignado(s, u)) {
                    throw ApiException.prohibido("Solo el técnico asignado puede realizar esta acción.");
                }
            }
            case SOLICITANTE -> {
                if (!acceso.esSolicitante(s, u)) {
                    throw ApiException.prohibido("Solo quien registró la solicitud puede confirmar o rechazar la solución.");
                }
            }
            case ADMINISTRADOR -> throw ApiException.prohibido("El administrador configura el sistema, pero no cambia el estado de las solicitudes.");
        }
    }

    private String asignar(Solicitud s, TransicionRequest req, Usuario supervisor) {
        if (req.prioridadId() == null) {
            throw ApiException.validacion("prioridadId", "Elige la prioridad de la solicitud.");
        }
        if (req.tecnicoId() == null) {
            throw ApiException.validacion("tecnicoId", "Elige el técnico que atenderá la solicitud.");
        }
        if (req.categoriaId() != null && !req.categoriaId().equals(s.getCategoria().getId())) {
            Categoria nueva = categorias.findById(req.categoriaId()).filter(Categoria::isActivo)
                    .orElseThrow(() -> ApiException.validacion("categoriaId", "Elige una categoría disponible."));
            if (!supervisor.perteneceAArea(nueva.getArea().getId())) {
                throw ApiException.validacion("categoriaId", "Esa categoría pertenece al área "
                        + nueva.getArea().getNombre() + ", que no supervisas. Elige una de tus áreas.");
            }
            s.setCategoria(nueva);
        }
        Prioridad p = prioridades.findById(req.prioridadId()).filter(Prioridad::isActivo)
                .orElseThrow(() -> ApiException.validacion("prioridadId", "Elige una prioridad disponible."));
        if (!p.getId().equals(s.getPrioridad().getId())) {
            s.aplicarPrioridad(p);
        }
        Usuario tecnico = gestion.tecnicoDelArea(req.tecnicoId(), s.getCategoria().getArea().getId());
        s.setTecnico(tecnico);
        s.setIndicaciones(SolicitudService.vacioANulo(req.indicaciones()));
        return "Técnico: " + tecnico.getNombreCompleto() + " · Prioridad: " + p.getNombre()
                + (s.getIndicaciones() == null ? "" : " · Indicaciones: " + s.getIndicaciones());
    }

    private String cerrarPorSupervisor(Solicitud s, TransicionRequest req, LocalDateTime ahora) {
        MotivoCierre mc = req.motivoCierre();
        if (mc != MotivoCierre.DUPLICADA && mc != MotivoCierre.IMPROCEDENTE) {
            throw ApiException.validacion("motivoCierre", "Indica si la solicitud es duplicada o improcedente.");
        }
        String detalle;
        if (mc == MotivoCierre.DUPLICADA) {
            String cod = req.codigoOriginal() == null ? "" : req.codigoOriginal().trim().toUpperCase();
            Solicitud original = solicitudes.findByCodigo(cod)
                    .filter(o -> !o.getId().equals(s.getId()) && o.getEstado() != EstadoSolicitud.CERRADA)
                    .orElseThrow(() -> ApiException.validacion("codigoOriginal",
                            "No encontramos una solicitud abierta con ese código. Verifica el código original."));
            s.setDuplicadaDe(original);
            Long solicitanteId = s.getSolicitante().getId();
            if (!original.getSolicitante().getId().equals(solicitanteId)
                    && !seguidores.existsBySolicitudIdAndUsuarioId(original.getId(), solicitanteId)) {
                seguidores.save(new Seguidor(original.getId(), solicitanteId, ahora));
            }
            detalle = "Duplicada de " + original.getCodigo() + ". Puedes seguir su avance desde \"Que sigo\".";
        } else {
            detalle = obligatorio(req.motivo(), 10, "motivo",
                    "Explica al solicitante por qué no procede (mínimo 10 caracteres).");
        }
        s.setMotivoCierre(mc);
        s.setDetalleCierre(detalle);
        s.setFechaCierre(ahora);
        return detalle;
    }

    private String confirmar(Solicitud s, TransicionRequest req, LocalDateTime ahora) {
        Integer nota = req.calificacion();
        String comentario = SolicitudService.vacioANulo(req.comentarioCalificacion());
        if (nota != null && nota <= 2 && comentario == null) {
            throw ApiException.validacion("comentarioCalificacion",
                    "Cuéntanos qué podemos mejorar (es obligatorio con 2 estrellas o menos).");
        }
        s.setCalificacion(nota);
        s.setComentarioCalificacion(comentario);
        s.setMotivoCierre(MotivoCierre.CONFIRMADA);
        s.setDetalleCierre("El solicitante confirmó la solución.");
        s.setFechaCierre(ahora);
        return nota == null ? "Solución confirmada" : "Solución confirmada · Calificación: " + nota + "/5";
    }

    private static String obligatorio(String valor, int minimo, String campo, String mensaje) {
        String v = valor == null ? "" : valor.trim();
        if (v.length() < minimo) {
            throw ApiException.validacion(campo, mensaje);
        }
        return v;
    }
}

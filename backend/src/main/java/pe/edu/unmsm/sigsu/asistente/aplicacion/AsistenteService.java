package pe.edu.unmsm.sigsu.asistente.aplicacion;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import pe.edu.unmsm.sigsu.asistente.api.AsistenteDtos.EnlaceDto;
import pe.edu.unmsm.sigsu.asistente.api.AsistenteDtos.MensajeRequest;
import pe.edu.unmsm.sigsu.asistente.api.AsistenteDtos.RespuestaDto;
import pe.edu.unmsm.sigsu.asistente.api.AsistenteDtos.Turno;
import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.PrioridadDto;
import pe.edu.unmsm.sigsu.catalogos.aplicacion.ConfiguracionService;
import pe.edu.unmsm.sigsu.catalogos.datos.PrioridadRepository;
import pe.edu.unmsm.sigsu.comun.config.AppProperties;
import pe.edu.unmsm.sigsu.comun.error.ApiException;
import pe.edu.unmsm.sigsu.comun.seguridad.UsuarioActual;
import pe.edu.unmsm.sigsu.solicitudes.aplicacion.FiltroSolicitudes;
import pe.edu.unmsm.sigsu.solicitudes.aplicacion.SolicitudService;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.SolicitudResumen;
import pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud;

/**
 * Asistente (HU-40). Arma el contexto con los MISMOS servicios que usan las vistas, de modo que hereda los permisos
 * del usuario, y pide la respuesta al motor de IA; si no está disponible, responde el modo guiado.
 */
@Service
public class AsistenteService {

    private static final Pattern CODIGO = Pattern.compile("SOL-\\d{4}-\\d{6}", Pattern.CASE_INSENSITIVE);
    private static final List<EstadoSolicitud> ABIERTAS = List.of(EstadoSolicitud.REGISTRADA, EstadoSolicitud.EN_EVALUACION,
            EstadoSolicitud.ASIGNADA, EstadoSolicitud.EN_ATENCION, EstadoSolicitud.RESUELTA);
    private static final int MAXIMO_EN_CONTEXTO = 15;

    private record Ventana(long inicio, int cuenta) {
    }

    private final SolicitudService solicitudes;
    private final PrioridadRepository prioridades;
    private final ConfiguracionService configuracion;
    private final MotorGemini motorIa;
    private final MotorGuiado motorGuiado;
    private final int mensajesPorMinuto;
    private final Map<Long, Ventana> uso = new ConcurrentHashMap<>();

    public AsistenteService(SolicitudService solicitudes, PrioridadRepository prioridades, ConfiguracionService configuracion,
            MotorGemini motorIa, MotorGuiado motorGuiado, AppProperties props) {
        this.solicitudes = solicitudes;
        this.prioridades = prioridades;
        this.configuracion = configuracion;
        this.motorIa = motorIa;
        this.motorGuiado = motorGuiado;
        this.mensajesPorMinuto = props.asistente() == null ? 20 : props.asistente().mensajesPorMinuto();
    }

    public RespuestaDto responder(MensajeRequest req, UsuarioActual actual) {
        limitar(actual.id());
        String mensaje = req.mensaje().strip();
        List<Turno> historial = req.historial() == null ? List.of() : req.historial();
        ContextoAsistente contexto = contexto(mensaje, actual);

        MotorAsistente motor = motorIa;
        MotorAsistente.Respuesta r = motorIa.responder(contexto, mensaje, historial).orElse(null);
        if (r == null) {
            motor = motorGuiado;
            r = motorGuiado.responder(contexto, mensaje, historial).orElseThrow();
        }
        return new RespuestaDto(r.texto(), enlaces(r, contexto), motor.nombre());
    }

    private ContextoAsistente contexto(String mensaje, UsuarioActual actual) {
        var filtro = new FiltroSolicitudes(null, ABIERTAS, null, null, null, null, null, null, null, null);
        var pagina = solicitudes.listar(filtro,
                PageRequest.of(0, MAXIMO_EN_CONTEXTO, Sort.by(Sort.Direction.ASC, "fechaLimite").and(Sort.by("id"))), actual);

        SolicitudResumen consultada = null;
        String noVisible = null;
        Matcher m = CODIGO.matcher(mensaje);
        if (m.find()) {
            String codigo = m.group().toUpperCase();
            // La búsqueda pasa por el mismo filtro de permisos: una solicitud ajena simplemente no aparece.
            var filtroCodigo = new FiltroSolicitudes(null, null, null, null, null, null, codigo, null, null, null);
            consultada = solicitudes.listar(filtroCodigo, PageRequest.of(0, 5), actual).contenido().stream()
                    .filter(s -> s.codigo().equals(codigo)).findFirst().orElse(null);
            if (consultada == null) {
                noVisible = codigo;
            }
        }
        List<PrioridadDto> plazos = prioridades.findByActivoTrueOrderByOrden().stream().map(PrioridadDto::de).toList();
        return new ContextoAsistente(actual.nombre(), actual.rol(), pagina.contenido(), pagina.total(), consultada, noVisible,
                plazos, configuracion.entero(ConfiguracionService.DIAS_CIERRE_AUTOMATICO, 3));
    }

    /** Enlaces del motor más un enlace por cada código mencionado en la respuesta que el usuario sí puede ver. */
    private static List<EnlaceDto> enlaces(MotorAsistente.Respuesta r, ContextoAsistente c) {
        Map<String, EnlaceDto> porRuta = new LinkedHashMap<>();
        r.enlaces().forEach(e -> porRuta.put(e.ruta(), e));
        List<String> visibles = new ArrayList<>(c.pendientes().stream().map(SolicitudResumen::codigo).toList());
        if (c.consultada() != null) {
            visibles.add(c.consultada().codigo());
        }
        Matcher m = CODIGO.matcher(r.texto());
        while (m.find() && porRuta.size() < 6) {
            String codigo = m.group().toUpperCase();
            if (visibles.contains(codigo)) {
                porRuta.putIfAbsent("/solicitudes/" + codigo, new EnlaceDto("Ver " + codigo, "/solicitudes/" + codigo));
            }
        }
        return List.copyOf(porRuta.values());
    }

    /** Límite de mensajes por usuario y por minuto: protege la cuota del servicio de IA. */
    private void limitar(Long usuarioId) {
        long ahora = System.currentTimeMillis();
        Ventana v = uso.merge(usuarioId, new Ventana(ahora, 1),
                (actual, nueva) -> ahora - actual.inicio() > 60_000 ? nueva : new Ventana(actual.inicio(), actual.cuenta() + 1));
        if (v.cuenta() > mensajesPorMinuto) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "DEMASIADOS_MENSAJES",
                    "Enviaste muchos mensajes seguidos. Espera un minuto e inténtalo de nuevo.");
        }
    }
}

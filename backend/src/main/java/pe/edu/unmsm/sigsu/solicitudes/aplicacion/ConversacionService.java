package pe.edu.unmsm.sigsu.solicitudes.aplicacion;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.time.Clock;
import java.time.LocalDateTime;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import pe.edu.unmsm.sigsu.catalogos.aplicacion.ConfiguracionService;
import pe.edu.unmsm.sigsu.comun.archivos.AlmacenamientoArchivos;
import pe.edu.unmsm.sigsu.comun.error.ApiException;
import pe.edu.unmsm.sigsu.comun.seguridad.UsuarioActual;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.ComentarioDto;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.ComentarioRequest;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.EvidenciaDto;
import pe.edu.unmsm.sigsu.solicitudes.datos.ComentarioRepository;
import pe.edu.unmsm.sigsu.solicitudes.datos.EvidenciaRepository;
import pe.edu.unmsm.sigsu.solicitudes.datos.SeguidorRepository;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Comentario;
import pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Evidencia;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Seguidor;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Solicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.SolicitudEvento;
import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/** Comentarios, evidencias y seguimiento de solicitudes ajenas. */
@Service
public class ConversacionService {

    private final ComentarioRepository comentarios;
    private final EvidenciaRepository evidencias;
    private final SeguidorRepository seguidores;
    private final AccesoSolicitudes acceso;
    private final AlmacenamientoArchivos almacenamiento;
    private final ConfiguracionService config;
    private final SolicitudMapper mapper;
    private final ApplicationEventPublisher eventos;
    private final Clock reloj;

    public ConversacionService(ComentarioRepository comentarios, EvidenciaRepository evidencias,
            SeguidorRepository seguidores, AccesoSolicitudes acceso, AlmacenamientoArchivos almacenamiento,
            ConfiguracionService config, SolicitudMapper mapper, ApplicationEventPublisher eventos, Clock reloj) {
        this.comentarios = comentarios;
        this.evidencias = evidencias;
        this.seguidores = seguidores;
        this.acceso = acceso;
        this.almacenamiento = almacenamiento;
        this.config = config;
        this.mapper = mapper;
        this.eventos = eventos;
        this.reloj = reloj;
    }

    @Transactional
    public ComentarioDto comentar(String codigo, ComentarioRequest req, UsuarioActual actual) {
        Usuario u = acceso.usuario(actual);
        Solicitud s = participable(codigo, u, "comentar");
        boolean puedeInterno = acceso.esTecnicoAsignado(s, u) || acceso.esSupervisorDelArea(s, u);
        if (req.interno() && !puedeInterno) {
            throw ApiException.prohibido("Solo el técnico y el supervisor pueden dejar comentarios internos.");
        }
        LocalDateTime ahora = LocalDateTime.now(reloj);
        Comentario c = comentarios.save(new Comentario(s, u, req.texto().trim(), req.interno(), ahora));
        s.tocar(ahora);
        if (!req.interno()) {
            eventos.publishEvent(new SolicitudEvento(s.getId(), SolicitudEvento.Tipo.COMENTARIO, u.getId(), null));
        }
        return mapper.comentario(c);
    }

    @Transactional
    public EvidenciaDto adjuntar(String codigo, MultipartFile archivo, UsuarioActual actual) {
        Usuario u = acceso.usuario(actual);
        Solicitud s = participable(codigo, u, "adjuntar archivos");
        if (archivo == null || archivo.isEmpty()) {
            throw ApiException.validacion("archivo", "Selecciona un archivo.");
        }
        int maximo = config.entero(ConfiguracionService.EVIDENCIAS_MAXIMO, 3);
        boolean esPersonal = u.getRol() != Rol.SOLICITANTE;
        // El límite aplica a las evidencias del solicitante; el personal puede sumar la foto del resultado.
        if (!esPersonal && evidencias.countBySolicitudId(s.getId()) >= maximo) {
            throw ApiException.validacion("archivo", "Ya adjuntaste el máximo de " + maximo + " evidencias.");
        }
        long maxBytes = config.entero(ConfiguracionService.EVIDENCIA_TAMANO_MB, 5) * 1024L * 1024L;
        if (archivo.getSize() > maxBytes) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "ARCHIVO_GRANDE",
                    "El archivo supera el tamaño máximo de " + (maxBytes / 1024 / 1024) + " MB.");
        }
        byte[] bytes;
        try {
            bytes = archivo.getBytes();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        // Se valida el contenido real (firma del archivo), no solo la extensión que envía el navegador.
        String tipo = detectarTipo(bytes);
        if (tipo == null) {
            throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "TIPO_NO_PERMITIDO",
                    "Solo se aceptan imágenes JPG o PNG y documentos PDF.");
        }
        String extension = switch (tipo) {
            case "image/jpeg" -> "jpg";
            case "image/png" -> "png";
            default -> "pdf";
        };
        String ruta = almacenamiento.guardar(new ByteArrayInputStream(bytes), extension);
        LocalDateTime ahora = LocalDateTime.now(reloj);
        Evidencia e = evidencias.save(new Evidencia(s, u, nombreSeguro(archivo.getOriginalFilename(), extension),
                ruta, tipo, bytes.length, ahora));
        s.tocar(ahora);
        return mapper.evidencia(e);
    }

    public record ArchivoDescarga(Resource recurso, String nombre, String tipo) {
    }

    @Transactional(readOnly = true)
    public ArchivoDescarga descargar(Long evidenciaId, UsuarioActual actual) {
        Usuario u = acceso.usuario(actual);
        Evidencia e = evidencias.findById(evidenciaId)
                .filter(ev -> acceso.puedeVer(ev.getSolicitud(), u))
                .orElseThrow(() -> ApiException.noEncontrado("No encontramos el archivo solicitado."));
        return new ArchivoDescarga(almacenamiento.cargar(e.getRuta()), e.getNombreOriginal(), e.getTipoContenido());
    }

    @Transactional
    public void seguir(String codigo, UsuarioActual actual) {
        Usuario u = acceso.usuario(actual);
        if (u.getRol() != Rol.SOLICITANTE) {
            throw ApiException.prohibido("Solo los solicitantes pueden seguir solicitudes.");
        }
        // Se permite seguir una solicitud ajena solo si está abierta (caso del aviso de duplicado).
        Solicitud s = acceso.visibleOAbierta(codigo, u);
        if (acceso.esSolicitante(s, u)) {
            throw ApiException.validacion("codigo", "Esta solicitud es tuya; ya recibes todas sus novedades.");
        }
        if (!seguidores.existsBySolicitudIdAndUsuarioId(s.getId(), u.getId())) {
            seguidores.save(new Seguidor(s.getId(), u.getId(), LocalDateTime.now(reloj)));
        }
    }

    @Transactional
    public void dejarDeSeguir(String codigo, UsuarioActual actual) {
        Usuario u = acceso.usuario(actual);
        Solicitud s = acceso.visible(codigo, u);
        seguidores.eliminar(s.getId(), u.getId());
    }

    private Solicitud participable(String codigo, Usuario u, String accion) {
        Solicitud s = acceso.visible(codigo, u);
        if (s.getEstado() == EstadoSolicitud.CERRADA) {
            throw ApiException.conflicto("La solicitud ya está cerrada; no se puede " + accion + ".");
        }
        boolean participa = acceso.esSolicitante(s, u) || acceso.esTecnicoAsignado(s, u) || acceso.esSupervisorDelArea(s, u);
        if (!participa) {
            throw ApiException.prohibido("Solo quienes participan en la solicitud pueden " + accion + ".");
        }
        return s;
    }

    static String detectarTipo(byte[] b) {
        if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
            return "image/jpeg";
        }
        if (b.length >= 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') {
            return "image/png";
        }
        if (b.length >= 4 && b[0] == '%' && b[1] == 'P' && b[2] == 'D' && b[3] == 'F') {
            return "application/pdf";
        }
        return null;
    }

    static String nombreSeguro(String original, String extension) {
        String n = original == null ? "" : original.replace('\\', '/');
        n = n.substring(n.lastIndexOf('/') + 1).replaceAll("[\\p{Cntrl}\"<>]", "").trim();
        if (n.isBlank()) {
            n = "evidencia." + extension;
        }
        return n.length() > 200 ? n.substring(n.length() - 200) : n;
    }
}

package pe.edu.unmsm.sigsu.solicitudes.aplicacion;

import java.time.Clock;
import java.time.LocalDateTime;

import org.springframework.stereotype.Component;

import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.PrioridadDto;
import pe.edu.unmsm.sigsu.catalogos.aplicacion.ConfiguracionService;
import pe.edu.unmsm.sigsu.catalogos.dominio.Categoria;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.CategoriaMini;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.ComentarioDto;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.EvidenciaDto;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.HistorialDto;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.SolicitudResumen;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Comentario;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Evidencia;
import pe.edu.unmsm.sigsu.solicitudes.dominio.HistorialEstado;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Solicitud;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.UsuarioResumen;

/** Conversión explícita entidad → DTO (las entidades nunca salen por la API). */
@Component
public class SolicitudMapper {

    private final Clock reloj;
    private final ConfiguracionService config;

    public SolicitudMapper(Clock reloj, ConfiguracionService config) {
        this.reloj = reloj;
        this.config = config;
    }

    public SolicitudResumen resumen(Solicitud s) {
        LocalDateTime ahora = LocalDateTime.now(reloj);
        return new SolicitudResumen(s.getCodigo(), categoria(s.getCategoria()), s.getUbicacion().rutaCorta(),
                s.getEstado().name(), PrioridadDto.de(s.getPrioridad()), UsuarioResumen.de(s.getSolicitante()),
                UsuarioResumen.de(s.getTecnico()), s.getFechaRegistro(), s.getFechaLimite(), s.getActualizadoEn(),
                s.getFechaResolucion(), s.estaVencida(ahora), s.estaPorVencer(ahora, porcentajePorVencer()),
                s.getTotalComentarios(), s.getTotalEvidencias(), s.getReaperturas(), s.getCalificacion());
    }

    public CategoriaMini categoria(Categoria c) {
        return new CategoriaMini(c.getId(), c.getNombre(), c.getIcono(), c.getTipo().name());
    }

    public HistorialDto historial(HistorialEstado h) {
        return new HistorialDto(h.getAccion(), h.getEstadoAnterior() == null ? null : h.getEstadoAnterior().name(),
                h.getEstadoNuevo().name(), UsuarioResumen.de(h.getUsuario()), h.getMotivo(), h.getFecha());
    }

    public ComentarioDto comentario(Comentario c) {
        return new ComentarioDto(c.getId(), UsuarioResumen.de(c.getAutor()), c.getAutor().getRol().name(),
                c.getTexto(), c.isInterno(), c.getFecha());
    }

    public EvidenciaDto evidencia(Evidencia e) {
        return new EvidenciaDto(e.getId(), e.getNombreOriginal(), e.getTipoContenido(), e.getTamano(),
                e.getAutor().getNombreCompleto(), e.getFecha(), "/api/v1/evidencias/" + e.getId());
    }

    public int porcentajePorVencer() {
        return config.entero(ConfiguracionService.PORCENTAJE_POR_VENCER, 20);
    }
}

package pe.edu.unmsm.sigsu.solicitudes.dominio;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/** Trazabilidad: cada cambio guarda quién, cuándo, de qué estado a cuál y el motivo. */
@Entity
@Table(name = "historial_estado")
public class HistorialEstado {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "solicitud_id")
    private Solicitud solicitud;

    /** REGISTRAR, una AccionSolicitud, REASIGNAR, CAMBIAR_PRIORIDAD o CIERRE_AUTOMATICO. */
    private String accion;

    @Enumerated(EnumType.STRING)
    private EstadoSolicitud estadoAnterior;

    @Enumerated(EnumType.STRING)
    private EstadoSolicitud estadoNuevo;

    /** null = acción automática del sistema. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    private String motivo;
    private LocalDateTime fecha;

    protected HistorialEstado() {
    }

    public HistorialEstado(Solicitud solicitud, String accion, EstadoSolicitud estadoAnterior,
            EstadoSolicitud estadoNuevo, Usuario usuario, String motivo, LocalDateTime fecha) {
        this.solicitud = solicitud;
        this.accion = accion;
        this.estadoAnterior = estadoAnterior;
        this.estadoNuevo = estadoNuevo;
        this.usuario = usuario;
        this.motivo = motivo;
        this.fecha = fecha;
    }

    public Long getId() { return id; }
    public Solicitud getSolicitud() { return solicitud; }
    public String getAccion() { return accion; }
    public EstadoSolicitud getEstadoAnterior() { return estadoAnterior; }
    public EstadoSolicitud getEstadoNuevo() { return estadoNuevo; }
    public Usuario getUsuario() { return usuario; }
    public String getMotivo() { return motivo; }
    public LocalDateTime getFecha() { return fecha; }
}

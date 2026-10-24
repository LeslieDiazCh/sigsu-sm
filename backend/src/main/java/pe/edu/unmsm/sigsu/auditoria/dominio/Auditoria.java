package pe.edu.unmsm.sigsu.auditoria.dominio;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** Registro de acciones administrativas y eventos de seguridad (A-09). */
@Entity
@Table(name = "auditoria")
public class Auditoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long usuarioId;
    private String accion;
    private String entidad;
    private String entidadId;
    private String detalle;
    private String ip;
    private LocalDateTime fecha;

    protected Auditoria() {
    }

    public Auditoria(Long usuarioId, String accion, String entidad, String entidadId, String detalle, String ip,
            LocalDateTime fecha) {
        this.usuarioId = usuarioId;
        this.accion = accion;
        this.entidad = entidad;
        this.entidadId = entidadId;
        this.detalle = detalle;
        this.ip = ip;
        this.fecha = fecha;
    }

    public Long getId() { return id; }
    public Long getUsuarioId() { return usuarioId; }
    public String getAccion() { return accion; }
    public String getEntidad() { return entidad; }
    public String getEntidadId() { return entidadId; }
    public String getDetalle() { return detalle; }
    public String getIp() { return ip; }
    public LocalDateTime getFecha() { return fecha; }
}

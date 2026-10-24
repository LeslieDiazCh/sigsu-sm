package pe.edu.unmsm.sigsu.solicitudes.dominio;

import java.time.Duration;
import java.time.LocalDateTime;

import org.hibernate.annotations.Formula;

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
import jakarta.persistence.Version;
import pe.edu.unmsm.sigsu.catalogos.dominio.Categoria;
import pe.edu.unmsm.sigsu.catalogos.dominio.Prioridad;
import pe.edu.unmsm.sigsu.catalogos.dominio.Ubicacion;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/** Solicitud de servicio con los 11 campos del enunciado. */
@Entity
@Table(name = "solicitud")
public class Solicitud {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String codigo;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "solicitante_id")
    private Usuario solicitante;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "categoria_id")
    private Categoria categoria;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ubicacion_id")
    private Ubicacion ubicacion;

    private String referencia;
    private String descripcion;
    private boolean impideUso;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "prioridad_id")
    private Prioridad prioridad;

    @Enumerated(EnumType.STRING)
    private EstadoSolicitud estado;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tecnico_id")
    private Usuario tecnico;

    private String indicaciones;
    private String notaSolucion;

    private LocalDateTime fechaRegistro;
    private LocalDateTime fechaLimite;
    private LocalDateTime fechaResolucion;
    private LocalDateTime fechaCierre;

    @Enumerated(EnumType.STRING)
    private MotivoCierre motivoCierre;
    private String detalleCierre;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "duplicada_de_id")
    private Solicitud duplicadaDe;

    private Integer calificacion;
    private String comentarioCalificacion;
    private int reaperturas;
    private boolean avisoPorVencer;
    private boolean avisoVencida;
    private LocalDateTime actualizadoEn;

    /** Bloqueo optimista: si dos personas la cambian a la vez, la segunda recibe 409. */
    @Version
    private Long version;

    @Formula("(select count(*) from comentario c where c.solicitud_id = id and c.interno = false)")
    private int totalComentarios;

    @Formula("(select count(*) from evidencia e where e.solicitud_id = id)")
    private int totalEvidencias;

    /** Fecha límite = fecha de registro + plazo de la prioridad (horas corridas). */
    public void aplicarPrioridad(Prioridad nueva) {
        this.prioridad = nueva;
        this.fechaLimite = fechaRegistro.plusHours(nueva.getPlazoHoras());
        this.avisoPorVencer = false;
        this.avisoVencida = false;
    }

    public boolean estaVencida(LocalDateTime ahora) {
        return estado.esPendiente() && fechaLimite.isBefore(ahora);
    }

    /** Le queda menos del porcentaje indicado del plazo total. */
    public boolean estaPorVencer(LocalDateTime ahora, int porcentaje) {
        if (!estado.esPendiente() || estaVencida(ahora)) {
            return false;
        }
        long total = Duration.between(fechaRegistro, fechaLimite).toMinutes();
        long restante = Duration.between(ahora, fechaLimite).toMinutes();
        return total > 0 && restante * 100 < total * porcentaje;
    }

    public void tocar(LocalDateTime ahora) {
        this.actualizadoEn = ahora;
    }

    public Long getId() { return id; }
    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }
    public Usuario getSolicitante() { return solicitante; }
    public void setSolicitante(Usuario solicitante) { this.solicitante = solicitante; }
    public Categoria getCategoria() { return categoria; }
    public void setCategoria(Categoria categoria) { this.categoria = categoria; }
    public Ubicacion getUbicacion() { return ubicacion; }
    public void setUbicacion(Ubicacion ubicacion) { this.ubicacion = ubicacion; }
    public String getReferencia() { return referencia; }
    public void setReferencia(String referencia) { this.referencia = referencia; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    public boolean isImpideUso() { return impideUso; }
    public void setImpideUso(boolean impideUso) { this.impideUso = impideUso; }
    public Prioridad getPrioridad() { return prioridad; }
    public EstadoSolicitud getEstado() { return estado; }
    public void setEstado(EstadoSolicitud estado) { this.estado = estado; }
    public Usuario getTecnico() { return tecnico; }
    public void setTecnico(Usuario tecnico) { this.tecnico = tecnico; }
    public String getIndicaciones() { return indicaciones; }
    public void setIndicaciones(String indicaciones) { this.indicaciones = indicaciones; }
    public String getNotaSolucion() { return notaSolucion; }
    public void setNotaSolucion(String notaSolucion) { this.notaSolucion = notaSolucion; }
    public LocalDateTime getFechaRegistro() { return fechaRegistro; }
    public void setFechaRegistro(LocalDateTime fechaRegistro) { this.fechaRegistro = fechaRegistro; }
    public LocalDateTime getFechaLimite() { return fechaLimite; }
    public LocalDateTime getFechaResolucion() { return fechaResolucion; }
    public void setFechaResolucion(LocalDateTime fechaResolucion) { this.fechaResolucion = fechaResolucion; }
    public LocalDateTime getFechaCierre() { return fechaCierre; }
    public void setFechaCierre(LocalDateTime fechaCierre) { this.fechaCierre = fechaCierre; }
    public MotivoCierre getMotivoCierre() { return motivoCierre; }
    public void setMotivoCierre(MotivoCierre motivoCierre) { this.motivoCierre = motivoCierre; }
    public String getDetalleCierre() { return detalleCierre; }
    public void setDetalleCierre(String detalleCierre) { this.detalleCierre = detalleCierre; }
    public Solicitud getDuplicadaDe() { return duplicadaDe; }
    public void setDuplicadaDe(Solicitud duplicadaDe) { this.duplicadaDe = duplicadaDe; }
    public Integer getCalificacion() { return calificacion; }
    public void setCalificacion(Integer calificacion) { this.calificacion = calificacion; }
    public String getComentarioCalificacion() { return comentarioCalificacion; }
    public void setComentarioCalificacion(String comentarioCalificacion) { this.comentarioCalificacion = comentarioCalificacion; }
    public int getReaperturas() { return reaperturas; }
    public void setReaperturas(int reaperturas) { this.reaperturas = reaperturas; }
    public boolean isAvisoPorVencer() { return avisoPorVencer; }
    public void setAvisoPorVencer(boolean avisoPorVencer) { this.avisoPorVencer = avisoPorVencer; }
    public boolean isAvisoVencida() { return avisoVencida; }
    public void setAvisoVencida(boolean avisoVencida) { this.avisoVencida = avisoVencida; }
    public LocalDateTime getActualizadoEn() { return actualizadoEn; }
    public Long getVersion() { return version; }
    public int getTotalComentarios() { return totalComentarios; }
    public int getTotalEvidencias() { return totalEvidencias; }
}

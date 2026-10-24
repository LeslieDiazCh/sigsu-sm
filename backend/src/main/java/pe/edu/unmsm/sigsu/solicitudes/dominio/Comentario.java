package pe.edu.unmsm.sigsu.solicitudes.dominio;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/** Comentario público (lo ve el solicitante) o interno (solo técnico y supervisor). */
@Entity
@Table(name = "comentario")
public class Comentario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "solicitud_id")
    private Solicitud solicitud;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "autor_id")
    private Usuario autor;

    private String texto;
    private boolean interno;
    private LocalDateTime fecha;

    protected Comentario() {
    }

    public Comentario(Solicitud solicitud, Usuario autor, String texto, boolean interno, LocalDateTime fecha) {
        this.solicitud = solicitud;
        this.autor = autor;
        this.texto = texto;
        this.interno = interno;
        this.fecha = fecha;
    }

    public Long getId() { return id; }
    public Solicitud getSolicitud() { return solicitud; }
    public Usuario getAutor() { return autor; }
    public String getTexto() { return texto; }
    public boolean isInterno() { return interno; }
    public LocalDateTime getFecha() { return fecha; }
}

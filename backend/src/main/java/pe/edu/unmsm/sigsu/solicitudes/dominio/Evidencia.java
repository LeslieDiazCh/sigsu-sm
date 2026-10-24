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

/** Archivo adjunto (foto o PDF). Se guarda con nombre aleatorio; el nombre original solo se muestra. */
@Entity
@Table(name = "evidencia")
public class Evidencia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "solicitud_id")
    private Solicitud solicitud;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "autor_id")
    private Usuario autor;

    private String nombreOriginal;
    private String ruta;
    private String tipoContenido;
    private long tamano;
    private LocalDateTime fecha;

    protected Evidencia() {
    }

    public Evidencia(Solicitud solicitud, Usuario autor, String nombreOriginal, String ruta, String tipoContenido,
            long tamano, LocalDateTime fecha) {
        this.solicitud = solicitud;
        this.autor = autor;
        this.nombreOriginal = nombreOriginal;
        this.ruta = ruta;
        this.tipoContenido = tipoContenido;
        this.tamano = tamano;
        this.fecha = fecha;
    }

    public Long getId() { return id; }
    public Solicitud getSolicitud() { return solicitud; }
    public Usuario getAutor() { return autor; }
    public String getNombreOriginal() { return nombreOriginal; }
    public String getRuta() { return ruta; }
    public String getTipoContenido() { return tipoContenido; }
    public long getTamano() { return tamano; }
    public LocalDateTime getFecha() { return fecha; }
}

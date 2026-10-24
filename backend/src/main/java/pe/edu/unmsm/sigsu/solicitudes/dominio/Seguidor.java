package pe.edu.unmsm.sigsu.solicitudes.dominio;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** Usuario que sigue una solicitud ajena (por el aviso de posible duplicado) en vez de crear otra. */
@Entity
@Table(name = "seguidor")
public class Seguidor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long solicitudId;
    private Long usuarioId;
    private LocalDateTime desde;

    protected Seguidor() {
    }

    public Seguidor(Long solicitudId, Long usuarioId, LocalDateTime desde) {
        this.solicitudId = solicitudId;
        this.usuarioId = usuarioId;
        this.desde = desde;
    }

    public Long getId() { return id; }
    public Long getSolicitudId() { return solicitudId; }
    public Long getUsuarioId() { return usuarioId; }
    public LocalDateTime getDesde() { return desde; }
}

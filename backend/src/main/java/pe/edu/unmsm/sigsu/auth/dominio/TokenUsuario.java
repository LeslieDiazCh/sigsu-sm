package pe.edu.unmsm.sigsu.auth.dominio;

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

/** Token de un solo uso para verificar el correo o recuperar la contraseña. Solo se guarda su hash. */
@Entity
@Table(name = "token_usuario")
public class TokenUsuario {

    public enum Tipo {
        VERIFICACION,
        RECUPERACION
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @Enumerated(EnumType.STRING)
    private Tipo tipo;

    private String tokenHash;
    private LocalDateTime expiraEn;
    private LocalDateTime usadoEn;

    protected TokenUsuario() {
    }

    public TokenUsuario(Usuario usuario, Tipo tipo, String tokenHash, LocalDateTime expiraEn) {
        this.usuario = usuario;
        this.tipo = tipo;
        this.tokenHash = tokenHash;
        this.expiraEn = expiraEn;
    }

    public boolean esValido(LocalDateTime ahora) {
        return usadoEn == null && expiraEn.isAfter(ahora);
    }

    public Long getId() { return id; }
    public Usuario getUsuario() { return usuario; }
    public Tipo getTipo() { return tipo; }
    public LocalDateTime getExpiraEn() { return expiraEn; }
    public LocalDateTime getUsadoEn() { return usadoEn; }
    public void setUsadoEn(LocalDateTime usadoEn) { this.usadoEn = usadoEn; }
}

package pe.edu.unmsm.sigsu.usuarios.dominio;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;
import pe.edu.unmsm.sigsu.catalogos.dominio.Area;

@Entity
@Table(name = "usuario")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String correo;
    private String contrasenaHash;
    private String nombres;
    private String apellidos;

    @Enumerated(EnumType.STRING)
    private Rol rol;

    @Enumerated(EnumType.STRING)
    private TipoSolicitante tipoSolicitante;

    private String dependencia;
    private String telefono;
    private String avatarEstilo;
    private String avatarSemilla;
    private boolean avatarElegido;

    @Enumerated(EnumType.STRING)
    private EstadoCuenta estado;

    private boolean contrasenaTemporal;
    private int intentosFallidos;
    private LocalDateTime bloqueadoHasta;
    private LocalDateTime ultimoAcceso;
    private LocalDateTime creadoEn;

    /** Técnico: un área. Supervisor: una o varias. */
    @ManyToMany
    @JoinTable(name = "usuario_area",
            joinColumns = @JoinColumn(name = "usuario_id"),
            inverseJoinColumns = @JoinColumn(name = "area_id"))
    private Set<Area> areas = new HashSet<>();

    public String getNombreCompleto() {
        return nombres + " " + apellidos;
    }

    public boolean perteneceAArea(Long areaId) {
        return areas.stream().anyMatch(a -> a.getId().equals(areaId));
    }

    public boolean estaBloqueado(LocalDateTime ahora) {
        return bloqueadoHasta != null && bloqueadoHasta.isAfter(ahora);
    }

    public Long getId() { return id; }
    public String getCorreo() { return correo; }
    public void setCorreo(String correo) { this.correo = correo; }
    public String getContrasenaHash() { return contrasenaHash; }
    public void setContrasenaHash(String contrasenaHash) { this.contrasenaHash = contrasenaHash; }
    public String getNombres() { return nombres; }
    public void setNombres(String nombres) { this.nombres = nombres; }
    public String getApellidos() { return apellidos; }
    public void setApellidos(String apellidos) { this.apellidos = apellidos; }
    public Rol getRol() { return rol; }
    public void setRol(Rol rol) { this.rol = rol; }
    public TipoSolicitante getTipoSolicitante() { return tipoSolicitante; }
    public void setTipoSolicitante(TipoSolicitante tipoSolicitante) { this.tipoSolicitante = tipoSolicitante; }
    public String getDependencia() { return dependencia; }
    public void setDependencia(String dependencia) { this.dependencia = dependencia; }
    public String getTelefono() { return telefono; }
    public void setTelefono(String telefono) { this.telefono = telefono; }
    public String getAvatarEstilo() { return avatarEstilo; }
    public void setAvatarEstilo(String avatarEstilo) { this.avatarEstilo = avatarEstilo; }
    public String getAvatarSemilla() { return avatarSemilla; }
    public void setAvatarSemilla(String avatarSemilla) { this.avatarSemilla = avatarSemilla; }
    public boolean isAvatarElegido() { return avatarElegido; }
    public void setAvatarElegido(boolean avatarElegido) { this.avatarElegido = avatarElegido; }
    public EstadoCuenta getEstado() { return estado; }
    public void setEstado(EstadoCuenta estado) { this.estado = estado; }
    public boolean isContrasenaTemporal() { return contrasenaTemporal; }
    public void setContrasenaTemporal(boolean contrasenaTemporal) { this.contrasenaTemporal = contrasenaTemporal; }
    public int getIntentosFallidos() { return intentosFallidos; }
    public void setIntentosFallidos(int intentosFallidos) { this.intentosFallidos = intentosFallidos; }
    public LocalDateTime getBloqueadoHasta() { return bloqueadoHasta; }
    public void setBloqueadoHasta(LocalDateTime bloqueadoHasta) { this.bloqueadoHasta = bloqueadoHasta; }
    public LocalDateTime getUltimoAcceso() { return ultimoAcceso; }
    public void setUltimoAcceso(LocalDateTime ultimoAcceso) { this.ultimoAcceso = ultimoAcceso; }
    public LocalDateTime getCreadoEn() { return creadoEn; }
    public void setCreadoEn(LocalDateTime creadoEn) { this.creadoEn = creadoEn; }
    public Set<Area> getAreas() { return areas; }
}

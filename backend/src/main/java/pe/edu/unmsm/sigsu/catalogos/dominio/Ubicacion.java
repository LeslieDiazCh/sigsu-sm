package pe.edu.unmsm.sigsu.catalogos.dominio;

import java.util.ArrayDeque;
import java.util.Comparator;
import java.util.Deque;
import java.util.Locale;
import java.util.regex.Pattern;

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

/** Nodo del árbol de ubicaciones: sede → edificio → piso → ambiente. */
@Entity
@Table(name = "ubicacion")
public class Ubicacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "padre_id")
    private Ubicacion padre;

    @Enumerated(EnumType.STRING)
    private NivelUbicacion nivel;

    private String nombre;
    private boolean activo = true;

    private static final Pattern NUMERO = Pattern.compile("\\d+");

    /** Orden natural por nombre: "Laboratorio 2" va antes que "Laboratorio 10" (no orden alfabético puro). */
    public static final Comparator<Ubicacion> ORDEN_NATURAL = Comparator.comparing(
            u -> NUMERO.matcher(u.getNombre().toLowerCase(Locale.ROOT)).replaceAll(m -> "%09d".formatted(Long.parseLong(m.group()))));

    /** Ruta completa legible: "Ciudad Universitaria › FISI › Piso 2 › Aula 204". */
    public String ruta() {
        Deque<String> partes = new ArrayDeque<>();
        for (Ubicacion u = this; u != null; u = u.getPadre()) {
            partes.addFirst(u.getNombre());
        }
        return String.join(" › ", partes);
    }

    /** Versión corta para listas: "Aula 204 · Facultad de Ingeniería de Sistemas e Informática". */
    public String rutaCorta() {
        Ubicacion edificio = this;
        while (edificio != null && edificio.getNivel() != NivelUbicacion.EDIFICIO) {
            edificio = edificio.getPadre();
        }
        return edificio == null || edificio == this ? nombre : nombre + " · " + edificio.getNombre();
    }

    public Long getId() { return id; }
    public Ubicacion getPadre() { return padre; }
    public void setPadre(Ubicacion padre) { this.padre = padre; }
    public NivelUbicacion getNivel() { return nivel; }
    public void setNivel(NivelUbicacion nivel) { this.nivel = nivel; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public boolean isActivo() { return activo; }
    public void setActivo(boolean activo) { this.activo = activo; }
}

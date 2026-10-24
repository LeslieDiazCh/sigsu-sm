package pe.edu.unmsm.sigsu.catalogos.dominio;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** Cómo se muestra cada uno de los 6 estados fijos (nombre visible, descripción y color). */
@Entity
@Table(name = "estado_config")
public class EstadoConfig {

    @Id
    private String codigo;
    private String nombre;
    private String descripcion;
    private String color;
    private int orden;

    public String getCodigo() { return codigo; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public int getOrden() { return orden; }
}

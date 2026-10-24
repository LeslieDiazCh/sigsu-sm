package pe.edu.unmsm.sigsu.catalogos.dominio;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** Parámetros generales editables por el administrador (clave-valor). */
@Entity
@Table(name = "configuracion")
public class Configuracion {

    @Id
    private String clave;
    private String valor;
    private String descripcion;

    public String getClave() { return clave; }
    public String getValor() { return valor; }
    public void setValor(String valor) { this.valor = valor; }
    public String getDescripcion() { return descripcion; }
}

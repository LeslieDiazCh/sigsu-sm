package pe.edu.unmsm.sigsu.solicitudes.dominio;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** Correlativo anual del código SOL-AAAA-NNNNNN. Se lee con bloqueo para que nunca se repita. */
@Entity
@Table(name = "secuencia_codigo")
public class SecuenciaCodigo {

    @Id
    private Integer anio;
    private int ultimo;

    protected SecuenciaCodigo() {
    }

    public SecuenciaCodigo(Integer anio) {
        this.anio = anio;
        this.ultimo = 0;
    }

    public int siguiente() {
        return ++ultimo;
    }

    public Integer getAnio() { return anio; }
    public int getUltimo() { return ultimo; }
}

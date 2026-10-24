package pe.edu.unmsm.sigsu.solicitudes.aplicacion;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.unmsm.sigsu.solicitudes.datos.SecuenciaCodigoRepository;
import pe.edu.unmsm.sigsu.solicitudes.dominio.SecuenciaCodigo;

/** Genera el código único SOL-AAAA-NNNNNN (problema del enunciado: pérdida o duplicación de solicitudes). */
@Component
public class CodigoSolicitud {

    private final SecuenciaCodigoRepository secuencias;

    public CodigoSolicitud(SecuenciaCodigoRepository secuencias) {
        this.secuencias = secuencias;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public String siguiente(int anio) {
        SecuenciaCodigo sec = secuencias.bloquear(anio).orElseGet(() -> secuencias.saveAndFlush(new SecuenciaCodigo(anio)));
        return "SOL-%d-%06d".formatted(anio, sec.siguiente());
    }
}

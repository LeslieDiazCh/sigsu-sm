package pe.edu.unmsm.sigsu.auditoria.aplicacion;

import java.time.Clock;
import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import pe.edu.unmsm.sigsu.auditoria.datos.AuditoriaRepository;
import pe.edu.unmsm.sigsu.auditoria.dominio.Auditoria;

@Service
public class AuditoriaService {

    private final AuditoriaRepository repo;
    private final Clock reloj;

    public AuditoriaService(AuditoriaRepository repo, Clock reloj) {
        this.repo = repo;
        this.reloj = reloj;
    }

    /** Transacción propia: el registro queda aunque la operación que lo originó falle (por ejemplo, un login fallido). */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void registrar(Long usuarioId, String accion, String entidad, String entidadId, String detalle) {
        repo.save(new Auditoria(usuarioId, accion, entidad, entidadId,
                detalle == null ? null : detalle.substring(0, Math.min(detalle.length(), 1000)),
                ipActual(), LocalDateTime.now(reloj)));
    }

    private static String ipActual() {
        if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attrs) {
            return attrs.getRequest().getRemoteAddr();
        }
        return null;
    }
}

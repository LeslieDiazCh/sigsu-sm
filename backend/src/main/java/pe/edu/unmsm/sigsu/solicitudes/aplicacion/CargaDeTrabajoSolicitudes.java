package pe.edu.unmsm.sigsu.solicitudes.aplicacion;

import java.util.List;

import org.springframework.stereotype.Component;

import pe.edu.unmsm.sigsu.solicitudes.datos.SolicitudRepository;
import pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud;
import pe.edu.unmsm.sigsu.usuarios.aplicacion.CargaDeTrabajo;

@Component
public class CargaDeTrabajoSolicitudes implements CargaDeTrabajo {

    private final SolicitudRepository solicitudes;

    public CargaDeTrabajoSolicitudes(SolicitudRepository solicitudes) {
        this.solicitudes = solicitudes;
    }

    @Override
    public long abiertasDelTecnico(Long usuarioId) {
        return solicitudes.countByTecnicoIdAndEstadoIn(usuarioId, List.of(EstadoSolicitud.ASIGNADA, EstadoSolicitud.EN_ATENCION));
    }
}

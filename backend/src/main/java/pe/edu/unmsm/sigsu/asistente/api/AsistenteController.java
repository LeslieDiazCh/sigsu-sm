package pe.edu.unmsm.sigsu.asistente.api;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import pe.edu.unmsm.sigsu.asistente.api.AsistenteDtos.MensajeRequest;
import pe.edu.unmsm.sigsu.asistente.api.AsistenteDtos.RespuestaDto;
import pe.edu.unmsm.sigsu.asistente.aplicacion.AsistenteService;
import pe.edu.unmsm.sigsu.comun.seguridad.SesionActual;

/** C-07 Asistente (HU-40): responde preguntas con los datos que el usuario puede ver. Solo lectura. */
@RestController
@RequestMapping("/api/v1/asistente")
public class AsistenteController {

    private final AsistenteService asistente;
    private final SesionActual sesion;

    public AsistenteController(AsistenteService asistente, SesionActual sesion) {
        this.asistente = asistente;
        this.sesion = sesion;
    }

    @PostMapping("/mensajes")
    public RespuestaDto responder(@Valid @RequestBody MensajeRequest req) {
        return asistente.responder(req, sesion.obtener());
    }
}

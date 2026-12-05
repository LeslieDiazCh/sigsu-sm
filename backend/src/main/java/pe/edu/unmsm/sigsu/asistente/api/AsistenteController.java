package pe.edu.unmsm.sigsu.asistente.api;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import pe.edu.unmsm.sigsu.asistente.api.AsistenteDtos.ClasificarRequest;
import pe.edu.unmsm.sigsu.asistente.api.AsistenteDtos.MensajeRequest;
import pe.edu.unmsm.sigsu.asistente.api.AsistenteDtos.PropuestaDto;
import pe.edu.unmsm.sigsu.asistente.api.AsistenteDtos.RespuestaDto;
import pe.edu.unmsm.sigsu.asistente.aplicacion.AsistenteService;
import pe.edu.unmsm.sigsu.asistente.aplicacion.ClasificadorService;
import pe.edu.unmsm.sigsu.comun.seguridad.SesionActual;

/**
 * C-07 Asistente (HU-40): responde preguntas con los datos que el usuario puede ver. Solo lectura.
 * HU-42: propone cómo llenar una solicitud a partir de un texto libre; tampoco registra nada.
 */
@RestController
@RequestMapping("/api/v1/asistente")
public class AsistenteController {

    private final AsistenteService asistente;
    private final ClasificadorService clasificador;
    private final SesionActual sesion;

    public AsistenteController(AsistenteService asistente, ClasificadorService clasificador, SesionActual sesion) {
        this.asistente = asistente;
        this.clasificador = clasificador;
        this.sesion = sesion;
    }

    @PostMapping("/mensajes")
    public RespuestaDto responder(@Valid @RequestBody MensajeRequest req) {
        return asistente.responder(req, sesion.obtener());
    }

    @PostMapping("/clasificar")
    public PropuestaDto clasificar(@Valid @RequestBody ClasificarRequest req) {
        return clasificador.clasificar(req.texto(), sesion.obtener());
    }
}

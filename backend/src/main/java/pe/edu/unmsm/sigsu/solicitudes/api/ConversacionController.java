package pe.edu.unmsm.sigsu.solicitudes.api;

import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.Valid;
import pe.edu.unmsm.sigsu.comun.seguridad.SesionActual;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.ComentarioDto;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.ComentarioRequest;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.EvidenciaDto;
import pe.edu.unmsm.sigsu.solicitudes.aplicacion.ConversacionService;

@RestController
@RequestMapping("/api/v1")
public class ConversacionController {

    private final ConversacionService servicio;
    private final SesionActual sesion;

    public ConversacionController(ConversacionService servicio, SesionActual sesion) {
        this.servicio = servicio;
        this.sesion = sesion;
    }

    @PostMapping("/solicitudes/{codigo}/comentarios")
    public ResponseEntity<ComentarioDto> comentar(@PathVariable String codigo, @Valid @RequestBody ComentarioRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servicio.comentar(codigo, req, sesion.obtener()));
    }

    @PostMapping(path = "/solicitudes/{codigo}/evidencias", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<EvidenciaDto> adjuntar(@PathVariable String codigo, @RequestParam("archivo") MultipartFile archivo) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servicio.adjuntar(codigo, archivo, sesion.obtener()));
    }

    /** Solo quien puede ver la solicitud descarga sus evidencias. */
    @GetMapping("/evidencias/{id}")
    public ResponseEntity<org.springframework.core.io.Resource> descargar(@PathVariable Long id) {
        var archivo = servicio.descargar(id, sesion.obtener());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(archivo.tipo()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.inline().filename(archivo.nombre(), java.nio.charset.StandardCharsets.UTF_8).build().toString())
                .header("X-Content-Type-Options", "nosniff")
                .body(archivo.recurso());
    }
}

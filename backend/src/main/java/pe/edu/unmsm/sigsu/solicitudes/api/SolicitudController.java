package pe.edu.unmsm.sigsu.solicitudes.api;

import java.net.URI;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import pe.edu.unmsm.sigsu.comun.seguridad.SesionActual;
import pe.edu.unmsm.sigsu.comun.web.Pagina;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.CambioPrioridadRequest;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.DuplicadoDto;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.ReasignarRequest;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.RegistrarSolicitudRequest;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.ResumenSolicitanteDto;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.SolicitudDetalle;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.SolicitudResumen;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.TecnicoCargaDto;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.TransicionRequest;
import pe.edu.unmsm.sigsu.solicitudes.aplicacion.ConversacionService;
import pe.edu.unmsm.sigsu.solicitudes.aplicacion.FiltroSolicitudes;
import pe.edu.unmsm.sigsu.solicitudes.aplicacion.GestionService;
import pe.edu.unmsm.sigsu.solicitudes.aplicacion.SolicitudService;
import pe.edu.unmsm.sigsu.solicitudes.aplicacion.TransicionService;
import pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud;

@RestController
@RequestMapping("/api/v1")
public class SolicitudController {

    /** Órdenes permitidos (lista blanca: el cliente no puede ordenar por cualquier columna). */
    private static final Map<String, Sort> ORDENES = Map.of(
            "recientes", Sort.by(Sort.Direction.DESC, "actualizadoEn"),
            "limite", Sort.by(Sort.Direction.ASC, "fechaLimite"),
            "antiguas", Sort.by(Sort.Direction.ASC, "fechaRegistro"),
            "registro", Sort.by(Sort.Direction.DESC, "fechaRegistro"));

    private final SolicitudService solicitudes;
    private final TransicionService transiciones;
    private final GestionService gestion;
    private final ConversacionService conversacion;
    private final SesionActual sesion;

    public SolicitudController(SolicitudService solicitudes, TransicionService transiciones, GestionService gestion,
            ConversacionService conversacion, SesionActual sesion) {
        this.solicitudes = solicitudes;
        this.transiciones = transiciones;
        this.gestion = gestion;
        this.conversacion = conversacion;
        this.sesion = sesion;
    }

    @GetMapping("/solicitudes")
    public Pagina<SolicitudResumen> listar(
            @RequestParam(required = false) String vista,
            @RequestParam(required = false) List<EstadoSolicitud> estado,
            @RequestParam(required = false) Long categoriaId,
            @RequestParam(required = false) Long prioridadId,
            @RequestParam(required = false) Long tecnicoId,
            @RequestParam(required = false) Long areaId,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Boolean vencidas,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta,
            @RequestParam(defaultValue = "recientes") String orden,
            @RequestParam(defaultValue = "0") int pagina,
            @RequestParam(defaultValue = "10") int tamano) {
        var filtro = new FiltroSolicitudes(vista, estado, categoriaId, prioridadId, tecnicoId, areaId, q, vencidas, desde, hasta);
        var pageable = PageRequest.of(Math.max(0, pagina), Math.min(Math.max(1, tamano), 100),
                ORDENES.getOrDefault(orden, ORDENES.get("recientes")).and(Sort.by("id")));
        return solicitudes.listar(filtro, pageable, sesion.obtener());
    }

    @PostMapping("/solicitudes")
    public ResponseEntity<SolicitudDetalle> registrar(@Valid @RequestBody RegistrarSolicitudRequest req) {
        String codigo = solicitudes.registrar(req, sesion.obtener());
        return ResponseEntity.created(URI.create("/api/v1/solicitudes/" + codigo))
                .body(solicitudes.detalle(codigo, sesion.obtener()));
    }

    @GetMapping("/solicitudes/resumen")
    public ResumenSolicitanteDto resumen() {
        return solicitudes.resumenSolicitante(sesion.obtener());
    }

    @GetMapping("/solicitudes/posibles-duplicados")
    public List<DuplicadoDto> duplicados(@RequestParam Long ubicacionId, @RequestParam Long categoriaId) {
        return solicitudes.posiblesDuplicados(ubicacionId, categoriaId, sesion.obtener());
    }

    @GetMapping("/solicitudes/{codigo}")
    public SolicitudDetalle detalle(@PathVariable String codigo) {
        return solicitudes.detalle(codigo, sesion.obtener());
    }

    /** Mueve la solicitud de estado. Devuelve el detalle actualizado. */
    @PostMapping("/solicitudes/{codigo}/transiciones")
    public SolicitudDetalle transicion(@PathVariable String codigo, @Valid @RequestBody TransicionRequest req) {
        transiciones.aplicar(codigo, req, sesion.obtener());
        return solicitudes.detalle(codigo, sesion.obtener());
    }

    @PatchMapping("/solicitudes/{codigo}/prioridad")
    public SolicitudDetalle cambiarPrioridad(@PathVariable String codigo, @Valid @RequestBody CambioPrioridadRequest req) {
        gestion.cambiarPrioridad(codigo, req, sesion.obtener());
        return solicitudes.detalle(codigo, sesion.obtener());
    }

    @PatchMapping("/solicitudes/{codigo}/tecnico")
    public SolicitudDetalle reasignar(@PathVariable String codigo, @Valid @RequestBody ReasignarRequest req) {
        gestion.reasignar(codigo, req, sesion.obtener());
        return solicitudes.detalle(codigo, sesion.obtener());
    }

    @PostMapping("/solicitudes/{codigo}/seguidores")
    public ResponseEntity<Void> seguir(@PathVariable String codigo) {
        conversacion.seguir(codigo, sesion.obtener());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/solicitudes/{codigo}/seguidores")
    public ResponseEntity<Void> dejarDeSeguir(@PathVariable String codigo) {
        conversacion.dejarDeSeguir(codigo, sesion.obtener());
        return ResponseEntity.noContent().build();
    }

    /** U-03: técnicos del área con su carga actual (D4). */
    @GetMapping("/gestion/tecnicos")
    public List<TecnicoCargaDto> tecnicos(@RequestParam Long areaId) {
        return gestion.tecnicosConCarga(areaId, sesion.obtener());
    }
}

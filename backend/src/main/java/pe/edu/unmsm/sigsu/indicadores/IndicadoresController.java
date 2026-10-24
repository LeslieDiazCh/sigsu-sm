package pe.edu.unmsm.sigsu.indicadores;

import java.time.LocalDate;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import pe.edu.unmsm.sigsu.comun.seguridad.SesionActual;
import pe.edu.unmsm.sigsu.usuarios.dominio.TipoSolicitante;

@RestController
@RequestMapping("/api/v1/indicadores")
public class IndicadoresController {

    private final IndicadoresService servicio;
    private final SesionActual sesion;

    public IndicadoresController(IndicadoresService servicio, SesionActual sesion) {
        this.servicio = servicio;
        this.sesion = sesion;
    }

    @GetMapping
    public IndicadoresService.Indicadores obtener(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta,
            @RequestParam(required = false) Long areaId,
            @RequestParam(required = false) Long categoriaId,
            @RequestParam(required = false) TipoSolicitante tipoSolicitante) {
        return servicio.calcular(desde, hasta, areaId, categoriaId, tipoSolicitante, sesion.obtener());
    }
}

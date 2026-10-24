package pe.edu.unmsm.sigsu.indicadores;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.OptionalDouble;
import java.util.TreeMap;
import java.util.function.Predicate;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.unmsm.sigsu.comun.error.ApiException;
import pe.edu.unmsm.sigsu.comun.seguridad.UsuarioActual;
import pe.edu.unmsm.sigsu.solicitudes.aplicacion.AccesoSolicitudes;
import pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Solicitud;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.UsuarioResumen;
import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;
import pe.edu.unmsm.sigsu.usuarios.dominio.TipoSolicitante;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/**
 * U-01: los 9 indicadores del enunciado, calculados con las reglas documentadas en las specs:
 * fecha límite = registro + plazo; tiempo de atención = registro → última solución.
 */
@Service
@Transactional(readOnly = true)
public class IndicadoresService {

    public record Grupo(String nombre, String color, long cantidad) {
    }

    public record PuntoSerie(LocalDate semana, double horasPromedio, long atendidas) {
    }

    public record Responsable(UsuarioResumen tecnico, long pendientes, long atendidas, long vencidas, Double horasPromedio) {
    }

    public record Indicadores(LocalDate desde, LocalDate hasta, long registradas, long registradasPeriodoAnterior,
            long pendientes, long atendidas, List<Grupo> porCategoria, List<Grupo> porPrioridad,
            Double tiempoPromedioHoras, List<PuntoSerie> serieSemanal, Double porcentajeResueltas, long vencidas,
            List<Responsable> porResponsable, Double calificacionPromedio, long reaperturas, List<Grupo> porEstado) {
    }

    private final IndicadoresRepository repo;
    private final AccesoSolicitudes acceso;
    private final Clock reloj;

    public IndicadoresService(IndicadoresRepository repo, AccesoSolicitudes acceso, Clock reloj) {
        this.repo = repo;
        this.acceso = acceso;
        this.reloj = reloj;
    }

    public Indicadores calcular(LocalDate desde, LocalDate hasta, Long areaId, Long categoriaId,
            TipoSolicitante tipo, UsuarioActual actual) {
        Usuario u = acceso.usuario(actual);
        List<Long> areas;
        if (u.getRol() == Rol.ADMINISTRADOR) {
            areas = null;
        } else if (u.getRol() == Rol.SUPERVISOR) {
            areas = u.getAreas().stream().map(a -> a.getId()).toList();
        } else {
            throw ApiException.prohibido("El dashboard es para supervisores y administradores.");
        }
        if (areaId != null && areas != null && !areas.contains(areaId)) {
            throw ApiException.prohibido("No supervisas esa área.");
        }

        LocalDateTime ahora = LocalDateTime.now(reloj);
        LocalDate fin = hasta != null ? hasta : ahora.toLocalDate();
        LocalDate inicio = desde != null ? desde : fin.minusDays(29);
        if (inicio.isAfter(fin)) {
            throw ApiException.validacion("desde", "La fecha inicial no puede ser posterior a la final.");
        }
        LocalDateTime d = inicio.atStartOfDay();
        LocalDateTime h = fin.plusDays(1).atStartOfDay();
        long dias = Duration.between(d, h).toDays();
        LocalDateTime dAnterior = d.minusDays(dias);

        List<Solicitud> todas = (areas == null ? repo.todas() : repo.deAreas(areas.isEmpty() ? List.of(-1L) : areas)).stream()
                .filter(s -> areaId == null || s.getCategoria().getArea().getId().equals(areaId))
                .filter(s -> categoriaId == null || s.getCategoria().getId().equals(categoriaId))
                .filter(s -> tipo == null || tipo == s.getSolicitante().getTipoSolicitante())
                .toList();

        Predicate<LocalDateTime> enPeriodo = f -> f != null && !f.isBefore(d) && f.isBefore(h);
        List<Solicitud> registradas = todas.stream().filter(s -> enPeriodo.test(s.getFechaRegistro())).toList();
        long anteriores = todas.stream().filter(s -> !s.getFechaRegistro().isBefore(dAnterior) && s.getFechaRegistro().isBefore(d)).count();
        List<Solicitud> pendientes = todas.stream().filter(s -> s.getEstado().esPendiente()).toList();
        List<Solicitud> atendidas = todas.stream().filter(s -> enPeriodo.test(s.getFechaResolucion())).toList();

        List<Grupo> porCategoria = registradas.stream()
                .collect(Collectors.groupingBy(s -> s.getCategoria().getNombre(), Collectors.counting()))
                .entrySet().stream().sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .map(e -> new Grupo(e.getKey(), null, e.getValue())).toList();

        Map<String, Grupo> prioridades = new LinkedHashMap<>();
        pendientes.stream().sorted(Comparator.comparingInt(s -> s.getPrioridad().getOrden())).forEach(s -> prioridades.merge(
                s.getPrioridad().getNombre(), new Grupo(s.getPrioridad().getNombre(), s.getPrioridad().getColor(), 1),
                (a, b) -> new Grupo(a.nombre(), a.color(), a.cantidad() + 1)));

        Map<EstadoSolicitud, Long> estados = todas.stream().filter(s -> enPeriodo.test(s.getFechaRegistro()) || s.getEstado().esPendiente())
                .collect(Collectors.groupingBy(Solicitud::getEstado, () -> new java.util.EnumMap<>(EstadoSolicitud.class), Collectors.counting()));
        List<Grupo> porEstado = new ArrayList<>();
        for (EstadoSolicitud e : EstadoSolicitud.values()) {
            porEstado.add(new Grupo(e.name(), null, estados.getOrDefault(e, 0L)));
        }

        TreeMap<LocalDate, List<Double>> semanas = new TreeMap<>();
        for (Solicitud s : atendidas) {
            LocalDate semana = s.getFechaResolucion().toLocalDate().with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
            semanas.computeIfAbsent(semana, k -> new ArrayList<>()).add(horas(s));
        }
        List<PuntoSerie> serie = semanas.entrySet().stream()
                .map(e -> new PuntoSerie(e.getKey(), redondear(e.getValue().stream().mapToDouble(x -> x).average().orElse(0)), e.getValue().size()))
                .toList();

        long resueltasDelPeriodo = registradas.stream()
                .filter(s -> s.getEstado() == EstadoSolicitud.RESUELTA
                        || (s.getEstado() == EstadoSolicitud.CERRADA && s.getMotivoCierre() != null && s.getMotivoCierre().conSolucion()))
                .count();

        Map<Long, List<Solicitud>> porTecnico = todas.stream().filter(s -> s.getTecnico() != null)
                .collect(Collectors.groupingBy(s -> s.getTecnico().getId()));
        List<Responsable> responsables = porTecnico.values().stream().map(lista -> {
            Usuario t = lista.get(0).getTecnico();
            List<Solicitud> atendidasT = lista.stream().filter(s -> enPeriodo.test(s.getFechaResolucion())).toList();
            OptionalDouble prom = atendidasT.stream().mapToDouble(IndicadoresService::horas).average();
            return new Responsable(UsuarioResumen.de(t),
                    lista.stream().filter(s -> s.getEstado().esPendiente()).count(),
                    atendidasT.size(),
                    lista.stream().filter(s -> s.estaVencida(ahora)).count(),
                    prom.isPresent() ? redondear(prom.getAsDouble()) : null);
        }).sorted(Comparator.comparingLong(Responsable::pendientes).reversed()).toList();

        OptionalDouble promedio = atendidas.stream().mapToDouble(IndicadoresService::horas).average();
        OptionalDouble calif = todas.stream().filter(s -> enPeriodo.test(s.getFechaCierre()))
                .map(Solicitud::getCalificacion).filter(Objects::nonNull).mapToInt(Integer::intValue).average();

        return new Indicadores(inicio, fin, registradas.size(), anteriores, pendientes.size(), atendidas.size(),
                porCategoria, List.copyOf(prioridades.values()),
                promedio.isPresent() ? redondear(promedio.getAsDouble()) : null, serie,
                registradas.isEmpty() ? null : redondear(resueltasDelPeriodo * 100.0 / registradas.size()),
                pendientes.stream().filter(s -> s.estaVencida(ahora)).count(), responsables,
                calif.isPresent() ? redondear(calif.getAsDouble()) : null,
                registradas.stream().mapToLong(Solicitud::getReaperturas).sum(), porEstado);
    }

    private static double horas(Solicitud s) {
        return Duration.between(s.getFechaRegistro(), s.getFechaResolucion()).toMinutes() / 60.0;
    }

    private static double redondear(double v) {
        return Math.round(v * 10) / 10.0;
    }
}

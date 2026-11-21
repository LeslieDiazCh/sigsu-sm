package pe.edu.unmsm.sigsu.demo;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Random;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.unmsm.sigsu.catalogos.datos.CategoriaRepository;
import pe.edu.unmsm.sigsu.catalogos.datos.PrioridadRepository;
import pe.edu.unmsm.sigsu.catalogos.datos.UbicacionRepository;
import pe.edu.unmsm.sigsu.catalogos.dominio.Categoria;
import pe.edu.unmsm.sigsu.catalogos.dominio.NivelUbicacion;
import pe.edu.unmsm.sigsu.catalogos.dominio.Prioridad;
import pe.edu.unmsm.sigsu.catalogos.dominio.Ubicacion;
import pe.edu.unmsm.sigsu.demo.EscenariosDemo.Caso;
import pe.edu.unmsm.sigsu.demo.EscenariosDemo.Escenario;
import pe.edu.unmsm.sigsu.demo.EscenariosDemo.Lugar;
import pe.edu.unmsm.sigsu.notificaciones.datos.NotificacionRepository;
import pe.edu.unmsm.sigsu.notificaciones.dominio.Notificacion;
import pe.edu.unmsm.sigsu.solicitudes.aplicacion.CodigoSolicitud;
import pe.edu.unmsm.sigsu.solicitudes.datos.ComentarioRepository;
import pe.edu.unmsm.sigsu.solicitudes.datos.HistorialEstadoRepository;
import pe.edu.unmsm.sigsu.solicitudes.datos.SeguidorRepository;
import pe.edu.unmsm.sigsu.solicitudes.datos.SolicitudRepository;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Comentario;
import pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.HistorialEstado;
import pe.edu.unmsm.sigsu.solicitudes.dominio.MotivoCierre;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Seguidor;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Solicitud;
import pe.edu.unmsm.sigsu.usuarios.datos.UsuarioRepository;
import pe.edu.unmsm.sigsu.usuarios.dominio.EstadoCuenta;
import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;
import pe.edu.unmsm.sigsu.usuarios.dominio.TipoSolicitante;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/**
 * Solicitudes de demostración coherentes (perfiles "dev" y "demo"): unas 12 semanas de historial cerrado y calificado
 * más un lote "de hoy" en todos los estados, con comentarios, urgencias asignadas solas, avisos y vencimientos.
 * Todas las fechas se calculan desde el momento de la carga, así que los datos siempre se ven actuales.
 *
 * Se ejecuta si la base no tiene solicitudes. Para volver a generarlas (borrando las anteriores) se define
 * APP_DEMO_REGENERAR con un valor nuevo (por ejemplo, la fecha): se aplica una sola vez por valor y queda en la auditoría.
 * Escribe directo en la base, así que no envía correos.
 */
@Component
@Profile({ "dev", "demo" })
@Order(2)
public class SolicitudesDemo implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(SolicitudesDemo.class);
    private static final String ACCION_AUDITORIA = "DEMO_REGENERADA";
    private static final DateTimeFormatter FECHA = DateTimeFormatter.ofPattern("dd/MM HH:mm");
    private static final int DIAS_HISTORIAL = 84;
    private static final int HISTORICAS = 125;
    private static final int PORCENTAJE_POR_VENCER = 20;

    private final SolicitudRepository solicitudes;
    private final HistorialEstadoRepository historial;
    private final ComentarioRepository comentarios;
    private final SeguidorRepository seguidores;
    private final NotificacionRepository notificaciones;
    private final CategoriaRepository categorias;
    private final PrioridadRepository prioridades;
    private final UbicacionRepository ubicaciones;
    private final UsuarioRepository usuarios;
    private final CodigoSolicitud codigos;
    private final JdbcTemplate jdbc;
    private final Clock reloj;
    private final String regenerar;

    // Estado de una carga
    private Random r;
    private LocalDateTime ahora;
    private Map<String, Categoria> categoriaPorNombre;
    private Map<Lugar, List<Ubicacion>> ambientes;
    private Map<Long, List<Usuario>> tecnicosPorArea;
    private Map<Long, List<Usuario>> supervisoresPorArea;
    private List<Usuario> solicitantes;
    private List<Usuario> docentes;
    private Prioridad alta;
    private Prioridad urgente;
    private int turnoSolicitante;

    public SolicitudesDemo(SolicitudRepository solicitudes, HistorialEstadoRepository historial,
            ComentarioRepository comentarios, SeguidorRepository seguidores, NotificacionRepository notificaciones,
            CategoriaRepository categorias, PrioridadRepository prioridades, UbicacionRepository ubicaciones,
            UsuarioRepository usuarios, CodigoSolicitud codigos, JdbcTemplate jdbc, Clock reloj,
            @Value("${APP_DEMO_REGENERAR:}") String regenerar) {
        this.solicitudes = solicitudes;
        this.historial = historial;
        this.comentarios = comentarios;
        this.seguidores = seguidores;
        this.notificaciones = notificaciones;
        this.categorias = categorias;
        this.prioridades = prioridades;
        this.ubicaciones = ubicaciones;
        this.usuarios = usuarios;
        this.codigos = codigos;
        this.jdbc = jdbc;
        this.reloj = reloj;
        this.regenerar = regenerar == null ? "" : regenerar.strip();
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        boolean vacia = solicitudes.count() <= 1;
        boolean pedida = !regenerar.isEmpty() && jdbc.queryForObject(
                "SELECT COUNT(*) FROM auditoria WHERE accion = ? AND detalle = ?", Integer.class, ACCION_AUDITORIA, regenerar) == 0;
        if (!vacia && !pedida) {
            return;
        }
        if (!prepararCatalogos()) {
            log.info("Faltan cuentas o catálogos para generar solicitudes de demostración.");
            return;
        }
        if (!vacia) {
            borrarSolicitudes();
        }
        int creadas = generar();
        if (pedida) {
            // En la misma transacción: si la carga falla, la marca tampoco queda y se reintenta al reiniciar.
            jdbc.update("INSERT INTO auditoria (accion, entidad, detalle, fecha) VALUES (?, 'solicitud', ?, ?)",
                    ACCION_AUDITORIA, regenerar, ahora);
        }
        log.info("Se generaron {} solicitudes de demostración.", creadas);
    }

    // ------------------------------------------------------------------ preparación

    private boolean prepararCatalogos() {
        r = new Random(20261121L);
        ahora = LocalDateTime.now(reloj);
        turnoSolicitante = 0;
        categoriaPorNombre = new HashMap<>();
        categorias.findByActivoTrueOrderByNombre().forEach(c -> categoriaPorNombre.put(c.getNombre(), c));
        alta = prioridades.findByCodigo("ALTA").orElse(null);
        urgente = prioridades.findByCodigo("URGENTE").filter(Prioridad::isActivo).orElse(null);

        ambientes = new EnumMap<>(Lugar.class);
        for (Ubicacion u : ubicaciones.findAll()) {
            if (u.getNivel() != NivelUbicacion.AMBIENTE || !u.isActivo() || !u.ruta().contains("FISI")) {
                continue;
            }
            Lugar lugar = lugarDe(u.getNombre());
            if (lugar != null) {
                ambientes.computeIfAbsent(lugar, k -> new ArrayList<>()).add(u);
            }
        }
        ambientes.values().forEach(l -> l.sort(Comparator.comparing(Ubicacion::getId)));

        List<Usuario> activos = usuarios.findAll().stream().filter(u -> u.getEstado() == EstadoCuenta.ACTIVO)
                .sorted(Comparator.comparing(Usuario::getId)).toList();
        solicitantes = activos.stream().filter(u -> u.getRol() == Rol.SOLICITANTE).toList();
        docentes = solicitantes.stream().filter(u -> u.getTipoSolicitante() == TipoSolicitante.DOCENTE).toList();
        tecnicosPorArea = new HashMap<>();
        supervisoresPorArea = new HashMap<>();
        for (Categoria c : categoriaPorNombre.values()) {
            Long area = c.getArea().getId();
            tecnicosPorArea.computeIfAbsent(area, a -> usuarios.findByRolAndArea(Rol.TECNICO, a, EstadoCuenta.ACTIVO));
            supervisoresPorArea.computeIfAbsent(area, a -> usuarios.findByRolAndArea(Rol.SUPERVISOR, a, EstadoCuenta.ACTIVO));
        }
        return !solicitantes.isEmpty() && !ambientes.isEmpty() && alta != null;
    }

    private static Lugar lugarDe(String nombre) {
        String n = nombre.toLowerCase(Locale.ROOT);
        for (Lugar l : List.of(Lugar.SSHH, Lugar.AUDITORIO, Lugar.COMUN, Lugar.LABORATORIO, Lugar.AULA, Lugar.OFICINA)) {
            if (EscenariosDemo.PISTAS.get(l).stream().anyMatch(n::contains)) {
                return l;
            }
        }
        return null;
    }

    /** Borra las solicitudes y todo lo que cuelga de ellas. Las cuentas, los catálogos y la auditoría se conservan. */
    private void borrarSolicitudes() {
        jdbc.update("DELETE a FROM archivo a JOIN evidencia e ON e.ruta = a.ruta");
        for (String tabla : List.of("evidencia", "comentario", "historial_estado", "seguidor", "notificacion")) {
            jdbc.update("DELETE FROM " + tabla);
        }
        jdbc.update("UPDATE solicitud SET duplicada_de_id = NULL");
        jdbc.update("DELETE FROM solicitud");
        jdbc.update("DELETE FROM secuencia_codigo");
        log.info("Se borraron las solicitudes anteriores para regenerar la demostración.");
    }

    // ------------------------------------------------------------------ plan

    /** Lo que se quiere mostrar de una solicitud: su estado final y cuánto tiempo lleva (o duró). */
    private enum Meta { REGISTRADA, EN_EVALUACION, ASIGNADA, EN_ATENCION, RESUELTA, CONFIRMADA, AUTOMATICA, IMPROCEDENTE }

    private record Plan(Escenario escenario, Caso caso, Categoria categoria, Ubicacion ambiente, boolean impide, Meta meta,
            LocalDateTime registro, double fraccionPlazo, boolean reabierta) {
    }

    private int generar() {
        List<Plan> planes = new ArrayList<>();
        // Historial: cerradas en las últimas 12 semanas (algunas tarde, algunas reabiertas o improcedentes).
        for (int i = 0; i < HISTORICAS; i++) {
            Escenario e = escenarioAlAzar();
            double x = r.nextDouble();
            Meta meta = x < 0.86 ? Meta.CONFIRMADA : x < 0.95 ? Meta.AUTOMATICA : Meta.IMPROCEDENTE;
            boolean tarde = r.nextDouble() < 0.18;
            double fraccion = tarde ? 1.05 + r.nextDouble() * 0.9 : 0.12 + r.nextDouble() * 0.78;
            LocalDateTime registro = horarioDeClases(ahora.minusDays(4 + r.nextInt(DIAS_HISTORIAL - 4))
                    .withHour(7 + r.nextInt(13)).withMinute(r.nextInt(60)));
            Plan p = plan(e, meta, registro, fraccion, meta == Meta.CONFIRMADA && r.nextDouble() < 0.1);
            if (p == null) {
                continue;
            }
            // Una cerrada necesita su atención, la confirmación (o 3 días hábiles) y un margen antes de "ahora".
            long necesario = (long) (plazoHoras(p) * 60 * fraccion) + 60L * 24 * 6;
            if (p.registro().plusMinutes(necesario).isAfter(ahora)) {
                LocalDateTime antes = horarioDeClases(ahora.minusMinutes(necesario + r.nextInt(60 * 24 * 5)));
                p = new Plan(p.escenario(), p.caso(), p.categoria(), p.ambiente(), p.impide(), p.meta(), antes,
                        p.fraccionPlazo(), p.reabierta());
            }
            planes.add(p);
        }
        // Lote "de hoy": el estado y el tiempo transcurrido se eligen para mostrar cada situación.
        actuales(planes, Meta.REGISTRADA, 4, 0.05, 0.35);
        actuales(planes, Meta.EN_EVALUACION, 3, 0.1, 0.45);
        actuales(planes, Meta.ASIGNADA, 4, 0.2, 0.55);
        actuales(planes, Meta.EN_ATENCION, 6, 0.3, 0.75);
        actuales(planes, Meta.EN_ATENCION, 2, 0.83, 0.95);   // por vencer
        actuales(planes, Meta.EN_ATENCION, 2, 1.1, 1.6);     // vencidas
        actuales(planes, Meta.ASIGNADA, 1, 1.05, 1.3);       // vencida sin empezar
        actuales(planes, Meta.RESUELTA, 5, 0.4, 0.9);
        actuales(planes, Meta.CONFIRMADA, 4, 0.3, 0.8);      // cerradas hoy o ayer
        urgenciasDeHoy(planes);

        planes.sort(Comparator.comparing(Plan::registro));
        int n = 0;
        List<Solicitud> abiertas = new ArrayList<>();
        for (Plan p : planes) {
            Solicitud s = crear(p);
            if (s != null) {
                n++;
                if (s.getEstado().esPendiente() || s.getEstado() == EstadoSolicitud.RESUELTA) {
                    abiertas.add(s);
                }
            }
        }
        seguidoresDeEjemplo(abiertas);
        return n;
    }

    /** Solicitudes abiertas cuyo tiempo transcurrido es una fracción del plazo (más de 1 = vencida). */
    private void actuales(List<Plan> planes, Meta meta, int cantidad, double desde, double hasta) {
        for (int i = 0; i < cantidad; i++) {
            Escenario e = escenarioAlAzar();
            double fraccion = desde + r.nextDouble() * (hasta - desde);
            Plan base = plan(e, meta, ahora, fraccion, false);
            if (base == null) {
                continue;
            }
            long minutos = Math.max(8, (long) (plazoHoras(base) * 60 * fraccion));
            if (meta == Meta.CONFIRMADA || meta == Meta.RESUELTA) {
                minutos += 60 + r.nextInt(600);
            }
            planes.add(new Plan(e, base.caso(), base.categoria(), base.ambiente(), base.impide(), meta,
                    ahora.minusMinutes(minutos), fraccion, false));
        }
    }

    /** Fallas que detienen una clase registradas hace minutos: Urgente y asignadas solas (HU-41). */
    private void urgenciasDeHoy(List<Plan> planes) {
        if (urgente == null) {
            return;
        }
        String[][] casos = { { "Proyector y multimedia", "ASIGNADA", "12" }, { "Red e Internet", "EN_ATENCION", "40" },
                { "Agua y gasfitería", "RESUELTA", "95" }, { "Electricidad e iluminación", "ASIGNADA", "25" } };
        for (String[] c : casos) {
            Escenario e = EscenariosDemo.ESCENARIOS.stream().filter(x -> x.categoria().equals(c[0])).findFirst().orElseThrow();
            Categoria cat = categoriaPorNombre.get(c[0]);
            if (cat == null || prioridad(cat, true) != urgente) {
                continue;
            }
            Caso caso = e.casos().stream().filter(Caso::claseEnCurso).findFirst().orElse(e.casos().get(0));
            Ubicacion amb = ambiente(caso);
            if (amb == null) {
                continue;
            }
            planes.add(new Plan(e, caso, cat, amb, true, Meta.valueOf(c[1]), ahora.minusMinutes(Long.parseLong(c[2])),
                    0, false));
        }
    }

    private Plan plan(Escenario e, Meta meta, LocalDateTime registro, double fraccion, boolean reabierta) {
        Categoria c = categoriaPorNombre.get(e.categoria());
        if (c == null) {
            return null;
        }
        Caso caso = e.casos().get(r.nextInt(e.casos().size()));
        Ubicacion amb = ambiente(caso);
        if (amb == null) {
            return null;
        }
        boolean impide = caso.claseEnCurso() ? r.nextDouble() < 0.4 : r.nextDouble() < e.probabilidadImpide() * 0.25;
        Meta m = meta == Meta.IMPROCEDENTE && !List.of("Reserva de ambientes", "Trámites y constancias", "Consulta administrativa")
                .contains(e.categoria()) ? Meta.CONFIRMADA : meta;
        return new Plan(e, caso, c, amb, impide, m, registro, fraccion, reabierta);
    }

    private Escenario escenarioAlAzar() {
        int total = EscenariosDemo.ESCENARIOS.stream().mapToInt(Escenario::peso).sum();
        int x = r.nextInt(total);
        for (Escenario e : EscenariosDemo.ESCENARIOS) {
            x -= e.peso();
            if (x < 0) {
                return e;
            }
        }
        return EscenariosDemo.ESCENARIOS.get(0);
    }

    private Ubicacion ambiente(Caso caso) {
        List<Ubicacion> opciones = caso.lugares().stream().flatMap(l -> ambientes.getOrDefault(l, List.of()).stream()).toList();
        return opciones.isEmpty() ? null : opciones.get(r.nextInt(opciones.size()));
    }

    /** La misma regla D6 del registro: si impide usar el ambiente, sube un nivel (Alta pasa a Urgente). */
    private Prioridad prioridad(Categoria c, boolean impide) {
        if (!impide) {
            return c.getPrioridad();
        }
        boolean yaEsAlta = List.of("ALTA", "URGENTE").contains(c.getPrioridad().getCodigo());
        return yaEsAlta && urgente != null ? urgente : alta;
    }

    private double plazoHoras(Plan p) {
        return prioridad(p.categoria(), p.impide()).getPlazoHoras();
    }

    // ------------------------------------------------------------------ creación

    private Solicitud crear(Plan p) {
        Long area = p.categoria().getArea().getId();
        List<Usuario> tecnicos = tecnicosPorArea.getOrDefault(area, List.of());
        List<Usuario> supervisores = supervisoresPorArea.getOrDefault(area, List.of());
        boolean requiereTecnico = p.meta() != Meta.REGISTRADA && p.meta() != Meta.EN_EVALUACION && p.meta() != Meta.IMPROCEDENTE;
        if (supervisores.isEmpty() || (requiereTecnico && tecnicos.isEmpty())) {
            return null;
        }
        Usuario solicitante = solicitante(p.caso());
        Usuario supervisor = supervisores.get(r.nextInt(supervisores.size()));
        Usuario tecnico = tecnicos.isEmpty() ? null : tecnicos.get(r.nextInt(tecnicos.size()));
        Prioridad prioridad = prioridad(p.categoria(), p.impide());
        boolean urgenteAuto = urgente != null && prioridad.getId().equals(urgente.getId()) && tecnico != null;

        LocalDateTime t = p.registro();
        Solicitud s = new Solicitud();
        s.setCodigo(codigos.siguiente(t.getYear()));
        s.setSolicitante(solicitante);
        s.setCategoria(p.categoria());
        s.setUbicacion(p.ambiente());
        s.setDescripcion(p.caso().descripcion());
        s.setImpideUso(p.impide());
        s.setEstado(EstadoSolicitud.REGISTRADA);
        s.setFechaRegistro(t);
        s.aplicarPrioridad(prioridad);
        s.tocar(t);
        solicitudes.save(s);
        Linea linea = new Linea(s, solicitante, supervisor, tecnico, supervisores);
        linea.paso("REGISTRAR", null, EstadoSolicitud.REGISTRADA, solicitante, null, t);
        linea.avisoRegistro(t, urgenteAuto);

        // Duración total que se va a mostrar: para las abiertas, hasta "ahora"; para las cerradas, hasta la solución.
        long totalMin = p.registro().isEqual(ahora) || p.registro().isAfter(ahora.minusMinutes(1))
                ? 0 : Duration.between(p.registro(), ahora).toMinutes();
        boolean abierta = switch (p.meta()) {
            case REGISTRADA, EN_EVALUACION, ASIGNADA, EN_ATENCION, RESUELTA -> true;
            default -> false;
        };
        long solucionMin = abierta ? totalMin : Math.max(20, (long) (prioridad.getPlazoHoras() * 60 * p.fraccionPlazo()));
        if ((p.meta() == Meta.CONFIRMADA || p.meta() == Meta.RESUELTA) && p.registro().isAfter(ahora.minusDays(2))) {
            solucionMin = Math.max(20, totalMin - 60 - r.nextInt(Math.max(1, (int) Math.min(totalMin / 3, 600))));
        }

        if (p.meta() == Meta.REGISTRADA) {
            return terminar(s, linea, p);
        }
        // Evaluación y asignación (o asignación automática de una urgencia).
        if (urgenteAuto) {
            s.setTecnico(tecnico);
            linea.paso("ASIGNAR_AUTOMATICO", EstadoSolicitud.REGISTRADA, EstadoSolicitud.ASIGNADA, null,
                    "Asignación automática por urgencia · Técnico: " + tecnico.getNombreCompleto() + " · Prioridad: "
                            + prioridad.getNombre(), t);
            linea.avisoAsignacion(t);
        } else {
            LocalDateTime te = t.plusMinutes(fraccion(solucionMin, 0.04, 0.1));
            linea.paso("EVALUAR", EstadoSolicitud.REGISTRADA, EstadoSolicitud.EN_EVALUACION, supervisor, null, te);
            if (p.meta() == Meta.EN_EVALUACION) {
                return terminar(s, linea, p);
            }
            LocalDateTime tc = te.plusMinutes(fraccion(solucionMin, 0.03, 0.08));
            if (p.meta() == Meta.IMPROCEDENTE) {
                String motivo = EscenariosDemo.IMPROCEDENTES.get(r.nextInt(EscenariosDemo.IMPROCEDENTES.size()));
                s.setMotivoCierre(MotivoCierre.IMPROCEDENTE);
                s.setDetalleCierre(motivo);
                s.setFechaCierre(tc);
                linea.paso("CERRAR", EstadoSolicitud.EN_EVALUACION, EstadoSolicitud.CERRADA, supervisor, motivo, tc);
                linea.aviso(solicitante, s.getCodigo() + " se cerró", motivo, tc);
                return terminar(s, linea, p);
            }
            s.setTecnico(tecnico);
            String indicaciones = r.nextDouble() < 0.3 ? "Coordinar el ingreso al ambiente con el personal de la oficina." : null;
            s.setIndicaciones(indicaciones);
            linea.paso("ASIGNAR", EstadoSolicitud.EN_EVALUACION, EstadoSolicitud.ASIGNADA, supervisor,
                    "Técnico: " + tecnico.getNombreCompleto() + " · Prioridad: " + prioridad.getNombre()
                            + (indicaciones == null ? "" : " · Indicaciones: " + indicaciones), tc);
            linea.avisoAsignacion(tc);
            t = tc;
        }
        if (p.meta() == Meta.ASIGNADA) {
            return terminar(s, linea, p);
        }
        LocalDateTime ti = t.plusMinutes(fraccion(solucionMin, 0.05, 0.15));
        linea.paso("INICIAR", EstadoSolicitud.ASIGNADA, EstadoSolicitud.EN_ATENCION, tecnico, null, ti);
        linea.aviso(solicitante, "Están atendiendo " + s.getCodigo(), "Un técnico ya está trabajando en tu solicitud.", ti);
        conversacion(p, linea, ti, p.registro().plusMinutes(solucionMin));
        if (p.meta() == Meta.EN_ATENCION) {
            return terminar(s, linea, p);
        }

        LocalDateTime tr = p.registro().plusMinutes(solucionMin);
        if (p.reabierta()) {
            LocalDateTime primera = ti.plusMinutes(Math.max(5, Duration.between(ti, tr).toMinutes() / 3));
            resolver(s, linea, p, primera);
            LocalDateTime rechazo = primera.plusMinutes(Math.max(5, Duration.between(primera, tr).toMinutes() / 3));
            String motivo = EscenariosDemo.MOTIVOS_RECHAZO.get(r.nextInt(EscenariosDemo.MOTIVOS_RECHAZO.size()));
            s.setReaperturas(1);
            linea.paso("RECHAZAR", EstadoSolicitud.RESUELTA, EstadoSolicitud.EN_ATENCION, solicitante, motivo, rechazo);
            linea.aviso(tecnico, "Reabrieron " + s.getCodigo(), "El solicitante indica: " + motivo, rechazo);
        }
        resolver(s, linea, p, tr);
        if (p.meta() == Meta.RESUELTA) {
            return terminar(s, linea, p);
        }

        if (p.meta() == Meta.AUTOMATICA) {
            LocalDateTime tcierre = sumarDiasHabiles(tr, 3).plusMinutes(10);
            if (tcierre.isAfter(ahora)) {
                tcierre = ahora.minusMinutes(5);
            }
            String detalle = "Cerrada automáticamente: pasaron 3 días hábiles sin respuesta del solicitante.";
            s.setMotivoCierre(MotivoCierre.AUTOMATICA);
            s.setDetalleCierre(detalle);
            s.setFechaCierre(tcierre);
            linea.paso("CIERRE_AUTOMATICO", EstadoSolicitud.RESUELTA, EstadoSolicitud.CERRADA, null, detalle, tcierre);
            return terminar(s, linea, p);
        }
        // CONFIRMADA: califica según si se atendió a tiempo.
        LocalDateTime tconf = tr.plusMinutes(20 + r.nextInt(60 * 20));
        if (tconf.isAfter(ahora)) {
            tconf = ahora.minusMinutes(1 + r.nextInt(5));
        }
        boolean aTiempo = !tr.isAfter(s.getFechaLimite());
        int nota = calificacion(aTiempo, p.reabierta());
        String queja = nota <= 2 ? EscenariosDemo.QUEJAS.get(r.nextInt(EscenariosDemo.QUEJAS.size())) : null;
        s.setCalificacion(nota);
        s.setComentarioCalificacion(queja);
        s.setMotivoCierre(MotivoCierre.CONFIRMADA);
        s.setDetalleCierre("El solicitante confirmó la solución.");
        s.setFechaCierre(tconf);
        linea.paso("CONFIRMAR", EstadoSolicitud.RESUELTA, EstadoSolicitud.CERRADA, solicitante,
                "Solución confirmada · Calificación: " + nota + "/5", tconf);
        linea.aviso(tecnico, s.getCodigo() + " se cerró", "El solicitante confirmó la solución.", tconf);
        return terminar(s, linea, p);
    }

    private void resolver(Solicitud s, Linea linea, Plan p, LocalDateTime t) {
        String nota = p.escenario().soluciones().get(r.nextInt(p.escenario().soluciones().size()));
        s.setNotaSolucion(nota);
        s.setFechaResolucion(t);
        linea.paso("RESOLVER", EstadoSolicitud.EN_ATENCION, EstadoSolicitud.RESUELTA, s.getTecnico(), nota, t);
        linea.aviso(s.getSolicitante(), "¿Se solucionó " + s.getCodigo() + "?",
                "El técnico registró la solución. Confírmala en los próximos 3 días hábiles.", t);
    }

    /** Comentarios públicos e internos mientras se atiende. */
    private void conversacion(Plan p, Linea linea, LocalDateTime desde, LocalDateTime hasta) {
        long rango = Duration.between(desde, hasta).toMinutes();
        if (rango < 6) {
            return;
        }
        Escenario e = p.escenario();
        boolean reciente = desde.isAfter(ahora.minusDays(10));
        if (!e.comentariosTecnico().isEmpty() && r.nextDouble() < (reciente ? 0.85 : 0.35)) {
            LocalDateTime t = desde.plusMinutes(1 + rango / 5);
            linea.comentar(linea.tecnico, e.comentariosTecnico().get(r.nextInt(e.comentariosTecnico().size())), false, t);
        }
        if (!e.comentariosSolicitante().isEmpty() && r.nextDouble() < (reciente ? 0.7 : 0.25)) {
            LocalDateTime t = desde.plusMinutes(2 + rango / 3);
            linea.comentar(linea.solicitante, e.comentariosSolicitante().get(r.nextInt(e.comentariosSolicitante().size())), false, t);
        }
        if (r.nextDouble() < (reciente ? 0.4 : 0.15)) {
            LocalDateTime t = desde.plusMinutes(3 + rango / 2);
            Usuario autor = r.nextBoolean() ? linea.tecnico : linea.supervisor;
            linea.comentar(autor, EscenariosDemo.INTERNOS.get(r.nextInt(EscenariosDemo.INTERNOS.size())), true, t);
        }
    }

    /** Ajusta los avisos de vencimiento ya "enviados" para que la tarea programada no los repita por correo. */
    private Solicitud terminar(Solicitud s, Linea linea, Plan p) {
        if (s.getEstado().esPendiente()) {
            if (s.estaVencida(ahora)) {
                s.setAvisoPorVencer(true);
                s.setAvisoVencida(true);
                String m = "Su fecha límite era el " + s.getFechaLimite().format(FECHA) + ".";
                LocalDateTime t = s.getFechaLimite().plusMinutes(3);
                if (s.getTecnico() != null) {
                    linea.aviso(s.getTecnico(), s.getCodigo() + " está vencida", m, t);
                }
                linea.supervisores.forEach(u -> linea.aviso(u, s.getCodigo() + " está vencida", m, t));
            } else if (s.estaPorVencer(ahora, PORCENTAJE_POR_VENCER)) {
                s.setAvisoPorVencer(true);
                long total = Duration.between(s.getFechaRegistro(), s.getFechaLimite()).toMinutes();
                LocalDateTime t = s.getFechaLimite().minusMinutes(total * PORCENTAJE_POR_VENCER / 100).plusMinutes(2);
                Usuario destino = s.getTecnico() != null ? s.getTecnico() : linea.supervisor;
                linea.aviso(destino, s.getCodigo() + " está por vencer",
                        "Vence el " + s.getFechaLimite().format(FECHA) + ". Atiéndela antes de esa fecha.", t);
            }
        }
        solicitudes.save(s);
        return s;
    }

    /** Algunos solicitantes siguen solicitudes ajenas (vista "Que sigo"). */
    private void seguidoresDeEjemplo(List<Solicitud> abiertas) {
        int puestos = 0;
        for (Solicitud s : abiertas) {
            if (puestos >= 4 || solicitantes.size() < 2) {
                return;
            }
            Usuario otro = solicitantes.get((solicitantes.indexOf(s.getSolicitante()) + 1) % solicitantes.size());
            if (!otro.getId().equals(s.getSolicitante().getId()) && r.nextBoolean()) {
                seguidores.save(new Seguidor(s.getId(), otro.getId(), s.getFechaRegistro().plusMinutes(30)));
                puestos++;
            }
        }
    }

    // ------------------------------------------------------------------ utilidades

    private Usuario solicitante(Caso caso) {
        if (caso.claseEnCurso() && !docentes.isEmpty() && r.nextDouble() < 0.75) {
            return docentes.get(r.nextInt(docentes.size()));
        }
        return solicitantes.get(turnoSolicitante++ % solicitantes.size());
    }

    private long fraccion(long total, double desde, double hasta) {
        return Math.max(1, (long) (total * (desde + r.nextDouble() * (hasta - desde))));
    }

    private int calificacion(boolean aTiempo, boolean reabierta) {
        double x = r.nextDouble() + (aTiempo ? 0 : 0.35) + (reabierta ? 0.25 : 0);
        return x < 0.45 ? 5 : x < 0.75 ? 4 : x < 0.9 ? 3 : x < 1.05 ? 2 : 1;
    }

    /** Las solicitudes se registran en horario de clases: lunes a sábado, de 7 a 20 h. */
    private static LocalDateTime horarioDeClases(LocalDateTime t) {
        LocalDateTime x = t.getDayOfWeek() == DayOfWeek.SUNDAY ? t.minusDays(1) : t;
        if (x.getHour() < 7) {
            x = x.withHour(8);
        } else if (x.getHour() >= 20) {
            x = x.withHour(18);
        }
        return x;
    }

    private static LocalDateTime sumarDiasHabiles(LocalDateTime desde, int dias) {
        LocalDateTime f = desde;
        int restantes = dias;
        while (restantes > 0) {
            f = f.plusDays(1);
            if (f.getDayOfWeek() != DayOfWeek.SATURDAY && f.getDayOfWeek() != DayOfWeek.SUNDAY) {
                restantes--;
            }
        }
        return f;
    }

    /** Historial, comentarios y avisos de una solicitud mientras se construye. */
    private final class Linea {
        final Solicitud s;
        final Usuario solicitante;
        final Usuario supervisor;
        final Usuario tecnico;
        final List<Usuario> supervisores;

        Linea(Solicitud s, Usuario solicitante, Usuario supervisor, Usuario tecnico, List<Usuario> supervisores) {
            this.s = s;
            this.solicitante = solicitante;
            this.supervisor = supervisor;
            this.tecnico = tecnico;
            this.supervisores = supervisores;
        }

        void paso(String accion, EstadoSolicitud desde, EstadoSolicitud hacia, Usuario u, String motivo, LocalDateTime t) {
            historial.save(new HistorialEstado(s, accion, desde, hacia, u, motivo, t));
            ultimaAccion = accion;
            s.setEstado(hacia);
            s.tocar(t);
        }

        void comentar(Usuario autor, String texto, boolean interno, LocalDateTime t) {
            if (autor == null || t.isAfter(ahora)) {
                return;
            }
            comentarios.save(new Comentario(s, autor, texto, interno, t));
            String titulo = "Nuevo comentario en " + s.getCodigo();
            String cuerpo = "Entra para leerlo y responder.";
            if (autor.getId().equals(solicitante.getId())) {
                aviso(tecnico, titulo, cuerpo, t);
            } else {
                if (!interno) {
                    aviso(solicitante, titulo, cuerpo, t);
                }
                if (tecnico != null && !tecnico.getId().equals(autor.getId())) {
                    aviso(tecnico, titulo, cuerpo, t);
                }
            }
        }

        void avisoRegistro(LocalDateTime t, boolean urgenteAuto) {
            String area = s.getCategoria().getArea().getNombre();
            if (urgenteAuto) {
                aviso(solicitante, "Registramos tu solicitud urgente " + s.getCodigo(), "Ya está a cargo de "
                        + tecnico.getNombreCompleto() + ", " + area + ". Plazo de atención: "
                        + s.getPrioridad().getPlazoHoras() + " h.", t);
                supervisores.forEach(u -> aviso(u, "Urgencia asignada automáticamente en " + area,
                        s.getCodigo() + " · " + s.getCategoria().getNombre() + " · a cargo de " + tecnico.getNombreCompleto(), t));
            } else {
                aviso(solicitante, "Registramos tu solicitud " + s.getCodigo(),
                        "Un supervisor de " + area + " la evaluará. Te avisaremos cada cambio.", t);
                supervisores.forEach(u -> aviso(u, "Nueva solicitud por evaluar en " + area,
                        s.getCodigo() + " · " + s.getCategoria().getNombre() + " · " + s.getUbicacion().rutaCorta(), t));
            }
        }

        void avisoAsignacion(LocalDateTime t) {
            aviso(tecnico, "Te asignaron " + s.getCodigo(), s.getPrioridad().getNombre() + " · vence "
                    + s.getFechaLimite().format(FECHA) + " · " + s.getUbicacion().rutaCorta(), t);
            if (!"ASIGNAR_AUTOMATICO".equals(ultimaAccion)) {
                aviso(solicitante, "Tu solicitud " + s.getCodigo() + " ya tiene responsable",
                        "Está a cargo de " + tecnico.getNombreCompleto() + ", " + s.getCategoria().getArea().getNombre() + ".", t);
            }
        }

        String ultimaAccion;

        /** Solo se guardan los avisos de las últimas 2 semanas; los de más de un día ya se leyeron. */
        void aviso(Usuario u, String titulo, String mensaje, LocalDateTime t) {
            if (u == null || t.isAfter(ahora) || t.isBefore(ahora.minusDays(14))) {
                return;
            }
            Notificacion n = new Notificacion(u.getId(), titulo, mensaje, "/solicitudes/" + s.getCodigo(), t);
            n.setLeida(t.isBefore(ahora.minusHours(20)));
            notificaciones.save(n);
        }
    }
}

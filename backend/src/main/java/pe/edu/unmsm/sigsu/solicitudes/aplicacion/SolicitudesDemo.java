package pe.edu.unmsm.sigsu.solicitudes.aplicacion;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.unmsm.sigsu.catalogos.datos.CategoriaRepository;
import pe.edu.unmsm.sigsu.catalogos.datos.UbicacionRepository;
import pe.edu.unmsm.sigsu.catalogos.dominio.Categoria;
import pe.edu.unmsm.sigsu.catalogos.dominio.NivelUbicacion;
import pe.edu.unmsm.sigsu.catalogos.dominio.Ubicacion;
import pe.edu.unmsm.sigsu.solicitudes.datos.HistorialEstadoRepository;
import pe.edu.unmsm.sigsu.solicitudes.datos.SolicitudRepository;
import pe.edu.unmsm.sigsu.solicitudes.dominio.EstadoSolicitud;
import pe.edu.unmsm.sigsu.solicitudes.dominio.HistorialEstado;
import pe.edu.unmsm.sigsu.solicitudes.dominio.MotivoCierre;
import pe.edu.unmsm.sigsu.solicitudes.dominio.Solicitud;
import pe.edu.unmsm.sigsu.usuarios.datos.UsuarioRepository;
import pe.edu.unmsm.sigsu.usuarios.dominio.EstadoCuenta;
import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/**
 * Solicitudes de ejemplo para la demo (perfiles "dev" y "demo", y solo si la base está casi vacía).
 * Recorren el flujo real de estados con su historial, para que listas, línea de tiempo y dashboard tengan datos.
 */
@Component
@Profile({ "dev", "demo" })
@Order(2)
public class SolicitudesDemo implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(SolicitudesDemo.class);

    private static final List<String> DESCRIPCIONES = List.of(
            "El equipo no enciende desde esta mañana; ya revisé el cable de poder y el tomacorriente.",
            "Hay una fuga constante de agua que está mojando el piso del pasillo.",
            "El proyector muestra la imagen con colores alterados y se apaga a los pocos minutos.",
            "La conexión Wi-Fi se cae cada cinco minutos y no permite trabajar en clase.",
            "Dos carpetas tienen el tablero suelto y pueden causar un accidente.",
            "La luminaria del fondo parpadea constantemente y molesta durante las clases.",
            "Necesito restablecer el acceso a mi correo institucional; no recibo el código de verificación.",
            "Solicito el auditorio para una charla de la escuela profesional el próximo viernes por la tarde.",
            "La puerta del ambiente no cierra bien y la cerradura está trabada.",
            "Se necesita limpieza profunda después del evento realizado ayer.",
            "Consulta sobre los requisitos y plazos para tramitar la constancia de estudios.",
            "El techo presenta una filtración que deja caer agua cuando llueve.");

    private final SolicitudRepository solicitudes;
    private final HistorialEstadoRepository historial;
    private final CategoriaRepository categorias;
    private final UbicacionRepository ubicaciones;
    private final UsuarioRepository usuarios;
    private final CodigoSolicitud codigos;
    private final Clock reloj;

    public SolicitudesDemo(SolicitudRepository solicitudes, HistorialEstadoRepository historial,
            CategoriaRepository categorias, UbicacionRepository ubicaciones, UsuarioRepository usuarios,
            CodigoSolicitud codigos, Clock reloj) {
        this.solicitudes = solicitudes;
        this.historial = historial;
        this.categorias = categorias;
        this.ubicaciones = ubicaciones;
        this.usuarios = usuarios;
        this.codigos = codigos;
        this.reloj = reloj;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (solicitudes.count() > 1) {
            return;
        }
        List<Usuario> todos = usuarios.findAll();
        List<Usuario> solicitantes = todos.stream().filter(u -> u.getRol() == Rol.SOLICITANTE).toList();
        if (solicitantes.isEmpty()) {
            return;
        }
        List<Categoria> cats = categorias.findByActivoTrueOrderByNombre();
        List<Ubicacion> ambientes = ubicaciones.findAll().stream().filter(u -> u.getNivel() == NivelUbicacion.AMBIENTE).toList();
        Random r = new Random(2026);
        LocalDateTime ahora = LocalDateTime.now(reloj);

        for (int i = 0; i < 40; i++) {
            Categoria c = cats.get(r.nextInt(cats.size()));
            Long areaId = c.getArea().getId();
            List<Usuario> tecnicos = usuarios.findByRolAndArea(Rol.TECNICO, areaId, EstadoCuenta.ACTIVO);
            List<Usuario> supervisores = usuarios.findByRolAndArea(Rol.SUPERVISOR, areaId, EstadoCuenta.ACTIVO);
            if (tecnicos.isEmpty() || supervisores.isEmpty()) {
                continue;
            }
            Usuario solicitante = solicitantes.get(r.nextInt(solicitantes.size()));
            Usuario sup = supervisores.get(0);
            Usuario tec = tecnicos.get(r.nextInt(tecnicos.size()));

            LocalDateTime t = ahora.minusHours(2 + r.nextInt(24 * 42));
            Solicitud s = new Solicitud();
            s.setCodigo(codigos.siguiente(t.getYear()));
            s.setSolicitante(solicitante);
            s.setCategoria(c);
            s.setUbicacion(ambientes.get(r.nextInt(ambientes.size())));
            s.setDescripcion(DESCRIPCIONES.get(r.nextInt(DESCRIPCIONES.size())));
            s.setImpideUso(r.nextInt(5) == 0);
            s.setEstado(EstadoSolicitud.REGISTRADA);
            s.setFechaRegistro(t);
            s.aplicarPrioridad(c.getPrioridad());
            s.tocar(t);
            solicitudes.save(s);
            historial.save(new HistorialEstado(s, "REGISTRAR", null, EstadoSolicitud.REGISTRADA, solicitante, null, t));

            // Avanza por el flujo mientras los tiempos no superen "ahora".
            int meta = r.nextInt(10); // 0-1 registrada, 2 evaluación, 3 asignada, 4-5 atención, 6 resuelta, 7-9 cerrada
            t = t.plusMinutes(30 + r.nextInt(300));
            if (meta < 2 || t.isAfter(ahora)) {
                continue;
            }
            paso(s, "EVALUAR", EstadoSolicitud.EN_EVALUACION, sup, null, t);
            t = t.plusMinutes(10 + r.nextInt(180));
            if (meta < 3 || t.isAfter(ahora)) {
                continue;
            }
            s.setTecnico(tec);
            paso(s, "ASIGNAR", EstadoSolicitud.ASIGNADA, sup,
                    "Técnico: " + tec.getNombreCompleto() + " · Prioridad: " + s.getPrioridad().getNombre(), t);
            t = t.plusMinutes(20 + r.nextInt(600));
            if (meta < 4 || t.isAfter(ahora)) {
                continue;
            }
            paso(s, "INICIAR", EstadoSolicitud.EN_ATENCION, tec, null, t);
            t = t.plusMinutes(60 + r.nextInt(60 * 30));
            if (meta < 6 || t.isAfter(ahora)) {
                continue;
            }
            s.setNotaSolucion("Se revisó el problema en el lugar y se aplicó la corrección. Funcionamiento verificado con el usuario.");
            s.setFechaResolucion(t);
            paso(s, "RESOLVER", EstadoSolicitud.RESUELTA, tec, s.getNotaSolucion(), t);
            t = t.plusMinutes(60 + r.nextInt(60 * 20));
            if (meta < 7 || t.isAfter(ahora)) {
                continue;
            }
            int nota = 3 + r.nextInt(3);
            s.setCalificacion(nota);
            s.setMotivoCierre(MotivoCierre.CONFIRMADA);
            s.setDetalleCierre("El solicitante confirmó la solución.");
            s.setFechaCierre(t);
            paso(s, "CONFIRMAR", EstadoSolicitud.CERRADA, solicitante, "Solución confirmada · Calificación: " + nota + "/5", t);
        }
        log.info("Se crearon solicitudes de demostración.");
    }

    private void paso(Solicitud s, String accion, EstadoSolicitud nuevo, Usuario u, String motivo, LocalDateTime t) {
        historial.save(new HistorialEstado(s, accion, s.getEstado(), nuevo, u, motivo, t));
        s.setEstado(nuevo);
        s.tocar(t);
    }
}

package pe.edu.unmsm.sigsu.asistente.aplicacion;

import java.text.Normalizer;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Component;

import pe.edu.unmsm.sigsu.asistente.api.AsistenteDtos.EnlaceDto;
import pe.edu.unmsm.sigsu.asistente.api.AsistenteDtos.Turno;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.SolicitudResumen;
import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;

/**
 * Modo guiado: reconoce las preguntas frecuentes por palabras clave y responde con los datos del contexto.
 * No depende de ningún servicio externo, por eso siempre responde y sirve de respaldo del motor de IA.
 */
@Component
public class MotorGuiado implements MotorAsistente {

    static final Map<String, String> ESTADOS = Map.of(
            "REGISTRADA", "Registrada", "EN_EVALUACION", "En evaluación", "ASIGNADA", "Asignada",
            "EN_ATENCION", "En atención", "RESUELTA", "Resuelta", "CERRADA", "Cerrada");

    private static final DateTimeFormatter FECHA = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final int MAXIMO_EN_LISTA = 5;

    @Override
    public String nombre() {
        return "GUIADO";
    }

    @Override
    public Optional<Respuesta> responder(ContextoAsistente c, String mensaje, List<Turno> historial) {
        String m = normalizar(mensaje);

        if (c.codigoNoVisible() != null) {
            return ok("No encuentro la solicitud " + c.codigoNoVisible() + " entre las que puedes ver. "
                    + "Revisa que el código esté bien escrito.", enlaceLista(c.rol()));
        }
        if (c.consultada() != null) {
            return ok(describir(c.consultada()), new EnlaceDto("Ver " + c.consultada().codigo(), "/solicitudes/" + c.consultada().codigo()));
        }
        if (contiene(m, "como registr", "registrar una", "nueva solicitud", "reportar", "crear una solicitud", "hacer una solicitud")) {
            return registrar(c);
        }
        if (contiene(m, "vencid", "por vencer", "atrasad", "urgente")) {
            return listar(c, c.vencidas(), "vencidas");
        }
        if (contiene(m, "por evaluar", "evaluar") && c.rol() == Rol.SUPERVISOR) {
            long nuevas = c.pendientes().stream().filter(s -> "REGISTRADA".equals(s.estado()) || "EN_EVALUACION".equals(s.estado())).count();
            return ok("Tienes " + nuevas + " solicitud(es) esperando evaluación en tus áreas.", new EnlaceDto("Ir a Por evaluar", "/por-evaluar"));
        }
        if (contiene(m, "plazo", "prioridad", "cuanto demora", "cuanto tarda", "cuanto tiempo")) {
            return plazos(c);
        }
        if (contiene(m, "cierre", "cierra", "confirm", "tres dias", "3 dias")) {
            return ok("Cuando el técnico registra la solución, la solicitud queda Resuelta y quien la registró debe confirmarla. "
                    + "Si no responde en " + c.diasCierreAutomatico() + " días hábiles, se cierra automáticamente. "
                    + "Si el problema continúa, puede rechazar la solución y la solicitud vuelve a atención.");
        }
        if (contiene(m, "que significa", "los estados", "que estados", "que es registrada", "que es asignada")) {
            return ok("""
                    Una solicitud pasa por 6 estados:
                    1. Registrada: se recibió y espera a un supervisor.
                    2. En evaluación: un supervisor la revisa.
                    3. Asignada: ya tiene un técnico responsable.
                    4. En atención: el técnico está trabajando en ella.
                    5. Resuelta: el técnico registró la solución; falta la confirmación.
                    6. Cerrada: terminó su ciclo.""");
        }
        if (contiene(m, "contrasena", "clave", "password")) {
            return ok("Puedes cambiar tu contraseña en Mi perfil. Si la olvidaste, usa \"¿Olvidaste tu contraseña?\" en la pantalla de acceso.",
                    new EnlaceDto("Ir a Mi perfil", "/perfil"));
        }
        if (contiene(m, "estado", "mis solicitudes", "como va", "como van", "avance", "pendiente", "bandeja", "tengo")) {
            return listar(c, c.pendientes(), "abiertas");
        }
        return ok("Hola, " + c.nombre().split(" ")[0] + ". Puedo ayudarte con esto:\n"
                + "• El estado de tus solicitudes (\"¿cómo van mis solicitudes?\")\n"
                + "• Una solicitud en particular (escribe su código, por ejemplo SOL-2026-000041)\n"
                + "• Cómo registrar una solicitud\n"
                + "• Los plazos por prioridad y el cierre automático", enlaceLista(c.rol()));
    }

    private Optional<Respuesta> registrar(ContextoAsistente c) {
        if (c.rol() != Rol.SOLICITANTE) {
            return ok("Las solicitudes las registran los solicitantes (estudiantes, docentes y personal administrativo). "
                    + "Con tu rol puedes consultarlas y gestionarlas.", enlaceLista(c.rol()));
        }
        return ok("""
                Registrar una solicitud toma 3 pasos:
                1. Elige qué necesitas (la categoría).
                2. Indica dónde ocurre y describe el problema (mínimo 20 caracteres). Puedes adjuntar hasta 3 fotos o PDF.
                3. Revisa el resumen y envía. Recibirás un código para seguirla.""",
                new EnlaceDto("Registrar solicitud", "/solicitudes/nueva"));
    }

    private Optional<Respuesta> plazos(ContextoAsistente c) {
        StringBuilder sb = new StringBuilder("El plazo de atención depende de la prioridad y se cuenta desde el registro:\n");
        c.prioridades().forEach(p -> sb.append("• ").append(p.nombre()).append(": ").append(p.plazoHoras()).append(" horas\n"));
        sb.append("La prioridad la sugiere el sistema y la confirma el supervisor al evaluar.");
        return ok(sb.toString());
    }

    private Optional<Respuesta> listar(ContextoAsistente c, List<SolicitudResumen> lista, String cuales) {
        if (lista.isEmpty()) {
            return ok("No tienes solicitudes " + cuales + " en este momento.", enlaceLista(c.rol()));
        }
        StringBuilder sb = new StringBuilder();
        long total = "abiertas".equals(cuales) ? c.totalPendientes() : lista.size();
        sb.append(switch (c.rol()) {
            case SOLICITANTE -> "Tienes ";
            case TECNICO -> "Tienes a tu cargo ";
            default -> "Hay ";
        }).append(total).append(" solicitud(es) ").append(cuales).append(":\n");
        List<EnlaceDto> enlaces = new ArrayList<>();
        lista.stream().limit(MAXIMO_EN_LISTA).forEach(s -> {
            sb.append("• ").append(s.codigo()).append(" · ").append(s.categoria().nombre()).append(" · ")
                    .append(ESTADOS.getOrDefault(s.estado(), s.estado())).append(s.vencida() ? " (vencida)" : "").append('\n');
            enlaces.add(new EnlaceDto("Ver " + s.codigo(), "/solicitudes/" + s.codigo()));
        });
        if (total > MAXIMO_EN_LISTA) {
            sb.append("Te muestro las ").append(MAXIMO_EN_LISTA).append(" más urgentes.");
            enlaces.add(enlaceLista(c.rol()));
        }
        return Optional.of(new Respuesta(sb.toString().strip(), enlaces));
    }

    static String describir(SolicitudResumen s) {
        StringBuilder sb = new StringBuilder(s.codigo()).append(" (").append(s.categoria().nombre()).append(") está ")
                .append(ESTADOS.getOrDefault(s.estado(), s.estado())).append('.');
        if (s.tecnico() != null) {
            sb.append(" Responsable: ").append(s.tecnico().nombreCompleto()).append('.');
        }
        if (!"CERRADA".equals(s.estado()) && !"RESUELTA".equals(s.estado()) && s.fechaLimite() != null) {
            sb.append(s.vencida() ? " Venció el " : " Fecha límite: ").append(s.fechaLimite().format(FECHA)).append('.');
        }
        if ("RESUELTA".equals(s.estado())) {
            sb.append(" Falta que quien la registró confirme la solución.");
        }
        return sb.toString();
    }

    static EnlaceDto enlaceLista(Rol rol) {
        return switch (rol) {
            case SOLICITANTE -> new EnlaceDto("Ver mis solicitudes", "/solicitudes");
            case TECNICO -> new EnlaceDto("Ir a mi bandeja", "/bandeja");
            default -> new EnlaceDto("Ir a Seguimiento", "/seguimiento");
        };
    }

    private static Optional<Respuesta> ok(String texto, EnlaceDto... enlaces) {
        return Optional.of(new Respuesta(texto, List.of(enlaces)));
    }

    private static boolean contiene(String texto, String... claves) {
        for (String clave : claves) {
            if (texto.contains(clave)) {
                return true;
            }
        }
        return false;
    }

    /** Minúsculas y sin tildes, para comparar con las palabras clave. */
    static String normalizar(String texto) {
        return Normalizer.normalize(texto.toLowerCase(), Normalizer.Form.NFD).replaceAll("\\p{M}", "");
    }
}

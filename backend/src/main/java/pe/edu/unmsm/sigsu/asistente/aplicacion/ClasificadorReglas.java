package pe.edu.unmsm.sigsu.asistente.aplicacion;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import pe.edu.unmsm.sigsu.catalogos.dominio.Categoria;
import pe.edu.unmsm.sigsu.catalogos.dominio.TipoCategoria;
import pe.edu.unmsm.sigsu.catalogos.dominio.Ubicacion;

/**
 * HU-42, modo de respaldo: propone categoría, ambiente y urgencia con palabras clave, sin IA.
 * Es determinista (mismo texto, misma propuesta) y solo elige entre los catálogos activos que recibe.
 */
final class ClasificadorReglas {

    /** Palabras clave por nombre de categoría (sin tildes, en minúsculas). Las categorías nuevas se reconocen por su nombre y ejemplos. */
    private static final Map<String, List<String>> PALABRAS = Map.ofEntries(
            Map.entry("proyector y multimedia", List.of("proyector", "ecran", "parlante", "parlantes", "hdmi", "multimedia",
                    "sonido", "audio", "microfono", "televisor", "pantalla del aula")),
            Map.entry("equipos de computo", List.of("pc", "pcs", "computadora", "computadoras", "computador", "cpu", "monitor",
                    "teclado", "mouse", "impresora", "laptop", "no enciende", "pantalla azul")),
            Map.entry("red e internet", List.of("internet", "wifi", "wi-fi", "red", "conexion", "senal", "punto de red",
                    "sin conexion", "cable de red")),
            Map.entry("electricidad e iluminacion", List.of("luz", "luces", "foco", "focos", "fluorescente", "luminaria",
                    "tomacorriente", "tomacorrientes", "enchufe", "electricidad", "corte de energia", "apagon", "sin energia",
                    "cortocircuito")),
            Map.entry("agua y gasfiteria", List.of("agua", "fuga", "cano", "canos", "grifo", "inodoro", "lavadero", "desague",
                    "gotea", "atoro", "atorado", "atascado")),
            Map.entry("infraestructura de ambientes", List.of("pared", "techo", "ventana", "vidrio", "filtracion", "gotera",
                    "goteras", "rajadura", "piso roto", "humedad")),
            Map.entry("mobiliario y carpinteria", List.of("carpeta", "carpetas", "silla", "sillas", "mesa", "puerta",
                    "cerradura", "escritorio", "pizarra", "chapa")),
            Map.entry("limpieza", List.of("limpieza", "basura", "sucio", "sucia", "residuos", "desechos", "barrer", "olor")),
            Map.entry("seguridad", List.of("robo", "robaron", "seguridad", "sospechoso", "perdi", "perdido", "extravie",
                    "vigilante", "pelea", "intruso")),
            Map.entry("cuentas y accesos", List.of("contrasena", "correo institucional", "intranet", "cuenta", "usuario",
                    "acceso al sistema", "sum", "clave")),
            Map.entry("reserva de ambientes", List.of("reservar", "reserva", "separar el", "para un evento", "charla",
                    "conferencia")),
            Map.entry("tramites y constancias", List.of("constancia", "certificado", "tramite", "documento", "record de notas",
                    "carne")),
            Map.entry("consulta administrativa", List.of("consulta", "requisitos", "horario", "informacion", "cuando es",
                    "plazo para")));

    /** Señales de que el problema impide usar el ambiente o dictar la clase. */
    private static final List<String> IMPIDE = List.of("en clase", "en plena clase", "estoy dictando", "no puedo dictar",
            "no podemos", "no se puede", "no funciona", "no prende", "no enciende", "no hay internet", "sin internet",
            "sin luz", "no hay luz", "urgente", "ahora mismo", "impide", "detenida", "esperando", "se apago", "se cayo");

    private static final Pattern NUMERO_AMBIENTE = Pattern.compile("\\b(aula|salon|laboratorio|lab)\\s*(?:n(?:ro|°|o)?\\.?\\s*)?(\\d{1,3})\\b");

    record Resultado(Categoria categoria, Ubicacion ambiente, boolean impideUso) {
    }

    private ClasificadorReglas() {
    }

    static Resultado clasificar(String texto, List<Categoria> categorias, List<Ubicacion> ambientes) {
        String t = normalizar(texto);
        Categoria categoria = categoria(t, categorias).orElse(null);
        Ubicacion ambiente = ambiente(t, ambientes).orElse(null);
        boolean impide = categoria != null && categoria.getTipo() == TipoCategoria.SERVICIO && contieneAlguna(t, IMPIDE);
        return new Resultado(categoria, ambiente, impide);
    }

    static Optional<Categoria> categoria(String t, List<Categoria> categorias) {
        Categoria mejor = null;
        int puntos = 0;
        for (Categoria c : categorias) {
            List<String> claves = PALABRAS.getOrDefault(normalizar(c.getNombre()), List.of());
            int p = 0;
            for (String clave : claves) {
                if (contiene(t, clave)) {
                    p += clave.contains(" ") ? 2 : 1;
                }
            }
            if (p > puntos) {
                puntos = p;
                mejor = c;
            }
        }
        return Optional.ofNullable(mejor);
    }

    /**
     * Reconoce "aula 205", "laboratorio 3" o el nombre completo de un ambiente ("auditorio", "decanato").
     * Si hay varios candidatos (por ejemplo, Aula 205 AP y Aula 205 NP), usa la pista del pabellón; si no la hay, no propone.
     */
    static Optional<Ubicacion> ambiente(String texto, List<Ubicacion> ambientes) {
        String t = normalizar(texto);
        List<Ubicacion> candidatos;
        Matcher m = NUMERO_AMBIENTE.matcher(t);
        if (m.find()) {
            String tipo = m.group(1).startsWith("lab") ? "laboratorio" : "aula";
            String numero = m.group(2);
            candidatos = ambientes.stream().filter(a -> {
                String n = normalizar(a.getNombre());
                return n.startsWith(tipo) && Pattern.compile("\\b" + numero + "\\b").matcher(n).find();
            }).toList();
        } else {
            candidatos = ambientes.stream().filter(a -> {
                String n = normalizar(a.getNombre());
                return n.length() >= 6 && !n.startsWith("servicios higienicos") && contiene(t, n);
            }).toList();
        }
        if (candidatos.size() > 1) {
            boolean nuevo = contieneAlguna(t, List.of("np", "pabellon nuevo", "nuevo pabellon"));
            boolean antiguo = contieneAlguna(t, List.of("ap", "pabellon antiguo", "antiguo pabellon"));
            if (nuevo != antiguo) {
                String pista = nuevo ? "nuevo" : "antiguo";
                candidatos = candidatos.stream().filter(a -> normalizar(a.ruta()).contains(pista)).toList();
            }
        }
        return candidatos.size() == 1 ? Optional.of(candidatos.get(0)) : Optional.empty();
    }

    static String normalizar(String s) {
        String sinTildes = Normalizer.normalize(s == null ? "" : s, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        return sinTildes.toLowerCase(Locale.ROOT).replace('ñ', 'n').replaceAll("\\s+", " ").strip();
    }

    private static boolean contieneAlguna(String t, List<String> claves) {
        return claves.stream().anyMatch(c -> contiene(t, c));
    }

    /** Coincidencia por palabra completa: "red" no coincide con "pared". */
    private static boolean contiene(String t, String clave) {
        return Pattern.compile("(?<![\\p{L}\\d])" + Pattern.quote(clave) + "(?![\\p{L}\\d])").matcher(t).find();
    }
}

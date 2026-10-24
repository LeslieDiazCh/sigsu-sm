package pe.edu.unmsm.sigsu.usuarios.aplicacion;

import java.security.SecureRandom;
import java.util.List;

/**
 * Avatares de dibujo (DiceBear, generados en el navegador). El backend solo guarda estilo + semilla.
 * Al crear la cuenta se asigna uno aleatorio; el usuario lo puede cambiar desde su perfil.
 * No se pide ni se infiere el género.
 */
public final class Avatares {

    public static final List<String> ESTILOS = List.of("notionists", "adventurer", "lorelei", "micah");
    public static final String ESTILO_POR_DEFECTO = "notionists";

    private static final SecureRandom RANDOM = new SecureRandom();

    private Avatares() {
    }

    public static String semillaAleatoria() {
        return "sigsu-" + Long.toString(Math.abs(RANDOM.nextLong()), 36);
    }

    public static boolean estiloValido(String estilo) {
        return ESTILOS.contains(estilo);
    }
}

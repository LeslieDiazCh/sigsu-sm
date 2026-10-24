package pe.edu.unmsm.sigsu.notificaciones.aplicacion;

/**
 * Mensaje independiente del canal. Cada canal decide cómo entregarlo.
 * enviarCorreo = true solo para los eventos clave (registro, asignación, solución y cierre).
 */
public record Mensaje(String titulo, String cuerpo, String enlace, boolean enviarCorreo) {
}

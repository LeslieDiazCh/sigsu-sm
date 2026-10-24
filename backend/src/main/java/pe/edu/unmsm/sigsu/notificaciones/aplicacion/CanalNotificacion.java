package pe.edu.unmsm.sigsu.notificaciones.aplicacion;

import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/**
 * Punto de extensión: un canal nuevo (WhatsApp, push, el asistente) se agrega implementando esta interfaz,
 * sin tocar la lógica de solicitudes.
 */
public interface CanalNotificacion {

    void entregar(Usuario destinatario, Mensaje mensaje);
}

package pe.edu.unmsm.sigsu.asistente.aplicacion;

import java.util.List;

import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.PrioridadDto;
import pe.edu.unmsm.sigsu.solicitudes.api.SolicitudDtos.SolicitudResumen;
import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;

/**
 * Lo único que el asistente sabe del sistema en una conversación: datos ya filtrados por los permisos del usuario.
 *
 * @param pendientes       solicitudes abiertas o por confirmar que el usuario puede ver (las más urgentes primero)
 * @param totalPendientes  cuántas hay en total (la lista puede venir recortada)
 * @param consultada       la solicitud cuyo código mencionó el usuario, si puede verla
 * @param codigoNoVisible  el código que mencionó el usuario cuando no existe o no puede verlo
 */
public record ContextoAsistente(
        String nombre,
        Rol rol,
        List<SolicitudResumen> pendientes,
        long totalPendientes,
        SolicitudResumen consultada,
        String codigoNoVisible,
        List<PrioridadDto> prioridades,
        int diasCierreAutomatico) {

    public List<SolicitudResumen> vencidas() {
        return pendientes.stream().filter(SolicitudResumen::vencida).toList();
    }
}

package pe.edu.unmsm.sigsu.indicadores;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import pe.edu.unmsm.sigsu.solicitudes.dominio.Solicitud;

/** Lectura para indicadores: trae en una consulta las relaciones que se agrupan. */
public interface IndicadoresRepository extends Repository<Solicitud, Long> {

    String BASE = """
            select s from Solicitud s
            join fetch s.categoria c join fetch c.area
            join fetch s.prioridad join fetch s.solicitante
            left join fetch s.tecnico
            """;

    @Query(BASE)
    List<Solicitud> todas();

    @Query(BASE + " where c.area.id in :areas")
    List<Solicitud> deAreas(@Param("areas") Collection<Long> areas);
}

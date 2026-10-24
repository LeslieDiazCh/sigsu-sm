package pe.edu.unmsm.sigsu.comun.web;

import java.util.List;
import java.util.function.Function;

import org.springframework.data.domain.Page;

/** Respuesta paginada estable para la API (no expone la clase interna de Spring Data). */
public record Pagina<T>(List<T> contenido, int pagina, int tamano, long total, int totalPaginas) {

    public static <E, T> Pagina<T> de(Page<E> page, Function<E, T> mapper) {
        return new Pagina<>(page.getContent().stream().map(mapper).toList(),
                page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages());
    }
}

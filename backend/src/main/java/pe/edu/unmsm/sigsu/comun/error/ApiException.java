package pe.edu.unmsm.sigsu.comun.error;

import java.util.Map;

import org.springframework.http.HttpStatus;

/**
 * Error de negocio con un mensaje pensado para el usuario final:
 * qué ocurrió, por qué y, cuando se pueda, cómo resolverlo.
 */
public class ApiException extends RuntimeException {

    private final HttpStatus estado;
    private final String codigo;
    private final Map<String, String> errores;

    public ApiException(HttpStatus estado, String codigo, String mensaje) {
        this(estado, codigo, mensaje, Map.of());
    }

    public ApiException(HttpStatus estado, String codigo, String mensaje, Map<String, String> errores) {
        super(mensaje);
        this.estado = estado;
        this.codigo = codigo;
        this.errores = errores;
    }

    public static ApiException noEncontrado(String mensaje) {
        return new ApiException(HttpStatus.NOT_FOUND, "NO_ENCONTRADO", mensaje);
    }

    public static ApiException validacion(String campo, String mensaje) {
        return new ApiException(HttpStatus.BAD_REQUEST, "VALIDACION", mensaje, Map.of(campo, mensaje));
    }

    public static ApiException negocio(String mensaje) {
        return new ApiException(HttpStatus.BAD_REQUEST, "REGLA_NEGOCIO", mensaje);
    }

    public static ApiException conflicto(String mensaje) {
        return new ApiException(HttpStatus.CONFLICT, "CONFLICTO", mensaje);
    }

    public static ApiException prohibido(String mensaje) {
        return new ApiException(HttpStatus.FORBIDDEN, "PROHIBIDO", mensaje);
    }

    public HttpStatus getEstado() {
        return estado;
    }

    public String getCodigo() {
        return codigo;
    }

    public Map<String, String> getErrores() {
        return errores;
    }
}

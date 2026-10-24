package pe.edu.unmsm.sigsu.comun.error;

import java.util.LinkedHashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.ErrorResponse;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

/**
 * Convierte cualquier error en una respuesta Problem Details (RFC 9457) con:
 * mensaje para el usuario, errores por campo y el id de correlación (traceId).
 * Nunca envía trazas internas al cliente; el detalle técnico queda en el log.
 */
@RestControllerAdvice
public class ManejadorErrores {

    private static final Logger log = LoggerFactory.getLogger(ManejadorErrores.class);

    @ExceptionHandler(ApiException.class)
    public ProblemDetail negocio(ApiException ex) {
        return problema(ex.getEstado(), ex.getCodigo(), ex.getMessage(), ex.getErrores());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail validacion(MethodArgumentNotValidException ex) {
        Map<String, String> errores = new LinkedHashMap<>();
        for (FieldError fe : ex.getBindingResult().getFieldErrors()) {
            errores.putIfAbsent(fe.getField(), fe.getDefaultMessage());
        }
        return problema(HttpStatus.BAD_REQUEST, "VALIDACION",
                "Revisa los datos marcados e inténtalo de nuevo.", errores);
    }

    @ExceptionHandler({ HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class })
    public ProblemDetail malFormado(Exception ex) {
        return problema(HttpStatus.BAD_REQUEST, "SOLICITUD_INVALIDA",
                "Los datos enviados no tienen el formato esperado.", Map.of());
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ProblemDetail archivoGrande(MaxUploadSizeExceededException ex) {
        return problema(HttpStatus.PAYLOAD_TOO_LARGE, "ARCHIVO_GRANDE",
                "El archivo supera el tamaño máximo permitido (5 MB).", Map.of());
    }

    @ExceptionHandler(ObjectOptimisticLockingFailureException.class)
    public ProblemDetail concurrencia(ObjectOptimisticLockingFailureException ex) {
        return problema(HttpStatus.CONFLICT, "MODIFICADA",
                "Otra persona actualizó esta solicitud hace un momento. Recarga la página para ver los cambios.", Map.of());
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ProblemDetail prohibido(AccessDeniedException ex) {
        return problema(HttpStatus.FORBIDDEN, "PROHIBIDO", "No tienes permiso para realizar esta acción.", Map.of());
    }

    /** Errores HTTP estándar de Spring (ruta inexistente, método no permitido, parámetro faltante...). */
    @ExceptionHandler({ NoResourceFoundException.class, HttpRequestMethodNotSupportedException.class,
            HttpMediaTypeNotSupportedException.class, MissingServletRequestParameterException.class,
            MissingServletRequestPartException.class })
    public ProblemDetail http(Exception ex) {
        HttpStatus estado = HttpStatus.valueOf(((ErrorResponse) ex).getStatusCode().value());
        String mensaje = switch (estado) {
            case NOT_FOUND -> "No encontramos lo que buscas.";
            case METHOD_NOT_ALLOWED -> "Esta operación no está permitida en esta dirección.";
            default -> "La petición está incompleta o no tiene el formato esperado.";
        };
        return problema(estado, "HTTP_" + estado.value(), mensaje, Map.of());
    }

    @ExceptionHandler(Exception.class)
    public ProblemDetail inesperado(Exception ex) {
        log.error("Error inesperado", ex);
        return problema(HttpStatus.INTERNAL_SERVER_ERROR, "ERROR_INTERNO",
                "Ocurrió un problema en el servidor. Inténtalo de nuevo en unos minutos.", Map.of());
    }

    private ProblemDetail problema(HttpStatus estado, String codigo, String mensaje, Map<String, String> errores) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(estado, mensaje);
        pd.setTitle(estado.getReasonPhrase());
        pd.setProperty("codigo", codigo);
        pd.setProperty("mensaje", mensaje);
        if (!errores.isEmpty()) {
            pd.setProperty("errores", errores);
        }
        pd.setProperty("traceId", MDC.get("traceId"));
        return pd;
    }
}

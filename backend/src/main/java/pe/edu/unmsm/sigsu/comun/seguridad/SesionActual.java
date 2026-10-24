package pe.edu.unmsm.sigsu.comun.seguridad;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

import pe.edu.unmsm.sigsu.comun.error.ApiException;
import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;

@Component
public class SesionActual {

    public UsuarioActual obtener() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth instanceof JwtAuthenticationToken jwtAuth) {
            Jwt jwt = jwtAuth.getToken();
            return new UsuarioActual(Long.valueOf(jwt.getSubject()),
                    Rol.valueOf(jwt.getClaimAsString("rol")),
                    jwt.getClaimAsString("nombre"));
        }
        throw new ApiException(HttpStatus.UNAUTHORIZED, "NO_AUTENTICADO", "Tu sesión terminó, ingresa de nuevo.");
    }
}

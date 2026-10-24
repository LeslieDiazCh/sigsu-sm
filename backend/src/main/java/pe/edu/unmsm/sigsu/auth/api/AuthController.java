package pe.edu.unmsm.sigsu.auth.api;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import pe.edu.unmsm.sigsu.auth.api.AuthDtos.CorreoRequest;
import pe.edu.unmsm.sigsu.auth.api.AuthDtos.LoginRequest;
import pe.edu.unmsm.sigsu.auth.api.AuthDtos.MensajeResponse;
import pe.edu.unmsm.sigsu.auth.api.AuthDtos.RegistroRequest;
import pe.edu.unmsm.sigsu.auth.api.AuthDtos.RestablecerRequest;
import pe.edu.unmsm.sigsu.auth.api.AuthDtos.TokenRequest;
import pe.edu.unmsm.sigsu.auth.aplicacion.AuthService;
import pe.edu.unmsm.sigsu.comun.seguridad.TokenServicio;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.UsuarioDto;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService servicio;
    private final TokenServicio tokens;

    public AuthController(AuthService servicio, TokenServicio tokens) {
        this.servicio = servicio;
        this.tokens = tokens;
    }

    /** Valida credenciales y deja el JWT en una cookie HttpOnly. Devuelve el usuario para redirigir según el rol. */
    @PostMapping("/login")
    public ResponseEntity<UsuarioDto> login(@Valid @RequestBody LoginRequest req) {
        Usuario u = servicio.login(req);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, tokens.cookieSesion(tokens.emitir(u)).toString())
                .body(UsuarioDto.de(u));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, tokens.cookieCierre().toString())
                .build();
    }

    @PostMapping("/registro")
    public ResponseEntity<MensajeResponse> registro(@Valid @RequestBody RegistroRequest req) {
        servicio.registrar(req);
        return ResponseEntity.status(HttpStatus.CREATED).body(new MensajeResponse(
                "Creamos tu cuenta. Te enviamos un correo para confirmarla: abre el enlace y luego inicia sesión."));
    }

    @PostMapping("/verificar-correo")
    public MensajeResponse verificar(@Valid @RequestBody TokenRequest req) {
        servicio.verificarCorreo(req.token());
        return new MensajeResponse("¡Listo! Tu correo está confirmado. Ya puedes iniciar sesión.");
    }

    @PostMapping("/reenviar-verificacion")
    public MensajeResponse reenviar(@Valid @RequestBody CorreoRequest req) {
        servicio.reenviarVerificacion(req.correo());
        return new MensajeResponse("Si tu cuenta está pendiente de confirmación, te enviamos un nuevo enlace.");
    }

    @PostMapping("/recuperar")
    public MensajeResponse recuperar(@Valid @RequestBody CorreoRequest req) {
        servicio.solicitarRecuperacion(req.correo());
        return new MensajeResponse("Si el correo está registrado, te enviamos un enlace para crear una nueva contraseña.");
    }

    @PostMapping("/restablecer")
    public MensajeResponse restablecer(@Valid @RequestBody RestablecerRequest req) {
        servicio.restablecer(req.token(), req.contrasena());
        return new MensajeResponse("Tu contraseña fue actualizada. Ya puedes iniciar sesión.");
    }
}

package pe.edu.unmsm.sigsu.auth.aplicacion;

import java.time.Clock;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.unmsm.sigsu.auditoria.aplicacion.AuditoriaService;
import pe.edu.unmsm.sigsu.auth.api.AuthDtos.LoginRequest;
import pe.edu.unmsm.sigsu.auth.api.AuthDtos.RegistroRequest;
import pe.edu.unmsm.sigsu.auth.datos.TokenUsuarioRepository;
import pe.edu.unmsm.sigsu.auth.dominio.TokenUsuario;
import pe.edu.unmsm.sigsu.comun.config.AppProperties;
import pe.edu.unmsm.sigsu.comun.correo.EmailSender;
import pe.edu.unmsm.sigsu.comun.correo.PlantillaCorreo;
import pe.edu.unmsm.sigsu.comun.error.ApiException;
import pe.edu.unmsm.sigsu.comun.util.Tokens;
import pe.edu.unmsm.sigsu.usuarios.aplicacion.Avatares;
import pe.edu.unmsm.sigsu.usuarios.aplicacion.AvisosSeguridad;
import pe.edu.unmsm.sigsu.usuarios.datos.UsuarioRepository;
import pe.edu.unmsm.sigsu.usuarios.dominio.EstadoCuenta;
import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/**
 * Reglas de acceso (spec de login del material del curso):
 * - Tras 3 intentos fallidos la cuenta se bloquea 15 minutos.
 * - El mensaje de error es el mismo exista o no el correo (no revela cuentas).
 * - La cuenta debe verificar su correo antes del primer ingreso.
 */
@Service
public class AuthService {

    static final int MAX_INTENTOS = 3;
    static final Duration BLOQUEO = Duration.ofMinutes(15);
    static final Duration VIGENCIA_VERIFICACION = Duration.ofHours(24);
    static final Duration VIGENCIA_RECUPERACION = Duration.ofMinutes(30);
    static final String CREDENCIALES_INVALIDAS = "Correo o contraseña incorrectos.";

    private final UsuarioRepository usuarios;
    private final TokenUsuarioRepository tokens;
    private final PasswordEncoder encoder;
    private final EmailSender correo;
    private final AuditoriaService auditoria;
    private final AppProperties props;
    private final Clock reloj;
    private final AvisosSeguridad avisos;

    public AuthService(UsuarioRepository usuarios, TokenUsuarioRepository tokens, PasswordEncoder encoder,
            EmailSender correo, AuditoriaService auditoria, AppProperties props, Clock reloj, AvisosSeguridad avisos) {
        this.avisos = avisos;
        this.usuarios = usuarios;
        this.tokens = tokens;
        this.encoder = encoder;
        this.correo = correo;
        this.auditoria = auditoria;
        this.props = props;
        this.reloj = reloj;
    }

    /** No revierte los cambios al lanzar ApiException: el contador de intentos debe quedar guardado. */
    @Transactional(noRollbackFor = ApiException.class)
    public Usuario login(LoginRequest req) {
        LocalDateTime ahora = LocalDateTime.now(reloj);
        Usuario u = usuarios.findByCorreoIgnoreCase(req.correo().trim())
                .orElseThrow(() -> {
                    auditoria.registrar(null, "LOGIN_FALLIDO", "usuario", null, "Correo no registrado");
                    return new ApiException(HttpStatus.UNAUTHORIZED, "CREDENCIALES", CREDENCIALES_INVALIDAS);
                });

        if (u.estaBloqueado(ahora)) {
            long minutos = Math.max(1, Duration.between(ahora, u.getBloqueadoHasta()).toMinutes() + 1);
            throw new ApiException(HttpStatus.LOCKED, "CUENTA_BLOQUEADA",
                    "Tu cuenta está bloqueada por varios intentos fallidos. Inténtalo de nuevo en " + minutos
                            + " minuto(s) o recupera tu contraseña.");
        }

        if (!encoder.matches(req.contrasena(), u.getContrasenaHash())) {
            int intentos = u.getIntentosFallidos() + 1;
            if (intentos >= MAX_INTENTOS) {
                u.setIntentosFallidos(0);
                u.setBloqueadoHasta(ahora.plus(BLOQUEO));
                auditoria.registrar(u.getId(), "CUENTA_BLOQUEADA", "usuario", String.valueOf(u.getId()),
                        MAX_INTENTOS + " intentos fallidos");
                avisos.cuentaBloqueada(u, MAX_INTENTOS, BLOQUEO.toMinutes());
                throw new ApiException(HttpStatus.LOCKED, "CUENTA_BLOQUEADA",
                        "Por seguridad bloqueamos tu cuenta 15 minutos tras " + MAX_INTENTOS
                                + " intentos fallidos. Puedes esperar o recuperar tu contraseña.");
            }
            u.setIntentosFallidos(intentos);
            auditoria.registrar(u.getId(), "LOGIN_FALLIDO", "usuario", String.valueOf(u.getId()), null);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "CREDENCIALES", CREDENCIALES_INVALIDAS);
        }

        if (u.getEstado() == EstadoCuenta.PENDIENTE_VERIFICACION) {
            throw new ApiException(HttpStatus.FORBIDDEN, "CORREO_NO_VERIFICADO",
                    "Aún no confirmas tu correo. Revisa tu bandeja de entrada y abre el enlace que te enviamos.");
        }
        if (u.getEstado() == EstadoCuenta.INACTIVO) {
            throw new ApiException(HttpStatus.FORBIDDEN, "CUENTA_INACTIVA",
                    "Tu cuenta está desactivada. Comunícate con el administrador del sistema.");
        }

        u.setIntentosFallidos(0);
        u.setBloqueadoHasta(null);
        u.setUltimoAcceso(ahora);
        auditoria.registrar(u.getId(), "LOGIN", "usuario", String.valueOf(u.getId()), null);
        return u;
    }

    @Transactional
    public void registrar(RegistroRequest req) {
        String correoNormalizado = req.correo().trim().toLowerCase(Locale.ROOT);
        String dominio = correoNormalizado.substring(correoNormalizado.indexOf('@') + 1);
        if (props.dominiosPermitidos().stream().noneMatch(d -> d.trim().equalsIgnoreCase(dominio))) {
            throw ApiException.validacion("correo",
                    "Usa tu correo institucional (@" + String.join(", @", props.dominiosPermitidos()) + ").");
        }
        if (usuarios.existsByCorreoIgnoreCase(correoNormalizado)) {
            throw new ApiException(HttpStatus.CONFLICT, "CORREO_REGISTRADO",
                    "Este correo ya está registrado. ¿Quieres iniciar sesión?",
                    java.util.Map.of("correo", "Este correo ya está registrado."));
        }

        Usuario u = new Usuario();
        u.setCorreo(correoNormalizado);
        u.setContrasenaHash(encoder.encode(req.contrasena()));
        u.setNombres(req.nombres().trim());
        u.setApellidos(req.apellidos().trim());
        u.setRol(Rol.SOLICITANTE); // solo el administrador crea técnicos, supervisores y administradores
        u.setTipoSolicitante(req.tipoSolicitante());
        u.setDependencia(req.dependencia().trim());
        u.setAvatarEstilo(Avatares.ESTILO_POR_DEFECTO);
        u.setAvatarSemilla(Avatares.semillaAleatoria());
        u.setEstado(EstadoCuenta.PENDIENTE_VERIFICACION);
        u.setCreadoEn(LocalDateTime.now(reloj));
        usuarios.save(u);
        auditoria.registrar(u.getId(), "REGISTRO", "usuario", String.valueOf(u.getId()), null);
        enviarVerificacion(u);
    }

    @Transactional
    public void verificarCorreo(String token) {
        TokenUsuario t = tokenValido(token, TokenUsuario.Tipo.VERIFICACION,
                "El enlace de verificación no es válido o ya expiró. Solicita uno nuevo desde el inicio de sesión.");
        Usuario u = t.getUsuario();
        if (u.getEstado() == EstadoCuenta.PENDIENTE_VERIFICACION) {
            u.setEstado(EstadoCuenta.ACTIVO);
        }
        t.setUsadoEn(LocalDateTime.now(reloj));
    }

    /** Respuesta neutra: no indica si el correo existe. */
    @Transactional
    public void reenviarVerificacion(String correo) {
        usuarios.findByCorreoIgnoreCase(correo.trim())
                .filter(u -> u.getEstado() == EstadoCuenta.PENDIENTE_VERIFICACION)
                .ifPresent(this::enviarVerificacion);
    }

    /** Respuesta neutra: no indica si el correo existe. */
    @Transactional
    public void solicitarRecuperacion(String correo) {
        usuarios.findByCorreoIgnoreCase(correo.trim())
                .filter(u -> u.getEstado() == EstadoCuenta.ACTIVO)
                .ifPresent(u -> {
                    String token = emitirToken(u, TokenUsuario.Tipo.RECUPERACION, VIGENCIA_RECUPERACION);
                    String enlace = props.frontendUrl() + "/restablecer?token=" + token;
                    this.correo.enviar(u.getCorreo(), "Restablece tu contraseña · SIGSU-SM",
                            PlantillaCorreo.construir(props.frontendUrl(), "Restablece tu contraseña",
                                    "Hola " + u.getNombres() + ", recibimos un pedido para cambiar tu contraseña. "
                                            + "El enlace es válido por 30 minutos y solo se puede usar una vez. "
                                            + "Si no fuiste tú, ignora este correo.",
                                    "Crear nueva contraseña", enlace));
                    auditoria.registrar(u.getId(), "RECUPERACION_SOLICITADA", "usuario", String.valueOf(u.getId()), null);
                });
    }

    @Transactional
    public void restablecer(String token, String contrasena) {
        TokenUsuario t = tokenValido(token, TokenUsuario.Tipo.RECUPERACION,
                "El enlace para restablecer la contraseña no es válido o ya expiró. Solicita uno nuevo.");
        Usuario u = t.getUsuario();
        u.setContrasenaHash(encoder.encode(contrasena));
        u.setContrasenaTemporal(false);
        u.setIntentosFallidos(0);
        u.setBloqueadoHasta(null);
        t.setUsadoEn(LocalDateTime.now(reloj));
        auditoria.registrar(u.getId(), "CONTRASENA_RESTABLECIDA", "usuario", String.valueOf(u.getId()), null);
        avisos.contrasenaCambiada(u);
    }

    private void enviarVerificacion(Usuario u) {
        String token = emitirToken(u, TokenUsuario.Tipo.VERIFICACION, VIGENCIA_VERIFICACION);
        String enlace = props.frontendUrl() + "/verificar-correo?token=" + token;
        correo.enviar(u.getCorreo(), "Confirma tu correo · SIGSU-SM",
                PlantillaCorreo.construir(props.frontendUrl(), "¡Bienvenido(a) a SIGSU-SM!",
                        "Hola " + u.getNombres() + ", confirma tu correo institucional para activar tu cuenta. "
                                + "El enlace es válido por 24 horas.",
                        "Confirmar mi correo", enlace));
    }

    private String emitirToken(Usuario u, TokenUsuario.Tipo tipo, Duration vigencia) {
        LocalDateTime ahora = LocalDateTime.now(reloj);
        tokens.invalidarAnteriores(u.getId(), tipo, ahora);
        String token = Tokens.aleatorio();
        tokens.save(new TokenUsuario(u, tipo, Tokens.sha256(token), ahora.plus(vigencia)));
        return token;
    }

    private TokenUsuario tokenValido(String token, TokenUsuario.Tipo tipo, String mensaje) {
        return tokens.findByTokenHashAndTipo(Tokens.sha256(token.trim()), tipo)
                .filter(t -> t.esValido(LocalDateTime.now(reloj)))
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "TOKEN_INVALIDO", mensaje));
    }
}

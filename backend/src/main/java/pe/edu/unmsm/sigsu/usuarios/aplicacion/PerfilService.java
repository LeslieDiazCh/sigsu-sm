package pe.edu.unmsm.sigsu.usuarios.aplicacion;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.unmsm.sigsu.auditoria.aplicacion.AuditoriaService;
import pe.edu.unmsm.sigsu.comun.error.ApiException;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.ActualizarPerfilRequest;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.AvatarRequest;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.CambiarContrasenaRequest;
import pe.edu.unmsm.sigsu.usuarios.api.UsuarioDtos.UsuarioDto;
import pe.edu.unmsm.sigsu.usuarios.datos.UsuarioRepository;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

@Service
@Transactional
public class PerfilService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final AuditoriaService auditoria;
    private final AvisosSeguridad avisos;

    public PerfilService(UsuarioRepository usuarios, PasswordEncoder encoder, AuditoriaService auditoria,
            AvisosSeguridad avisos) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.auditoria = auditoria;
        this.avisos = avisos;
    }

    @Transactional(readOnly = true)
    public UsuarioDto obtener(Long id) {
        return UsuarioDto.de(cargar(id));
    }

    public UsuarioDto actualizar(Long id, ActualizarPerfilRequest req) {
        Usuario u = cargar(id);
        u.setTelefono(req.telefono() == null || req.telefono().isBlank() ? null : req.telefono().trim());
        return UsuarioDto.de(u);
    }

    public void cambiarContrasena(Long id, CambiarContrasenaRequest req) {
        Usuario u = cargar(id);
        if (!encoder.matches(req.actual(), u.getContrasenaHash())) {
            throw ApiException.validacion("actual", "La contraseña actual no es correcta.");
        }
        if (encoder.matches(req.nueva(), u.getContrasenaHash())) {
            throw ApiException.validacion("nueva", "La nueva contraseña debe ser distinta de la actual.");
        }
        u.setContrasenaHash(encoder.encode(req.nueva()));
        u.setContrasenaTemporal(false);
        auditoria.registrar(id, "CAMBIO_CONTRASENA", "usuario", String.valueOf(id), null);
        avisos.contrasenaCambiada(u);
    }

    public UsuarioDto cambiarAvatar(Long id, AvatarRequest req) {
        if (!Avatares.estiloValido(req.estilo())) {
            throw ApiException.validacion("estilo", "Ese estilo de avatar no está disponible.");
        }
        Usuario u = cargar(id);
        u.setAvatarEstilo(req.estilo());
        u.setAvatarSemilla(req.semilla().trim());
        u.setAvatarElegido(true);
        return UsuarioDto.de(u);
    }

    private Usuario cargar(Long id) {
        return usuarios.findWithAreasById(id)
                .orElseThrow(() -> ApiException.noEncontrado("No encontramos tu cuenta. Ingresa de nuevo."));
    }
}

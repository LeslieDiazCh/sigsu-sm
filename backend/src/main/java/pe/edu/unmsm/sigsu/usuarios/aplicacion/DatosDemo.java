package pe.edu.unmsm.sigsu.usuarios.aplicacion;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.unmsm.sigsu.catalogos.datos.AreaRepository;
import pe.edu.unmsm.sigsu.catalogos.dominio.Area;
import pe.edu.unmsm.sigsu.comun.config.AppProperties;
import pe.edu.unmsm.sigsu.usuarios.datos.UsuarioRepository;
import pe.edu.unmsm.sigsu.usuarios.dominio.EstadoCuenta;
import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;
import pe.edu.unmsm.sigsu.usuarios.dominio.TipoSolicitante;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

/**
 * Cuentas de demostración, una por rol, para probar el flujo completo.
 * Solo en los perfiles "dev", "test" y "demo", y solo si DEMO_PASSWORD está definida (no hay contraseñas en el código).
 */
@Component
@Profile({ "dev", "test", "demo" })
@org.springframework.core.annotation.Order(1)
public class DatosDemo implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DatosDemo.class);

    private record Cuenta(String correo, String nombres, String apellidos, Rol rol, TipoSolicitante tipo,
            String dependencia, List<String> areas) {
    }

    private static final String INFRA = "Infraestructura y Mantenimiento";
    private static final String TI = "Soporte Informático";
    private static final String ADMIN = "Servicios Administrativos";
    private static final String GENERALES = "Servicios Generales";
    private static final String FISI = "Facultad de Ingeniería de Sistemas e Informática";

    private static final List<Cuenta> CUENTAS = List.of(
            new Cuenta("admin@unmsm.edu.pe", "Rosa", "Medina Chávez", Rol.ADMINISTRADOR, null, "Oficina General de TI", List.of()),
            new Cuenta("carmen.rojas@unmsm.edu.pe", "Carmen", "Rojas Villanueva", Rol.SUPERVISOR, null, "Dirección de Infraestructura", List.of(INFRA, GENERALES)),
            new Cuenta("jorge.salazar@unmsm.edu.pe", "Jorge", "Salazar Ríos", Rol.SUPERVISOR, null, "Oficina General de TI", List.of(TI, ADMIN)),
            new Cuenta("luis.quispe@unmsm.edu.pe", "Luis", "Quispe Mamani", Rol.TECNICO, null, "Mantenimiento", List.of(INFRA)),
            new Cuenta("pedro.huaman@unmsm.edu.pe", "Pedro", "Huamán Soto", Rol.TECNICO, null, "Mantenimiento", List.of(INFRA)),
            new Cuenta("ana.torres@unmsm.edu.pe", "Ana", "Torres Gálvez", Rol.TECNICO, null, "Soporte TI", List.of(TI)),
            new Cuenta("diego.mendoza@unmsm.edu.pe", "Diego", "Mendoza Arce", Rol.TECNICO, null, "Soporte TI", List.of(TI)),
            new Cuenta("maria.flores@unmsm.edu.pe", "María", "Flores Cárdenas", Rol.TECNICO, null, "Servicios Administrativos", List.of(ADMIN)),
            new Cuenta("raul.vargas@unmsm.edu.pe", "Raúl", "Vargas Llanos", Rol.TECNICO, null, "Servicios Generales", List.of(GENERALES)),
            new Cuenta("valeria.castro@unmsm.edu.pe", "Valeria", "Castro Núñez", Rol.SOLICITANTE, TipoSolicitante.ESTUDIANTE, FISI, List.of()),
            new Cuenta("martin.paredes@unmsm.edu.pe", "Martín", "Paredes León", Rol.SOLICITANTE, TipoSolicitante.DOCENTE, FISI, List.of()),
            new Cuenta("lucia.ramos@unmsm.edu.pe", "Lucía", "Ramos Ortiz", Rol.SOLICITANTE, TipoSolicitante.PERSONAL_ADMINISTRATIVO, "Facultad de Ciencias Matemáticas", List.of()));

    private final UsuarioRepository usuarios;
    private final AreaRepository areas;
    private final PasswordEncoder encoder;
    private final AppProperties props;
    private final Clock reloj;

    public DatosDemo(UsuarioRepository usuarios, AreaRepository areas, PasswordEncoder encoder, AppProperties props,
            Clock reloj) {
        this.usuarios = usuarios;
        this.areas = areas;
        this.encoder = encoder;
        this.props = props;
        this.reloj = reloj;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (props.demoPassword() == null || props.demoPassword().isBlank()) {
            log.info("DEMO_PASSWORD no definida: no se crean cuentas de demostración.");
            return;
        }
        String hash = encoder.encode(props.demoPassword());
        List<Area> todas = areas.findAll();
        int creadas = 0;
        for (Cuenta c : CUENTAS) {
            if (usuarios.existsByCorreoIgnoreCase(c.correo())) {
                continue;
            }
            Usuario u = new Usuario();
            u.setCorreo(c.correo());
            u.setContrasenaHash(hash);
            u.setNombres(c.nombres());
            u.setApellidos(c.apellidos());
            u.setRol(c.rol());
            u.setTipoSolicitante(c.tipo());
            u.setDependencia(c.dependencia());
            u.setAvatarEstilo(Avatares.ESTILO_POR_DEFECTO);
            u.setAvatarSemilla(c.correo());
            u.setEstado(EstadoCuenta.ACTIVO);
            u.setCreadoEn(LocalDateTime.now(reloj));
            todas.stream().filter(a -> c.areas().contains(a.getNombre())).forEach(a -> u.getAreas().add(a));
            usuarios.save(u);
            creadas++;
        }
        if (creadas > 0) {
            log.info("Se crearon {} cuentas de demostración (contraseña: variable DEMO_PASSWORD).", creadas);
        }
    }
}

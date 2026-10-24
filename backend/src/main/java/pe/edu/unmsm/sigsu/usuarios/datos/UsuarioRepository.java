package pe.edu.unmsm.sigsu.usuarios.datos;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import pe.edu.unmsm.sigsu.usuarios.dominio.EstadoCuenta;
import pe.edu.unmsm.sigsu.usuarios.dominio.Rol;
import pe.edu.unmsm.sigsu.usuarios.dominio.Usuario;

public interface UsuarioRepository extends JpaRepository<Usuario, Long>,
        org.springframework.data.jpa.repository.JpaSpecificationExecutor<Usuario> {

    long countByRolAndEstado(Rol rol, EstadoCuenta estado);

    long countByRol(Rol rol);

    @EntityGraph(attributePaths = "areas")
    Optional<Usuario> findByCorreoIgnoreCase(String correo);

    boolean existsByCorreoIgnoreCase(String correo);

    @EntityGraph(attributePaths = "areas")
    Optional<Usuario> findWithAreasById(Long id);

    @Query("select distinct u from Usuario u join u.areas a where u.rol = :rol and a.id = :areaId and u.estado = :estado order by u.nombres")
    List<Usuario> findByRolAndArea(@Param("rol") Rol rol, @Param("areaId") Long areaId, @Param("estado") EstadoCuenta estado);
}

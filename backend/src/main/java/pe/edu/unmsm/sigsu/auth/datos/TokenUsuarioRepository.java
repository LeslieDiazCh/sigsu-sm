package pe.edu.unmsm.sigsu.auth.datos;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import pe.edu.unmsm.sigsu.auth.dominio.TokenUsuario;

public interface TokenUsuarioRepository extends JpaRepository<TokenUsuario, Long> {

    @EntityGraph(attributePaths = "usuario")
    Optional<TokenUsuario> findByTokenHashAndTipo(String tokenHash, TokenUsuario.Tipo tipo);

    /** Al emitir un token nuevo, los anteriores del mismo tipo dejan de servir. */
    @Modifying
    @Query("update TokenUsuario t set t.usadoEn = :ahora where t.usuario.id = :usuarioId and t.tipo = :tipo and t.usadoEn is null")
    void invalidarAnteriores(@Param("usuarioId") Long usuarioId, @Param("tipo") TokenUsuario.Tipo tipo,
            @Param("ahora") LocalDateTime ahora);
}

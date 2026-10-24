package pe.edu.unmsm.sigsu.solicitudes.datos;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import pe.edu.unmsm.sigsu.solicitudes.dominio.SecuenciaCodigo;

public interface SecuenciaCodigoRepository extends JpaRepository<SecuenciaCodigo, Integer> {

    /** SELECT ... FOR UPDATE: dos registros simultáneos nunca obtienen el mismo número. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from SecuenciaCodigo s where s.anio = :anio")
    Optional<SecuenciaCodigo> bloquear(@Param("anio") Integer anio);
}

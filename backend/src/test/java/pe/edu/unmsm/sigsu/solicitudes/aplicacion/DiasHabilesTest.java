package pe.edu.unmsm.sigsu.solicitudes.aplicacion;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDateTime;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

/** Cierre automático a los 3 días hábiles sin respuesta (HU-23): los sábados y domingos no cuentan. */
class DiasHabilesTest {

    @ParameterizedTest(name = "{0} menos {1} días hábiles = {2}")
    @CsvSource({
            "2026-11-13T10:00, 1, 2026-11-12T10:00", // viernes → jueves
            "2026-11-16T10:00, 1, 2026-11-13T10:00", // lunes → viernes anterior
            "2026-11-16T10:00, 3, 2026-11-11T10:00", // lunes → miércoles anterior
            "2026-11-15T10:00, 3, 2026-11-11T10:00", // domingo → miércoles
            "2026-11-18T08:30, 0, 2026-11-18T08:30", // sin días
    })
    void restaDiasHabiles(LocalDateTime desde, int dias, LocalDateTime esperado) {
        assertThat(TareasProgramadas.restarDiasHabiles(desde, dias)).isEqualTo(esperado);
    }
}

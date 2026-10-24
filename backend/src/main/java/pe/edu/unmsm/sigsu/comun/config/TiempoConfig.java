package pe.edu.unmsm.sigsu.comun.config;

import java.time.Clock;
import java.time.ZoneId;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Un único reloj en hora de Lima: facilita probar plazos y vencimientos. */
@Configuration
public class TiempoConfig {

    public static final ZoneId ZONA = ZoneId.of("America/Lima");

    @Bean
    public Clock reloj() {
        return Clock.system(ZONA);
    }
}

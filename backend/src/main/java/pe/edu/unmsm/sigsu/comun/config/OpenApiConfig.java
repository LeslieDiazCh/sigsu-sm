package pe.edu.unmsm.sigsu.comun.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI sigsuOpenApi() {
        return new OpenAPI().info(new Info()
                .title("SIGSU-SM API")
                .version("v1")
                .description("Sistema Integral de Gestión de Servicios Universitarios – San Marcos. "
                        + "La autenticación usa un JWT en la cookie HttpOnly SIGSU_SESION (POST /api/v1/auth/login)."));
    }
}

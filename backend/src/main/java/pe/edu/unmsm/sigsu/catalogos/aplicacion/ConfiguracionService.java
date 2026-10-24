package pe.edu.unmsm.sigsu.catalogos.aplicacion;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.unmsm.sigsu.catalogos.datos.ConfiguracionRepository;

/** Lectura tipada de los parámetros generales (A-08). */
@Service
@Transactional(readOnly = true)
public class ConfiguracionService {

    public static final String DIAS_CIERRE_AUTOMATICO = "dias_cierre_automatico";
    public static final String PORCENTAJE_POR_VENCER = "porcentaje_por_vencer";
    public static final String EVIDENCIAS_MAXIMO = "evidencias_maximo";
    public static final String EVIDENCIA_TAMANO_MB = "evidencia_tamano_mb";

    private final ConfiguracionRepository repo;

    public ConfiguracionService(ConfiguracionRepository repo) {
        this.repo = repo;
    }

    public int entero(String clave, int porDefecto) {
        return repo.findById(clave).map(c -> {
            try {
                return Integer.parseInt(c.getValor().trim());
            } catch (NumberFormatException e) {
                return porDefecto;
            }
        }).orElse(porDefecto);
    }
}

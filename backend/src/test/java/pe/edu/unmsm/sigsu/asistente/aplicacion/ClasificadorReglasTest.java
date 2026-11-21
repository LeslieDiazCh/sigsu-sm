package pe.edu.unmsm.sigsu.asistente.aplicacion;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import pe.edu.unmsm.sigsu.catalogos.dominio.Categoria;
import pe.edu.unmsm.sigsu.catalogos.dominio.NivelUbicacion;
import pe.edu.unmsm.sigsu.catalogos.dominio.TipoCategoria;
import pe.edu.unmsm.sigsu.catalogos.dominio.Ubicacion;

/** HU-42: reglas de palabras clave del modo de respaldo (sin base de datos). */
class ClasificadorReglasTest {

    private static Categoria categoria(String nombre) {
        Categoria c = new Categoria();
        c.setNombre(nombre);
        c.setTipo(TipoCategoria.SERVICIO);
        return c;
    }

    private static Ubicacion ubicacion(String nombre, NivelUbicacion nivel, Ubicacion padre) {
        Ubicacion u = new Ubicacion();
        u.setNombre(nombre);
        u.setNivel(nivel);
        u.setPadre(padre);
        return u;
    }

    private static final List<Categoria> CATEGORIAS = List.of(categoria("Red e Internet"),
            categoria("Infraestructura de ambientes"), categoria("Proyector y multimedia"));

    @Test
    @DisplayName("Reconoce palabras completas: 'pared' no se confunde con 'red'")
    void palabraCompleta() {
        var r = ClasificadorReglas.clasificar("Hay una rajadura en la pared del aula que crece", CATEGORIAS, List.of());
        assertThat(r.categoria().getNombre()).isEqualTo("Infraestructura de ambientes");
    }

    @Test
    @DisplayName("Ignora tildes y mayúsculas")
    void sinTildes() {
        var r = ClasificadorReglas.clasificar("La CONEXIÓN a INTERNET está caída", CATEGORIAS, List.of());
        assertThat(r.categoria().getNombre()).isEqualTo("Red e Internet");
    }

    @Test
    @DisplayName("Con dos aulas del mismo número, la pista del pabellón decide; sin pista no propone ambiente")
    void ambienteAmbiguo() {
        Ubicacion sede = ubicacion("Ciudad Universitaria", NivelUbicacion.SEDE, null);
        Ubicacion antiguo = ubicacion("FISI – Pabellón antiguo", NivelUbicacion.EDIFICIO, sede);
        Ubicacion nuevo = ubicacion("FISI – Pabellón nuevo", NivelUbicacion.EDIFICIO, sede);
        Ubicacion ap = ubicacion("Aula 205 AP", NivelUbicacion.AMBIENTE, ubicacion("Piso 2", NivelUbicacion.PISO, antiguo));
        Ubicacion np = ubicacion("Aula 205 NP", NivelUbicacion.AMBIENTE, ubicacion("Piso 2", NivelUbicacion.PISO, nuevo));
        List<Ubicacion> ambientes = List.of(ap, np);

        assertThat(ClasificadorReglas.ambiente("el proyector del aula 205 del pabellón nuevo", ambientes)).contains(np);
        assertThat(ClasificadorReglas.ambiente("el proyector del aula 205 ap no prende", ambientes)).contains(ap);
        assertThat(ClasificadorReglas.ambiente("el proyector del aula 205 no prende", ambientes)).isEmpty();
    }

    @Test
    @DisplayName("Marca 'impide usar' cuando la falla ocurre en clase")
    void impideUso() {
        var r = ClasificadorReglas.clasificar("El proyector no prende y estoy en clase", CATEGORIAS, List.of());
        assertThat(r.impideUso()).isTrue();
        var r2 = ClasificadorReglas.clasificar("El ecran baja un poco torcido en el proyector", CATEGORIAS, List.of());
        assertThat(r2.impideUso()).isFalse();
    }
}

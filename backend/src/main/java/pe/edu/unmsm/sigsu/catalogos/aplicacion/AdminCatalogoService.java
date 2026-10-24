package pe.edu.unmsm.sigsu.catalogos.aplicacion;

import java.text.Normalizer;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.unmsm.sigsu.auditoria.aplicacion.AuditoriaService;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.AreaAdminDto;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.AreaRequest;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.CategoriaAdminDto;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.CategoriaRequest;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.ConfiguracionDto;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.EstadoRequest;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.PrioridadAdminDto;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.PrioridadRequest;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.UbicacionAdminDto;
import pe.edu.unmsm.sigsu.catalogos.api.AdminCatalogoDtos.UbicacionRequest;
import pe.edu.unmsm.sigsu.catalogos.api.CatalogoDtos.EstadoDto;
import pe.edu.unmsm.sigsu.catalogos.datos.AreaRepository;
import pe.edu.unmsm.sigsu.catalogos.datos.CategoriaRepository;
import pe.edu.unmsm.sigsu.catalogos.datos.ConfiguracionRepository;
import pe.edu.unmsm.sigsu.catalogos.datos.EstadoConfigRepository;
import pe.edu.unmsm.sigsu.catalogos.datos.PrioridadRepository;
import pe.edu.unmsm.sigsu.catalogos.datos.UbicacionRepository;
import pe.edu.unmsm.sigsu.catalogos.dominio.Area;
import pe.edu.unmsm.sigsu.catalogos.dominio.Categoria;
import pe.edu.unmsm.sigsu.catalogos.dominio.Configuracion;
import pe.edu.unmsm.sigsu.catalogos.dominio.EstadoConfig;
import pe.edu.unmsm.sigsu.catalogos.dominio.NivelUbicacion;
import pe.edu.unmsm.sigsu.catalogos.dominio.Prioridad;
import pe.edu.unmsm.sigsu.catalogos.dominio.Ubicacion;
import pe.edu.unmsm.sigsu.comun.error.ApiException;

/**
 * Administración de catálogos. Regla común: lo usado no se elimina, se desactiva,
 * para que el historial de las solicitudes nunca quede con referencias rotas.
 */
@Service
@Transactional
public class AdminCatalogoService {

    /** Iconos disponibles (los mismos que el frontend sabe dibujar). */
    public static final Set<String> ICONOS = Set.of("zap", "droplets", "armchair", "building-2", "monitor", "projector",
            "wifi", "key-round", "calendar-days", "file-text", "message-circle-question", "sparkles", "shield");

    /** Rango permitido de cada parámetro de configuración. */
    private static final Map<String, int[]> RANGOS = Map.of(
            ConfiguracionService.DIAS_CIERRE_AUTOMATICO, new int[] { 1, 15 },
            ConfiguracionService.PORCENTAJE_POR_VENCER, new int[] { 5, 50 },
            ConfiguracionService.EVIDENCIAS_MAXIMO, new int[] { 1, 10 },
            ConfiguracionService.EVIDENCIA_TAMANO_MB, new int[] { 1, 5 });

    private final CategoriaRepository categorias;
    private final PrioridadRepository prioridades;
    private final EstadoConfigRepository estados;
    private final AreaRepository areas;
    private final UbicacionRepository ubicaciones;
    private final ConfiguracionRepository configuracion;
    private final AuditoriaService auditoria;

    public AdminCatalogoService(CategoriaRepository categorias, PrioridadRepository prioridades,
            EstadoConfigRepository estados, AreaRepository areas, UbicacionRepository ubicaciones,
            ConfiguracionRepository configuracion, AuditoriaService auditoria) {
        this.categorias = categorias;
        this.prioridades = prioridades;
        this.estados = estados;
        this.areas = areas;
        this.ubicaciones = ubicaciones;
        this.configuracion = configuracion;
        this.auditoria = auditoria;
    }

    // ===================== Categorías (A-03)

    @Transactional(readOnly = true)
    public List<CategoriaAdminDto> categorias() {
        return categorias.findAllByOrderByNombre().stream().map(CategoriaAdminDto::de).toList();
    }

    public CategoriaAdminDto guardarCategoria(Long id, CategoriaRequest req, Long adminId) {
        Categoria c = id == null ? new Categoria() : categorias.findById(id)
                .orElseThrow(() -> ApiException.noEncontrado("No encontramos esa categoría."));
        String nombre = req.nombre().trim();
        categorias.findByNombreIgnoreCase(nombre).filter(o -> !o.getId().equals(id)).ifPresent(o -> {
            throw ApiException.validacion("nombre", "Ya existe una categoría con ese nombre.");
        });
        if (!ICONOS.contains(req.icono())) {
            throw ApiException.validacion("icono", "Elige un icono de la lista.");
        }
        c.setNombre(nombre);
        c.setEjemplos(req.ejemplos().trim());
        c.setIcono(req.icono());
        c.setTipo(req.tipo());
        c.setArea(areas.findById(req.areaId()).filter(Area::isActivo)
                .orElseThrow(() -> ApiException.validacion("areaId", "Elige un área activa.")));
        c.setPrioridad(prioridades.findById(req.prioridadId()).filter(Prioridad::isActivo)
                .orElseThrow(() -> ApiException.validacion("prioridadId", "Elige una prioridad activa.")));
        categorias.save(c);
        auditoria.registrar(adminId, id == null ? "CATEGORIA_CREADA" : "CATEGORIA_EDITADA", "categoria",
                String.valueOf(c.getId()), nombre + " · " + c.getArea().getNombre());
        return CategoriaAdminDto.de(c);
    }

    public CategoriaAdminDto activarCategoria(Long id, boolean activo, Long adminId) {
        Categoria c = categorias.findById(id).orElseThrow(() -> ApiException.noEncontrado("No encontramos esa categoría."));
        if (activo && !c.getArea().isActivo()) {
            throw ApiException.conflicto("Su área (" + c.getArea().getNombre() + ") está inactiva. Actívala primero.");
        }
        c.setActivo(activo);
        auditoria.registrar(adminId, activo ? "CATEGORIA_ACTIVADA" : "CATEGORIA_DESACTIVADA", "categoria", String.valueOf(id), c.getNombre());
        return CategoriaAdminDto.de(c);
    }

    // ===================== Prioridades (A-04)

    @Transactional(readOnly = true)
    public List<PrioridadAdminDto> prioridades() {
        return prioridades.findAllByOrderByOrden().stream().map(PrioridadAdminDto::de).toList();
    }

    /** Un cambio de plazo aplica solo a las solicitudes nuevas: la fecha límite ya calculada no se toca. */
    public PrioridadAdminDto guardarPrioridad(Long id, PrioridadRequest req, Long adminId) {
        Prioridad p;
        String antes = "";
        if (id == null) {
            p = new Prioridad();
            String codigo = codigo(req.nombre());
            if (prioridades.findByCodigo(codigo).isPresent()) {
                throw ApiException.validacion("nombre", "Ya existe una prioridad con ese nombre.");
            }
            p.setCodigo(codigo);
        } else {
            p = prioridades.findById(id).orElseThrow(() -> ApiException.noEncontrado("No encontramos esa prioridad."));
            antes = p.getNombre() + " " + p.getPlazoHoras() + " h → ";
        }
        p.setNombre(req.nombre().trim());
        p.setColor(req.color().toUpperCase(Locale.ROOT));
        p.setPlazoHoras(req.plazoHoras());
        p.setOrden(req.orden());
        prioridades.save(p);
        auditoria.registrar(adminId, id == null ? "PRIORIDAD_CREADA" : "PRIORIDAD_EDITADA", "prioridad",
                String.valueOf(p.getId()), antes + p.getNombre() + " " + p.getPlazoHoras() + " h");
        return PrioridadAdminDto.de(p);
    }

    public PrioridadAdminDto activarPrioridad(Long id, boolean activo, Long adminId) {
        Prioridad p = prioridades.findById(id).orElseThrow(() -> ApiException.noEncontrado("No encontramos esa prioridad."));
        if (!activo && categorias.existsByPrioridadIdAndActivoTrue(id)) {
            throw ApiException.conflicto("Hay categorías activas que usan esta prioridad por defecto. Cámbialas antes de desactivarla.");
        }
        p.setActivo(activo);
        auditoria.registrar(adminId, activo ? "PRIORIDAD_ACTIVADA" : "PRIORIDAD_DESACTIVADA", "prioridad", String.valueOf(id), p.getNombre());
        return PrioridadAdminDto.de(p);
    }

    // ===================== Estados (A-05): solo presentación; el flujo es regla del backend

    public EstadoDto guardarEstado(String codigo, EstadoRequest req, Long adminId) {
        EstadoConfig e = estados.findById(codigo).orElseThrow(() -> ApiException.noEncontrado("No encontramos ese estado."));
        String antes = e.getNombre();
        e.setNombre(req.nombre().trim());
        e.setDescripcion(req.descripcion().trim());
        e.setColor(req.color().toUpperCase(Locale.ROOT));
        auditoria.registrar(adminId, "ESTADO_EDITADO", "estado", codigo, antes + " → " + e.getNombre());
        return EstadoDto.de(e);
    }

    // ===================== Áreas (A-06)

    @Transactional(readOnly = true)
    public List<AreaAdminDto> areas() {
        return areas.findAllByOrderByNombre().stream()
                .map(a -> AreaAdminDto.de(a, categorias.countByAreaIdAndActivoTrue(a.getId()))).toList();
    }

    public AreaAdminDto guardarArea(Long id, AreaRequest req, Long adminId) {
        Area a = id == null ? new Area() : areas.findById(id).orElseThrow(() -> ApiException.noEncontrado("No encontramos esa área."));
        String nombre = req.nombre().trim();
        areas.findByNombreIgnoreCase(nombre).filter(o -> !o.getId().equals(id)).ifPresent(o -> {
            throw ApiException.validacion("nombre", "Ya existe un área con ese nombre.");
        });
        a.setNombre(nombre);
        a.setCorreo(req.correo() == null || req.correo().isBlank() ? null : req.correo().trim().toLowerCase(Locale.ROOT));
        areas.save(a);
        auditoria.registrar(adminId, id == null ? "AREA_CREADA" : "AREA_EDITADA", "area", String.valueOf(a.getId()), nombre);
        return AreaAdminDto.de(a, categorias.countByAreaIdAndActivoTrue(a.getId()));
    }

    public AreaAdminDto activarArea(Long id, boolean activo, Long adminId) {
        Area a = areas.findById(id).orElseThrow(() -> ApiException.noEncontrado("No encontramos esa área."));
        long activas = categorias.countByAreaIdAndActivoTrue(id);
        if (!activo && activas > 0) {
            throw ApiException.conflicto("El área tiene " + activas + " categoría(s) activa(s). Muévelas a otra área o desactívalas primero.");
        }
        a.setActivo(activo);
        auditoria.registrar(adminId, activo ? "AREA_ACTIVADA" : "AREA_DESACTIVADA", "area", String.valueOf(id), a.getNombre());
        return AreaAdminDto.de(a, activas);
    }

    // ===================== Ubicaciones (A-07)

    @Transactional(readOnly = true)
    public List<UbicacionAdminDto> ubicaciones() {
        return ubicaciones.findAll().stream()
                .sorted(Comparator.comparing(Ubicacion::getNombre, String.CASE_INSENSITIVE_ORDER))
                .map(UbicacionAdminDto::de).toList();
    }

    /** El nivel se deduce del padre: sin padre es sede; un ambiente no tiene hijos. */
    public UbicacionAdminDto crearUbicacion(UbicacionRequest req, Long adminId) {
        Ubicacion u = new Ubicacion();
        if (req.padreId() == null) {
            u.setNivel(NivelUbicacion.SEDE);
        } else {
            Ubicacion padre = ubicaciones.findById(req.padreId())
                    .orElseThrow(() -> ApiException.validacion("padreId", "No encontramos la ubicación superior."));
            if (padre.getNivel() == NivelUbicacion.AMBIENTE) {
                throw ApiException.validacion("padreId", "Un ambiente no puede contener otras ubicaciones.");
            }
            u.setPadre(padre);
            u.setNivel(NivelUbicacion.values()[padre.getNivel().ordinal() + 1]);
        }
        u.setNombre(req.nombre().trim());
        ubicaciones.save(u);
        auditoria.registrar(adminId, "UBICACION_CREADA", "ubicacion", String.valueOf(u.getId()), u.getNivel() + " " + u.getNombre());
        return UbicacionAdminDto.de(u);
    }

    public UbicacionAdminDto renombrarUbicacion(Long id, UbicacionRequest req, Long adminId) {
        Ubicacion u = ubicaciones.findById(id).orElseThrow(() -> ApiException.noEncontrado("No encontramos esa ubicación."));
        String antes = u.getNombre();
        u.setNombre(req.nombre().trim());
        auditoria.registrar(adminId, "UBICACION_EDITADA", "ubicacion", String.valueOf(id), antes + " → " + u.getNombre());
        return UbicacionAdminDto.de(u);
    }

    public UbicacionAdminDto activarUbicacion(Long id, boolean activo, Long adminId) {
        Ubicacion u = ubicaciones.findById(id).orElseThrow(() -> ApiException.noEncontrado("No encontramos esa ubicación."));
        u.setActivo(activo);
        auditoria.registrar(adminId, activo ? "UBICACION_ACTIVADA" : "UBICACION_DESACTIVADA", "ubicacion", String.valueOf(id), u.getNombre());
        return UbicacionAdminDto.de(u);
    }

    // ===================== Configuración (A-08)

    @Transactional(readOnly = true)
    public List<ConfiguracionDto> configuracion() {
        return configuracion.findAll().stream().sorted(Comparator.comparing(Configuracion::getClave)).map(this::aDto).toList();
    }

    public ConfiguracionDto guardarConfiguracion(String clave, String valor, Long adminId) {
        Configuracion c = configuracion.findById(clave).orElseThrow(() -> ApiException.noEncontrado("No encontramos ese parámetro."));
        int[] rango = RANGOS.getOrDefault(clave, new int[] { 0, Integer.MAX_VALUE });
        int numero;
        try {
            numero = Integer.parseInt(valor.trim());
        } catch (NumberFormatException e) {
            throw ApiException.validacion("valor", "Ingresa un número entero.");
        }
        if (numero < rango[0] || numero > rango[1]) {
            throw ApiException.validacion("valor", "Ingresa un valor entre " + rango[0] + " y " + rango[1] + ".");
        }
        String antes = c.getValor();
        c.setValor(String.valueOf(numero));
        auditoria.registrar(adminId, "CONFIGURACION_EDITADA", "configuracion", clave, antes + " → " + numero);
        return aDto(c);
    }

    private ConfiguracionDto aDto(Configuracion c) {
        int[] rango = RANGOS.getOrDefault(c.getClave(), new int[] { 0, Integer.MAX_VALUE });
        return new ConfiguracionDto(c.getClave(), c.getValor(), c.getDescripcion(), rango[0], rango[1]);
    }

    /** "Muy alta" → "MUY_ALTA" */
    private static String codigo(String nombre) {
        String sinTildes = Normalizer.normalize(nombre.trim(), Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        return sinTildes.toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9]+", "_").replaceAll("^_|_$", "");
    }
}

import { Plus, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { solicitudesApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { Boton } from '../../components/ui/Boton'
import { ErrorCarga, EsqueletoLista, Vacio } from '../../components/ui/Estados'
import { Paginacion, Segmentado } from '../../components/ui/Navegacion'
import { useCarga } from '../../hooks/useCarga'
import { useCatalogos } from '../../hooks/useCatalogos'
import { ESTADOS_ABIERTOS } from '../../utils/dominio'
import { TablaSolicitudes } from './componentes'

const GRUPOS = {
  abiertas: { texto: 'Abiertas', estado: ESTADOS_ABIERTOS },
  'por-confirmar': { texto: 'Por confirmar', estado: ['RESUELTA'] },
  cerradas: { texto: 'Cerradas', estado: ['CERRADA'] },
  todas: { texto: 'Todas', estado: [] },
  siguiendo: { texto: 'Que sigo', vista: 'SIGUIENDO' },
}

/** S-04 Mis solicitudes. Los filtros viajan en la URL (se pueden compartir y volver atrás). */
export function MisSolicitudes() {
  const [params, setParams] = useSearchParams()
  const catalogos = useCatalogos()
  const grupo = GRUPOS[params.get('grupo')] ? params.get('grupo') : 'abiertas'
  const categoriaId = params.get('categoria') || ''
  const q = params.get('q') || ''
  const pagina = Number(params.get('pagina') || 0)
  const [busqueda, setBusqueda] = useState(q)

  useEffect(() => {
    document.title = 'Mis solicitudes · SIGSU-SM'
  }, [])

  function actualizar(cambios) {
    const nuevos = new URLSearchParams(params)
    Object.entries(cambios).forEach(([k, v]) => (v === '' || v === null ? nuevos.delete(k) : nuevos.set(k, v)))
    setParams(nuevos, { replace: true })
  }

  // Búsqueda con espera (debounce): no consulta en cada tecla.
  useEffect(() => {
    const id = setTimeout(() => {
      if (busqueda !== q) actualizar({ q: busqueda, pagina: '' })
    }, 350)
    return () => clearTimeout(id)
  }, [busqueda]) // eslint-disable-line react-hooks/exhaustive-deps

  const { datos, error, cargando, recargar } = useCarga(
    (signal) =>
      solicitudesApi.listar(
        { estado: GRUPOS[grupo].estado, vista: GRUPOS[grupo].vista, categoriaId, q, pagina, tamano: 10, orden: 'recientes' },
        signal,
      ),
    [grupo, categoriaId, q, pagina],
  )

  const hayFiltros = categoriaId || q

  return (
    <div className="pila pila--l">
      <Encabezado
        titulo="Mis solicitudes"
        acciones={
          <Link to="/solicitudes/nueva" className="btn btn--primario">
            <Plus size={18} aria-hidden /> Registrar solicitud
          </Link>
        }
      />

      <div className="tarjeta pila">
        <Segmentado
          etiqueta="Filtrar por estado"
          valor={grupo}
          alCambiar={(g) => actualizar({ grupo: g, pagina: '' })}
          opciones={Object.entries(GRUPOS).map(([valor, g]) => ({ valor, texto: g.texto }))}
        />
        <div className="barra-filtros">
          <div className="campo barra-filtros__busqueda">
            <label className="campo__etiqueta" htmlFor="buscar">
              Buscar
            </label>
            <div className="busqueda">
              <Search size={18} aria-hidden />
              <input
                id="buscar"
                className="entrada"
                type="search"
                placeholder="Código o texto de la descripción"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
          </div>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="categoria">
              Categoría
            </label>
            <select id="categoria" className="entrada" value={categoriaId} onChange={(e) => actualizar({ categoria: e.target.value, pagina: '' })}>
              <option value="">Todas</option>
              {catalogos?.categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error ? (
          <ErrorCarga error={error} alReintentar={recargar} />
        ) : cargando && !datos ? (
          <EsqueletoLista />
        ) : datos.total === 0 ? (
          hayFiltros ? (
            <Vacio
              icono={Search}
              titulo="Ninguna solicitud coincide"
              accion={
                <Boton
                  variante="secundario"
                  onClick={() => {
                    setBusqueda('')
                    actualizar({ q: '', categoria: '', pagina: '' })
                  }}
                >
                  Limpiar filtros
                </Boton>
              }
            />
          ) : (
            <Vacio
              titulo={grupo === 'siguiendo' ? 'No sigues ninguna solicitud' : `No tienes solicitudes ${GRUPOS[grupo].texto.toLowerCase()}`}
              accion={
                <Link to="/solicitudes/nueva" className="btn btn--primario">
                  <Plus size={18} aria-hidden /> Registrar solicitud
                </Link>
              }
            />
          )
        ) : (
          <>
            <TablaSolicitudes solicitudes={datos.contenido} columnas={['responsable', 'registro', 'actualizada']} />
            <Paginacion pagina={datos.pagina} totalPaginas={datos.totalPaginas} total={datos.total} alCambiar={(p) => actualizar({ pagina: p || '' })} />
          </>
        )}
      </div>
    </div>
  )
}

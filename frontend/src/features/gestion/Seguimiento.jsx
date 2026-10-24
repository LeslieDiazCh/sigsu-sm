import { Download, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { solicitudesApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { useSesion } from '../../app/sesion'
import { Boton } from '../../components/ui/Boton'
import { ErrorCarga, EsqueletoLista, Vacio } from '../../components/ui/Estados'
import { Paginacion } from '../../components/ui/Navegacion'
import { useToast } from '../../components/ui/Toast'
import { useCarga } from '../../hooks/useCarga'
import { useCatalogos } from '../../hooks/useCatalogos'
import { ESTADOS, ESTADOS_ABIERTOS, ORDEN_ESTADOS } from '../../utils/dominio'
import { fechaHora } from '../../utils/fechas'
import { TablaSolicitudes } from '../solicitudes/componentes'

/** Convierte el parámetro de la URL en la lista de estados ("pendientes" es un atajo del dashboard). */
function estadosDe(valor) {
  if (!valor) return []
  if (valor === 'pendientes') return ESTADOS_ABIERTOS
  return valor.split(',').filter((e) => ESTADOS[e])
}

function aCsv(filas) {
  const escapar = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`
  const cabecera = ['Código', 'Categoría', 'Ubicación', 'Estado', 'Prioridad', 'Solicitante', 'Responsable', 'Registro', 'Fecha límite', 'Vencida']
  const cuerpo = filas.map((s) =>
    [s.codigo, s.categoria.nombre, s.ubicacion, ESTADOS[s.estado].nombre, s.prioridad.nombre, s.solicitante.nombreCompleto, s.tecnico?.nombreCompleto ?? 'Sin asignar', fechaHora(s.fechaRegistro), fechaHora(s.fechaLimite), s.vencida ? 'Sí' : 'No']
      .map(escapar)
      .join(','),
  )
  return '﻿' + [cabecera.map(escapar).join(','), ...cuerpo].join('\r\n')
}

/** U-04 Seguimiento: franja de estados (estilo Jiron) + tabla con filtros combinables que viajan en la URL. */
export function Seguimiento() {
  const { usuario } = useSesion()
  const catalogos = useCatalogos()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const [busqueda, setBusqueda] = useState(params.get('q') || '')
  const [exportando, setExportando] = useState(false)

  const filtros = {
    estado: estadosDe(params.get('estado')),
    prioridadId: params.get('prioridad') || '',
    categoriaId: params.get('categoria') || '',
    areaId: params.get('area') || '',
    tecnicoId: params.get('tecnico') || '',
    vencidas: params.get('vencidas') ? true : '',
    desde: params.get('desde') || '',
    hasta: params.get('hasta') || '',
    q: params.get('q') || '',
  }
  const pagina = Number(params.get('pagina') || 0)
  const clave = params.toString()

  useEffect(() => {
    document.title = 'Seguimiento · SIGSU-SM'
  }, [])

  const actualizar = (cambios) => {
    const nuevos = new URLSearchParams(params)
    Object.entries(cambios).forEach(([k, v]) => (v === '' || v === null || v === undefined ? nuevos.delete(k) : nuevos.set(k, v)))
    nuevos.delete('pagina')
    if (cambios.pagina) nuevos.set('pagina', cambios.pagina)
    setParams(nuevos, { replace: true })
  }

  useEffect(() => {
    const id = setTimeout(() => busqueda !== filtros.q && actualizar({ q: busqueda }), 350)
    return () => clearTimeout(id)
  }, [busqueda]) // eslint-disable-line react-hooks/exhaustive-deps

  const lista = useCarga((signal) => solicitudesApi.listar({ ...filtros, pagina, tamano: 15, orden: 'limite' }, signal), [clave])

  // Conteo por estado con los mismos filtros (sin el filtro de estado).
  const conteos = useCarga(
    async (signal) => {
      const { estado: _e, ...resto } = filtros
      const totales = await Promise.all(ORDEN_ESTADOS.map((e) => solicitudesApi.listar({ ...resto, estado: [e], tamano: 1 }, signal).then((p) => p.total)))
      return Object.fromEntries(ORDEN_ESTADOS.map((e, i) => [e, totales[i]]))
    },
    [clave.replace(/(^|&)(estado|pagina)=[^&]*/g, '')],
  )

  const exportar = async () => {
    setExportando(true)
    try {
      const filas = []
      for (let p = 0; p < 20; p++) {
        const r = await solicitudesApi.listar({ ...filtros, pagina: p, tamano: 100, orden: 'limite' })
        filas.push(...r.contenido)
        if (p + 1 >= r.totalPaginas) break
      }
      const url = URL.createObjectURL(new Blob([aCsv(filas)], { type: 'text/csv;charset=utf-8' }))
      const a = document.createElement('a')
      a.href = url
      a.download = `seguimiento-${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      URL.revokeObjectURL(url)
      toast.exito(`Exportamos ${filas.length} solicitudes.`)
    } catch (e) {
      toast.error(e.message)
    } finally {
      setExportando(false)
    }
  }

  const hayFiltros = [...params.keys()].some((k) => k !== 'pagina')
  const estadoUnico = filtros.estado.length === 1 ? filtros.estado[0] : null
  const areas = usuario.rol === 'ADMINISTRADOR' ? catalogos?.areas || [] : usuario.areas

  return (
    <div className="pila pila--l">
      <Encabezado
        titulo={usuario.rol === 'ADMINISTRADOR' ? 'Todas las solicitudes' : 'Seguimiento'}
        acciones={
          <Boton variante="secundario" icono={Download} cargando={exportando} textoCargando="Exportando…" onClick={exportar}>
            Exportar CSV
          </Boton>
        }
      />

      <div className="franja-estados" role="group" aria-label="Filtrar por estado">
        {ORDEN_ESTADOS.map((e) => {
          const meta = ESTADOS[e]
          return (
            <button key={e} type="button" className="estado-columna" aria-pressed={estadoUnico === e} onClick={() => actualizar({ estado: estadoUnico === e ? '' : e })}>
              <span className={`insignia insignia--${e.toLowerCase()}`}>
                <meta.icono aria-hidden /> {meta.nombre}
              </span>
              <span className="estado-columna__numero">{conteos.datos ? conteos.datos[e] : '–'}</span>
            </button>
          )
        })}
      </div>

      <div className="tarjeta pila">
        <div className="barra-filtros">
          <div className="campo barra-filtros__busqueda">
            <label className="campo__etiqueta" htmlFor="buscar-seg">
              Buscar
            </label>
            <div className="busqueda">
              <Search size={18} aria-hidden />
              <input id="buscar-seg" className="entrada" type="search" placeholder="Código o descripción" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
            </div>
          </div>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="f-prio">
              Prioridad
            </label>
            <select id="f-prio" className="entrada" value={filtros.prioridadId} onChange={(e) => actualizar({ prioridad: e.target.value })}>
              <option value="">Todas</option>
              {catalogos?.prioridades.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="f-cat">
              Categoría
            </label>
            <select id="f-cat" className="entrada" value={filtros.categoriaId} onChange={(e) => actualizar({ categoria: e.target.value })}>
              <option value="">Todas</option>
              {catalogos?.categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>
          {areas.length > 1 && (
            <div className="campo">
              <label className="campo__etiqueta" htmlFor="f-area">
                Área
              </label>
              <select id="f-area" className="entrada" value={filtros.areaId} onChange={(e) => actualizar({ area: e.target.value })}>
                <option value="">Todas</option>
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nombre}
                  </option>
                ))}
              </select>
            </div>
          )}
          <label className="casilla" style={{ flex: '0 0 auto', alignItems: 'center' }}>
            <input type="checkbox" checked={!!filtros.vencidas} onChange={(e) => actualizar({ vencidas: e.target.checked ? '1' : '' })} />
            Solo vencidas
          </label>
          {hayFiltros && (
            <Boton
              variante="fantasma"
              icono={X}
              onClick={() => {
                setBusqueda('')
                setParams({}, { replace: true })
              }}
              style={{ flex: '0 0 auto' }}
            >
              Limpiar filtros
            </Boton>
          )}
        </div>

        {lista.error ? (
          <ErrorCarga error={lista.error} alReintentar={lista.recargar} />
        ) : lista.cargando && !lista.datos ? (
          <EsqueletoLista />
        ) : lista.datos.total === 0 ? (
          <Vacio icono={Search} titulo="Ninguna solicitud coincide con los filtros" />
        ) : (
          <>
            <TablaSolicitudes solicitudes={lista.datos.contenido} columnas={['prioridad', 'responsable', 'limite']} />
            <Paginacion pagina={lista.datos.pagina} totalPaginas={lista.datos.totalPaginas} total={lista.datos.total} alCambiar={(p) => actualizar({ pagina: String(p) })} />
          </>
        )}
      </div>
    </div>
  )
}

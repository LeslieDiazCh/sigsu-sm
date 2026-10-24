import { Pencil, Search, UserPlus, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { adminApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { Persona } from '../../components/ui/Avatar'
import { ErrorCarga, EsqueletoLista, Vacio } from '../../components/ui/Estados'
import { Paginacion } from '../../components/ui/Navegacion'
import { useCarga } from '../../hooks/useCarga'
import { useCatalogos } from '../../hooks/useCatalogos'
import { ROLES, TIPOS_SOLICITANTE } from '../../utils/dominio'
import { hace } from '../../utils/fechas'

const ESTADOS_CUENTA = {
  ACTIVO: { texto: 'Activo', clase: 'resuelta' },
  INACTIVO: { texto: 'Inactivo', clase: 'cerrada' },
  PENDIENTE_VERIFICACION: { texto: 'Sin verificar', clase: 'en_evaluacion' },
}

export function InsigniaCuenta({ estado }) {
  const e = ESTADOS_CUENTA[estado]
  return <span className={`insignia insignia--${e.clase}`}>{e.texto}</span>
}

/** A-01 Usuarios: filtros por rol, estado, área y búsqueda (en la URL). */
export function Usuarios() {
  const [params, setParams] = useSearchParams()
  const navegar = useNavigate()
  const catalogos = useCatalogos()
  const [busqueda, setBusqueda] = useState(params.get('q') || '')
  const filtros = {
    rol: params.get('rol') || '',
    estado: params.get('estado') || '',
    areaId: params.get('area') || '',
    q: params.get('q') || '',
    pagina: Number(params.get('pagina') || 0),
  }

  function actualizar(cambios) {
    const nuevos = new URLSearchParams(params)
    Object.entries(cambios).forEach(([k, v]) => (v === '' || v === null ? nuevos.delete(k) : nuevos.set(k, v)))
    if (!('pagina' in cambios)) nuevos.delete('pagina')
    setParams(nuevos, { replace: true })
  }

  useEffect(() => {
    document.title = 'Usuarios · SIGSU-SM'
  }, [])

  useEffect(() => {
    const id = setTimeout(() => busqueda !== filtros.q && actualizar({ q: busqueda }), 350)
    return () => clearTimeout(id)
  }, [busqueda]) // eslint-disable-line react-hooks/exhaustive-deps

  const { datos, error, cargando, recargar } = useCarga((signal) => adminApi.usuarios(filtros, signal), [params.toString()])

  return (
    <div className="pila pila--l">
      <Encabezado
        titulo="Usuarios"
        acciones={
          <Link to="/admin/usuarios/nuevo" className="btn btn--primario">
            <UserPlus size={18} aria-hidden /> Nuevo usuario
          </Link>
        }
      />
      <div className="tarjeta pila">
        <div className="barra-filtros">
          <div className="campo barra-filtros__busqueda">
            <label className="campo__etiqueta" htmlFor="u-q">
              Buscar
            </label>
            <div className="busqueda">
              <Search size={18} aria-hidden />
              <input id="u-q" className="entrada" type="search" placeholder="Nombre o correo" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
            </div>
          </div>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="u-rol">
              Rol
            </label>
            <select id="u-rol" className="entrada" value={filtros.rol} onChange={(e) => actualizar({ rol: e.target.value })}>
              <option value="">Todos</option>
              {Object.entries(ROLES).map(([v, t]) => (
                <option key={v} value={v}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="u-estado">
              Estado
            </label>
            <select id="u-estado" className="entrada" value={filtros.estado} onChange={(e) => actualizar({ estado: e.target.value })}>
              <option value="">Todos</option>
              {Object.entries(ESTADOS_CUENTA).map(([v, e]) => (
                <option key={v} value={v}>
                  {e.texto}
                </option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="u-area">
              Área
            </label>
            <select id="u-area" className="entrada" value={filtros.areaId} onChange={(e) => actualizar({ area: e.target.value })}>
              <option value="">Todas</option>
              {catalogos?.areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nombre}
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
          <Vacio icono={Users} titulo="Ningún usuario coincide" />
        ) : (
          <>
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead>
                  <tr>
                    <th scope="col">Usuario</th>
                    <th scope="col">Rol</th>
                    <th scope="col">Área(s) o tipo</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Último acceso</th>
                    <th scope="col">
                      <span className="solo-lector">Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {datos.contenido.map((u) => (
                    <tr key={u.id} className="fila-enlace" onClick={() => navegar(`/admin/usuarios/${u.id}`)}>
                      <td>
                        <Persona usuario={u} detalle={u.correo} />
                      </td>
                      <td>
                        <span className="insignia insignia--neutra">{ROLES[u.rol]}</span>
                      </td>
                      <td className="texto-s" style={{ maxWidth: 260 }}>
                        {u.areas.length ? u.areas.map((a) => a.nombre).join(', ') : u.tipoSolicitante ? TIPOS_SOLICITANTE[u.tipoSolicitante] : '—'}
                      </td>
                      <td>
                        <InsigniaCuenta estado={u.estado} />
                      </td>
                      <td className="texto-suave texto-s">{u.ultimoAcceso ? hace(u.ultimoAcceso) : 'Nunca'}</td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <Link to={`/admin/usuarios/${u.id}`} className="btn btn--secundario btn--s">
                          <Pencil size={14} aria-hidden /> Editar
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Paginacion pagina={datos.pagina} totalPaginas={datos.totalPaginas} total={datos.total} alCambiar={(p) => actualizar({ pagina: String(p) })} />
          </>
        )}
      </div>
    </div>
  )
}

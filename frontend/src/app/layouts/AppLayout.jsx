import {
  Building2,
  Flag,
  MapPin,
  ScrollText,
  Settings,
  ShieldCheck,
  Tags,
  Workflow,
  ChartPie,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  History,
  House,
  Inbox,
  ListFilter,
  LogOut,
  Menu,
  CirclePlus,
  CircleUserRound,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { solicitudesApi } from '../../api/servicios'
import { Marca } from '../../components/Marca'
import { Avatar, Persona } from '../../components/ui/Avatar'
import { Ilustracion3D } from '../../components/ui/Ilustracion3D'
import { Asistente } from '../../features/asistente/Asistente'
import { PanelNotificaciones } from '../../features/notificaciones/PanelNotificaciones'
import { useTablasApilables } from '../../hooks/useTablasApilables'
import { ROLES } from '../../utils/dominio'
import { useSesion } from '../sesion'
import '../../styles/app.css'

/** Menú según el rol (sección 6 de vistas). El backend aplica las mismas reglas en cada endpoint. */
function menuDeRol(rol) {
  switch (rol) {
    case 'SOLICITANTE':
      return [
        {
          titulo: 'Principal',
          items: [
            { a: '/inicio', texto: 'Inicio', icono: House },
            { a: '/solicitudes/nueva', texto: 'Registrar solicitud', icono: CirclePlus },
            { a: '/solicitudes', texto: 'Mis solicitudes', icono: ClipboardList, exacto: true },
          ],
        },
      ]
    case 'TECNICO':
      return [
        {
          titulo: 'Mi trabajo',
          items: [
            { a: '/bandeja', texto: 'Mi bandeja', icono: Inbox },
            { a: '/historial', texto: 'Historial de atenciones', icono: History },
          ],
        },
      ]
    case 'SUPERVISOR':
      return [
        {
          titulo: 'Gestión',
          items: [
            { a: '/por-evaluar', texto: 'Por evaluar', icono: ClipboardCheck, contador: 'porEvaluar' },
            { a: '/seguimiento', texto: 'Seguimiento', icono: ListFilter },
            { a: '/dashboard', texto: 'Dashboard', icono: ChartPie },
            { a: '/equipo', texto: 'Equipo', icono: Users },
          ],
        },
      ]
    default:
      return [
        {
          titulo: 'Administración',
          items: [
            { a: '/admin/usuarios', texto: 'Usuarios', icono: Users },
            { a: '/admin/roles', texto: 'Roles y permisos', icono: ShieldCheck },
          ],
        },
        {
          titulo: 'Catálogos',
          items: [
            { a: '/admin/categorias', texto: 'Categorías', icono: Tags },
            { a: '/admin/prioridades', texto: 'Prioridades', icono: Flag },
            { a: '/admin/estados', texto: 'Estados', icono: Workflow },
            { a: '/admin/areas', texto: 'Áreas', icono: Building2 },
            { a: '/admin/ubicaciones', texto: 'Ubicaciones', icono: MapPin },
          ],
        },
        {
          titulo: 'Sistema',
          items: [
            { a: '/admin/configuracion', texto: 'Configuración', icono: Settings },
            { a: '/admin/auditoria', texto: 'Auditoría', icono: ScrollText },
            { a: '/seguimiento', texto: 'Solicitudes', icono: ListFilter },
            { a: '/dashboard', texto: 'Dashboard', icono: ChartPie },
          ],
        },
      ]
  }
}

export function AppLayout() {
  const { usuario, cerrarSesion } = useSesion()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [porEvaluar, setPorEvaluar] = useState(null)
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const refContenido = useTablasApilables()

  useEffect(() => setMenuAbierto(false), [ubicacion.pathname])

  // Contador de "Por evaluar" del supervisor (se actualiza al navegar).
  useEffect(() => {
    if (usuario?.rol !== 'SUPERVISOR') return
    solicitudesApi
      .listar({ estado: ['REGISTRADA'], tamano: 1 })
      .then((p) => setPorEvaluar(p.total))
      .catch(() => {})
  }, [usuario?.rol, ubicacion.pathname])

  const salir = async () => {
    await cerrarSesion()
    navegar('/login', { replace: true })
  }

  const contadores = { porEvaluar }

  return (
    <div className={`app ${menuAbierto ? 'app--menu-abierto' : ''}`}>
      <a href="#contenido" className="saltar-contenido">
        Saltar al contenido
      </a>

      <aside className="sidebar" aria-label="Menú principal">
        <div className="sidebar__panel">
          <Marca />
          <nav className="menu">
            {menuDeRol(usuario.rol).map((grupo) => (
              <div key={grupo.titulo} className="menu__grupo">
                <span className="menu__titulo">{grupo.titulo}</span>
                {grupo.items.map((item) => (
                  <NavLink key={item.a} to={item.a} end={item.exacto} className="menu__enlace">
                    <item.icono size={20} aria-hidden />
                    {item.texto}
                    {item.contador && contadores[item.contador] > 0 && (
                      <span className="menu__contador" aria-label={`${contadores[item.contador]} pendientes`}>
                        {contadores[item.contador]}
                      </span>
                    )}
                    <ChevronRight size={16} className="menu__flecha" aria-hidden />
                  </NavLink>
                ))}
              </div>
            ))}
            <div className="menu__grupo">
              <span className="menu__titulo">Cuenta</span>
              <NavLink to="/perfil" className="menu__enlace">
                <CircleUserRound size={20} aria-hidden />
                Mi perfil
                <ChevronRight size={16} className="menu__flecha" aria-hidden />
              </NavLink>
            </div>
          </nav>

          {usuario.rol === 'SOLICITANTE' && (
            <div className="sidebar__promo">
              <Ilustracion3D variante="mini" />
              <Link to="/solicitudes/nueva" className="btn btn--primario btn--s btn--bloque" style={{ marginTop: 10 }}>
                Registrar solicitud
              </Link>
            </div>
          )}

          <div className="sidebar__usuario" style={usuario.rol === 'SOLICITANTE' ? undefined : { marginTop: 'auto' }}>
            <Persona usuario={usuario} detalle={ROLES[usuario.rol]} tamano={36} />
            <button type="button" className="btn btn--fantasma btn--icono" onClick={salir} aria-label="Cerrar sesión" title="Cerrar sesión">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
      <button type="button" className="fondo-menu" aria-label="Cerrar menú" onClick={() => setMenuAbierto(false)} tabIndex={-1} />

      <div className="principal">
        <header className="barra-superior">
          <button
            type="button"
            className="boton-icono barra-superior__menu"
            onClick={() => setMenuAbierto(true)}
            aria-label="Abrir menú"
            aria-expanded={menuAbierto}
          >
            <Menu size={20} />
          </button>
          <PanelNotificaciones />
          <Link to="/perfil" className="boton-avatar" aria-label="Mi perfil">
            <Avatar avatar={usuario.avatar} nombre={usuario.nombreCompleto} tamano={42} />
          </Link>
        </header>
        <main id="contenido" tabIndex={-1} ref={refContenido}>
          <Outlet />
        </main>
      </div>
      <Asistente />
    </div>
  )
}

/** Encabezado de cada página: título = nombre de la vista, migas de pan y acciones. */
export function Encabezado({ titulo, subtitulo, migas, acciones, extra }) {
  useEffect(() => {
    document.title = `${titulo} · SIGSU-SM`
  }, [titulo])
  return (
    <div className="encabezado">
      <div className="encabezado__textos">
        {migas && (
          <nav className="encabezado__miga" aria-label="Migas de pan">
            {migas.map((m, i) => (
              <span key={m.texto} className="fila" style={{ gap: 6 }}>
                {i > 0 && <ChevronRight size={14} aria-hidden />}
                {m.a ? <Link to={m.a}>{m.texto}</Link> : <span aria-current="page">{m.texto}</span>}
              </span>
            ))}
          </nav>
        )}
        <h1>{titulo}</h1>
        {subtitulo && <p className="encabezado__subtitulo">{subtitulo}</p>}
        {extra && <div className="encabezado__extra">{extra}</div>}
      </div>
      {acciones && <div className="encabezado__acciones">{acciones}</div>}
    </div>
  )
}

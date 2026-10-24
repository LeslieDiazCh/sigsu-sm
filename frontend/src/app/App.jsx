import { LoaderCircle } from 'lucide-react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { Areas } from '../features/admin/Areas'
import { Auditoria } from '../features/admin/Auditoria'
import { Categorias } from '../features/admin/Categorias'
import { Configuracion } from '../features/admin/Configuracion'
import { Estados } from '../features/admin/Estados'
import { Prioridades } from '../features/admin/Prioridades'
import { Roles } from '../features/admin/Roles'
import { Ubicaciones } from '../features/admin/Ubicaciones'
import { UsuarioFormulario } from '../features/admin/UsuarioFormulario'
import { Usuarios } from '../features/admin/Usuarios'
import { Login } from '../features/auth/Login'
import { Recuperar, Restablecer, VerificarCorreo } from '../features/auth/Recuperacion'
import { Registro } from '../features/auth/Registro'
import { NoEncontrado, Prohibido } from '../features/errores/PaginasError'
import { Bandeja } from '../features/gestion/Bandeja'
import { Dashboard } from '../features/gestion/Dashboard'
import { Equipo } from '../features/gestion/Equipo'
import { Evaluar } from '../features/gestion/Evaluar'
import { Historial } from '../features/gestion/Historial'
import { PorEvaluar } from '../features/gestion/PorEvaluar'
import { Seguimiento } from '../features/gestion/Seguimiento'
import { Perfil } from '../features/perfil/Perfil'
import { DetalleSolicitud } from '../features/solicitudes/DetalleSolicitud'
import { InicioSolicitante } from '../features/solicitudes/InicioSolicitante'
import { MisSolicitudes } from '../features/solicitudes/MisSolicitudes'
import { NuevaSolicitud } from '../features/solicitudes/NuevaSolicitud'
import { SolicitudRegistrada } from '../features/solicitudes/SolicitudRegistrada'
import { inicioDeRol } from '../utils/dominio'
import { AccesoLayout } from './layouts/AccesoLayout'
import { AppLayout } from './layouts/AppLayout'
import { useSesion } from './sesion'

function Cargando() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }} role="status">
      <LoaderCircle className="girar" size={32} color="var(--primario)" aria-label="Cargando" />
    </div>
  )
}

/** Exige sesión; si no hay, va al login y luego regresa a donde estaba. */
function RequiereSesion() {
  const { usuario, cargando } = useSesion()
  const ubicacion = useLocation()
  if (cargando) return <Cargando />
  if (!usuario) return <Navigate to="/login" replace state={{ desde: ubicacion }} />
  // Con contraseña temporal, primero debe cambiarla (C-04).
  if (usuario.contrasenaTemporal && ubicacion.pathname !== '/perfil') return <Navigate to="/perfil" replace />
  return <AppLayout />
}

/** La UI solo oculta; el backend responde 403 de todas formas. */
function SoloRoles({ roles }) {
  const { usuario } = useSesion()
  return roles.includes(usuario.rol) ? <Outlet /> : <Prohibido />
}

function SoloInvitados() {
  const { usuario, cargando } = useSesion()
  if (cargando) return <Cargando />
  if (usuario) return <Navigate to={inicioDeRol(usuario.rol)} replace />
  return <AccesoLayout />
}

function Raiz() {
  const { usuario, cargando } = useSesion()
  if (cargando) return <Cargando />
  return <Navigate to={usuario ? inicioDeRol(usuario.rol) : '/login'} replace />
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Raiz />} />

      <Route element={<SoloInvitados />}>
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar" element={<Recuperar />} />
      </Route>
      {/* Accesibles con o sin sesión (vienen de un enlace del correo) */}
      <Route element={<AccesoLayout />}>
        <Route path="/verificar-correo" element={<VerificarCorreo />} />
        <Route path="/restablecer" element={<Restablecer />} />
      </Route>

      <Route element={<RequiereSesion />}>
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/solicitudes/:codigo" element={<DetalleSolicitud />} />

        <Route element={<SoloRoles roles={['SOLICITANTE']} />}>
          <Route path="/inicio" element={<InicioSolicitante />} />
          <Route path="/solicitudes" element={<MisSolicitudes />} />
          <Route path="/solicitudes/nueva" element={<NuevaSolicitud />} />
          <Route path="/solicitudes/:codigo/registrada" element={<SolicitudRegistrada />} />
        </Route>

        <Route element={<SoloRoles roles={['TECNICO']} />}>
          <Route path="/bandeja" element={<Bandeja />} />
          <Route path="/historial" element={<Historial />} />
        </Route>

        <Route element={<SoloRoles roles={['SUPERVISOR']} />}>
          <Route path="/por-evaluar" element={<PorEvaluar />} />
          <Route path="/solicitudes/:codigo/evaluar" element={<Evaluar />} />
          <Route path="/equipo" element={<Equipo />} />
        </Route>

        <Route element={<SoloRoles roles={['ADMINISTRADOR']} />}>
          <Route path="/admin/usuarios" element={<Usuarios />} />
          <Route path="/admin/usuarios/nuevo" element={<UsuarioFormulario />} />
          <Route path="/admin/usuarios/:id" element={<UsuarioFormulario />} />
          <Route path="/admin/roles" element={<Roles />} />
          <Route path="/admin/categorias" element={<Categorias />} />
          <Route path="/admin/prioridades" element={<Prioridades />} />
          <Route path="/admin/estados" element={<Estados />} />
          <Route path="/admin/areas" element={<Areas />} />
          <Route path="/admin/ubicaciones" element={<Ubicaciones />} />
          <Route path="/admin/configuracion" element={<Configuracion />} />
          <Route path="/admin/auditoria" element={<Auditoria />} />
        </Route>

        <Route element={<SoloRoles roles={['SUPERVISOR', 'ADMINISTRADOR']} />}>
          <Route path="/seguimiento" element={<Seguimiento />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>

        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  )
}

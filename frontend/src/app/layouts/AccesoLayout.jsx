import { Outlet } from 'react-router-dom'
import { Ilustracion3D } from '../../components/ui/Ilustracion3D'
import { Marca } from '../../components/Marca'
import '../../styles/acceso.css'

const ANIO = new Date().getFullYear()

/** Login, registro y recuperación comparten el mismo marco visual. */
export function AccesoLayout() {
  return (
    <div className="acceso">
      <section className="acceso__hero">
        <div className="acceso__barra">
          <Marca />
        </div>

        <div className="acceso__mensaje">
          <h1 className="acceso__titulo">
            Tus solicitudes,
            <br />
            atendidas a tiempo.
          </h1>
          <p className="acceso__texto">
            Registra problemas de mantenimiento, soporte informático o trámites y sigue su avance paso a paso, desde
            cualquier dispositivo.
          </p>
          <p className="acceso__lema">
            Registra. Sigue. <span>Resuelve.</span>
          </p>
        </div>

        <Ilustracion3D className="acceso__ilustracion" />

        <footer className="acceso__pie">
          © {ANIO} UNMSM
        </footer>
      </section>

      <main className="acceso__panel" id="contenido">
        <Outlet />
      </main>
    </div>
  )
}

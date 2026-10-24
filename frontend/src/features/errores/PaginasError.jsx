import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSesion } from '../../app/sesion'
import { inicioDeRol } from '../../utils/dominio'

function PaginaError({ codigo, titulo }) {
  const { usuario } = useSesion()
  useEffect(() => {
    document.title = `${titulo} · SIGSU-SM`
  }, [titulo])
  return (
    <div className="tarjeta pagina-error pila">
      <p className="pagina-error__codigo" aria-hidden>
        {codigo}
      </p>
      <h1>{titulo}</h1>
      <div>
        <Link to={usuario ? inicioDeRol(usuario.rol) : '/login'} className="btn btn--primario">
          Ir a mi inicio
        </Link>
      </div>
    </div>
  )
}

/** C-06: 403 */
export function Prohibido() {
  return <PaginaError codigo="403" titulo="No tienes permiso para ver esta página" />
}

/** C-06: 404 */
export function NoEncontrado() {
  return <PaginaError codigo="404" titulo="No encontramos esta página" />
}

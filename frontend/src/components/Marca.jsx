import { Link } from 'react-router-dom'

export function Marca({ destino = '/' }) {
  return (
    <Link to={destino} className="marca" aria-label="SIGSU-SM, ir al inicio">
      <span className="marca__logo" aria-hidden>
        S
      </span>
      <span>
        SIGSU<span className="marca__sufijo">-SM</span>
      </span>
    </Link>
  )
}

import { Link } from 'react-router-dom'
import logoBlanco from '../assets/logo-sigsu-blanco.svg'
import logoColor from '../assets/logo-sigsu.svg'

/** Logo y nombre. Variante "blanco" para fondos oscuros (pantallas de acceso); "color" para fondos claros. */
export function Marca({ destino = '/', variante = 'color' }) {
  return (
    <Link to={destino} className="marca" aria-label="SIGSU-SM, ir al inicio">
      <img src={variante === 'blanco' ? logoBlanco : logoColor} className="marca__logo" alt="" aria-hidden />
      <span>
        SIGSU<span className="marca__sufijo">-SM</span>
      </span>
    </Link>
  )
}

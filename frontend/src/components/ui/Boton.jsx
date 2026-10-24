import { LoaderCircle } from 'lucide-react'

/**
 * Botón con verbo de acción. Mientras procesa se deshabilita y muestra su texto de progreso,
 * para evitar envíos duplicados.
 */
export function Boton({
  variante = 'primario',
  tamano,
  bloque = false,
  cargando = false,
  textoCargando,
  icono: Icono,
  children,
  className = '',
  type = 'button',
  disabled,
  ...resto
}) {
  const clases = ['btn', `btn--${variante}`, tamano && `btn--${tamano}`, bloque && 'btn--bloque', className]
    .filter(Boolean)
    .join(' ')
  return (
    <button type={type} className={clases} disabled={disabled || cargando} aria-busy={cargando || undefined} {...resto}>
      {cargando ? <LoaderCircle size={18} className="girar" aria-hidden /> : Icono && <Icono size={18} aria-hidden />}
      {cargando && textoCargando ? textoCargando : children}
    </button>
  )
}

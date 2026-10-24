import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Boton } from './Boton'

/** Píldoras segmentadas (estilo Jiron) para filtros y pestañas. */
export function Segmentado({ opciones, valor, alCambiar, etiqueta }) {
  return (
    <div className="segmentado" role="group" aria-label={etiqueta}>
      {opciones.map((o) => (
        <button
          key={o.valor}
          type="button"
          className="segmentado__opcion"
          aria-pressed={valor === o.valor}
          onClick={() => alCambiar(o.valor)}
        >
          {o.icono && <o.icono size={16} aria-hidden />}
          {o.texto}
          {o.contador !== undefined && o.contador !== null && <span className="segmentado__contador">{o.contador}</span>}
        </button>
      ))}
    </div>
  )
}

/** Indicador "Paso 1 de 3" del formulario de registro. */
export function Pasos({ pasos, actual }) {
  return (
    <ol className="pasos" aria-label={`Paso ${actual + 1} de ${pasos.length}`}>
      {pasos.map((p, i) => {
        const estado = i < actual ? 'hecho' : i === actual ? 'actual' : ''
        return (
          <li key={p} className={`pasos__item ${estado ? `pasos__item--${estado}` : ''}`} aria-current={i === actual ? 'step' : undefined}>
            <span className="pasos__numero">{i + 1}</span>
            <span className="pasos__texto">{p}</span>
          </li>
        )
      })}
    </ol>
  )
}

export function Paginacion({ pagina, totalPaginas, total, alCambiar }) {
  if (totalPaginas <= 1) return null
  return (
    <nav className="paginacion" aria-label="Paginación">
      <span>
        Página {pagina + 1} de {totalPaginas} · {total} resultados
      </span>
      <div className="paginacion__botones">
        <Boton variante="secundario" tamano="s" icono={ChevronLeft} disabled={pagina === 0} onClick={() => alCambiar(pagina - 1)}>
          Anterior
        </Boton>
        <Boton variante="secundario" tamano="s" disabled={pagina + 1 >= totalPaginas} onClick={() => alCambiar(pagina + 1)}>
          Siguiente <ChevronRight size={16} aria-hidden />
        </Boton>
      </div>
    </nav>
  )
}

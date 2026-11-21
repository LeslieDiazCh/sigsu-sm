import { useEffect, useRef } from 'react'

/**
 * En celular las tablas se muestran como fichas (ver ".tabla-contenedor" en ui.css) y cada dato necesita su etiqueta.
 * Este hook copia el texto de cada encabezado de columna al atributo data-etiqueta de sus celdas, también en las
 * filas que llegan después (paginación, filtros). Devuelve la ref que se pone en el contenedor de la página.
 */
export function useTablasApilables() {
  const ref = useRef(null)

  useEffect(() => {
    const raiz = ref.current
    if (!raiz) return undefined

    const etiquetar = () => {
      raiz.querySelectorAll('.tabla-contenedor:not(.solo-escritorio) table').forEach((tabla) => {
        const titulos = [...tabla.querySelectorAll('thead th')].map((th) => th.textContent.trim())
        tabla.querySelectorAll('tbody tr').forEach((fila) => {
          ;[...fila.children].forEach((celda, i) => {
            const titulo = titulos[i] || ''
            if (celda.dataset.etiqueta !== titulo) celda.dataset.etiqueta = titulo
          })
        })
      })
    }

    etiquetar()
    const observador = new MutationObserver(etiquetar)
    observador.observe(raiz, { childList: true, subtree: true })
    return () => observador.disconnect()
  }, [])

  return ref
}

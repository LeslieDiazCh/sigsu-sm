import { useEffect, useState } from 'react'
import { catalogosApi } from '../api/servicios'

/** Catálogos que casi no cambian: se piden una vez por sesión y se reutilizan. */
let cache = null
let promesa = null

/** Tras editar un catálogo en Administración, se descarta la copia para volver a pedirla. */
export function invalidarCatalogos() {
  cache = null
  promesa = null
}

export function useCatalogos() {
  const [catalogos, setCatalogos] = useState(cache)

  useEffect(() => {
    if (cache) return
    if (!promesa) {
      promesa = Promise.all([catalogosApi.categorias(), catalogosApi.prioridades(), catalogosApi.areas()])
        .then(([categorias, prioridades, areas]) => {
          cache = { categorias, prioridades, areas }
          return cache
        })
        .catch((e) => {
          promesa = null
          throw e
        })
    }
    let activo = true
    promesa.then((c) => activo && setCatalogos(c)).catch(() => {})
    return () => {
      activo = false
    }
  }, [])

  return catalogos
}

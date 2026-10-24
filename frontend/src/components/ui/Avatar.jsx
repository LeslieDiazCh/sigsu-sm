import { createAvatar } from '@dicebear/core'
import { adventurer, lorelei, micah, notionists } from '@dicebear/collection'
import { useMemo } from 'react'

/** Avatares de dibujo generados en el navegador (sin servicios externos). */
export const ESTILOS_AVATAR = {
  notionists: { nombre: 'Trazo', estilo: notionists },
  adventurer: { nombre: 'Aventura', estilo: adventurer },
  lorelei: { nombre: 'Ilustrado', estilo: lorelei },
  micah: { nombre: 'Minimal', estilo: micah },
}

const FONDOS = ['ddd6fe', 'c7d2fe', 'fbcfe8', 'bae6fd', 'fde68a', 'bbf7d0']

export function uriAvatar(estilo, semilla) {
  const def = ESTILOS_AVATAR[estilo] || ESTILOS_AVATAR.notionists
  return createAvatar(def.estilo, { seed: semilla || 'sigsu', backgroundColor: FONDOS, radius: 50 }).toDataUri()
}

export function Avatar({ avatar, nombre, tamano = 36 }) {
  const uri = useMemo(() => uriAvatar(avatar?.estilo, avatar?.semilla || nombre), [avatar?.estilo, avatar?.semilla, nombre])
  return (
    <span className="avatar" style={{ width: tamano, height: tamano }}>
      <img src={uri} alt="" width={tamano} height={tamano} />
    </span>
  )
}

/** Avatar + nombre: el avatar nunca va solo (accesibilidad). */
export function Persona({ usuario, detalle, tamano = 34 }) {
  if (!usuario) {
    return <span className="texto-suave">Sin asignar</span>
  }
  return (
    <span className="persona">
      <Avatar avatar={usuario.avatar} nombre={usuario.nombreCompleto} tamano={tamano} />
      <span className="persona__texto">
        <span className="persona__nombre">{usuario.nombreCompleto}</span>
        {detalle && <span className="persona__detalle">{detalle}</span>}
      </span>
    </span>
  )
}

export function PilaAvatares({ usuarios, maximo = 4, tamano = 28 }) {
  const visibles = usuarios.slice(0, maximo)
  const extra = usuarios.length - visibles.length
  return (
    <span className="pila-avatares" aria-label={usuarios.map((u) => u.nombreCompleto).join(', ')}>
      {visibles.map((u) => (
        <Avatar key={u.id} avatar={u.avatar} nombre={u.nombreCompleto} tamano={tamano} />
      ))}
      {extra > 0 && (
        <span className="pila-avatares__mas" style={{ width: tamano, height: tamano }}>
          +{extra}
        </span>
      )}
    </span>
  )
}

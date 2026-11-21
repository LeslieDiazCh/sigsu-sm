import { Building, ChevronDown, ChevronRight, DoorOpen, Layers, MapPin, Pencil, Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { adminApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { Boton } from '../../components/ui/Boton'
import { CampoTexto } from '../../components/ui/Campo'
import { Alerta, ErrorCarga, EsqueletoLista } from '../../components/ui/Estados'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../components/ui/Toast'
import { useCarga } from '../../hooks/useCarga'
import { BotonActivar, useFormularioModal } from './comun'

const NIVELES = {
  SEDE: { texto: 'Sede', hijo: 'edificio o pabellón', icono: MapPin },
  EDIFICIO: { texto: 'Edificio', hijo: 'piso', icono: Building },
  PISO: { texto: 'Piso', hijo: 'ambiente', icono: Layers },
  AMBIENTE: { texto: 'Ambiente', hijo: null, icono: DoorOpen },
}

function Nodo({ nodo, hijos, abiertos, alternar, alAgregar, alRenombrar, alActivar, nivel = 0 }) {
  const meta = NIVELES[nodo.nivel]
  const propios = hijos.get(nodo.id) || []
  const abierto = abiertos.has(nodo.id)
  return (
    <li>
      <div className="fila nodo-ubicacion" style={{ padding: '8px 10px', paddingLeft: 10 + nivel * 26, borderRadius: 12, opacity: nodo.activo ? 1 : 0.55 }}>
        {propios.length > 0 ? (
          <button type="button" className="btn btn--fantasma btn--icono" style={{ width: 30, minHeight: 30 }} onClick={() => alternar(nodo.id)} aria-expanded={abierto} aria-label={`${abierto ? 'Contraer' : 'Expandir'} ${nodo.nombre}`}>
            {abierto ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
        ) : (
          <span style={{ width: 30 }} />
        )}
        <meta.icono size={18} color="var(--primario)" aria-hidden />
        <strong style={{ flex: 1 }}>
          {nodo.nombre}
          <span className="texto-suave texto-s" style={{ fontWeight: 500 }}>
            {' '}
            · {meta.texto}
            {propios.length > 0 && ` · ${propios.length}`}
            {!nodo.activo && ' · Inactivo'}
          </span>
        </strong>
        <span className="fila nodo-ubicacion__acciones" style={{ gap: 6 }}>
          {meta.hijo && nodo.activo && (
            <Boton variante="fantasma" tamano="s" icono={Plus} onClick={() => alAgregar(nodo)}>
              {meta.hijo}
            </Boton>
          )}
          <Boton variante="fantasma" tamano="s" icono={Pencil} onClick={() => alRenombrar(nodo)} aria-label={`Renombrar ${nodo.nombre}`}>
            Renombrar
          </Boton>
          <BotonActivar activo={nodo.activo} nombre={nodo.nombre} efecto="Dejará de aparecer en la ubicación en cascada (junto con lo que contiene). Las solicitudes ya registradas la conservan." alCambiar={(activo) => alActivar(nodo, activo)} />
        </span>
      </div>
      {abierto && propios.length > 0 && (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {propios.map((h) => (
            <Nodo key={h.id} nodo={h} hijos={hijos} abiertos={abiertos} alternar={alternar} alAgregar={alAgregar} alRenombrar={alRenombrar} alActivar={alActivar} nivel={nivel + 1} />
          ))}
        </ul>
      )}
    </li>
  )
}

/** A-07 Ubicaciones: árbol sede → edificio → piso → ambiente (alimenta la ubicación en cascada y la detección de duplicados). */
export function Ubicaciones() {
  const toast = useToast()
  const lista = useCarga(() => adminApi.ubicaciones(), [])
  const [abiertos, setAbiertos] = useState(new Set())
  const [dialogo, setDialogo] = useState(null)
  const f = useFormularioModal({ nombre: '' })

  useEffect(() => {
    document.title = 'Ubicaciones · SIGSU-SM'
  }, [])

  const { raices, hijos } = useMemo(() => {
    const h = new Map()
    const r = []
    ;(lista.datos || []).forEach((u) => {
      if (u.padreId === null) r.push(u)
      else h.set(u.padreId, [...(h.get(u.padreId) || []), u])
    })
    return { raices: r, hijos: h }
  }, [lista.datos])

  const alternar = (id) =>
    setAbiertos((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  const abrirDialogo = (tipo, nodo) => {
    setDialogo({ tipo, nodo })
    f.reiniciar({ nombre: tipo === 'renombrar' ? nodo.nombre : '' })
  }

  const guardar = async () => {
    const { tipo, nodo } = dialogo
    const r = await f.enviar((v) => (tipo === 'renombrar' ? adminApi.renombrarUbicacion(nodo.id, v.nombre) : adminApi.crearUbicacion(nodo?.id ?? null, v.nombre)))
    if (r) {
      toast.exito(tipo === 'renombrar' ? 'Ubicación renombrada.' : `Agregamos “${r.nombre}”.`)
      if (nodo && tipo === 'agregar') setAbiertos((s) => new Set(s).add(nodo.id))
      setDialogo(null)
      lista.recargar()
    }
  }

  const titulo = !dialogo
    ? ''
    : dialogo.tipo === 'renombrar'
      ? `Renombrar ${NIVELES[dialogo.nodo.nivel].texto.toLowerCase()}`
      : dialogo.nodo
        ? `Agregar ${NIVELES[dialogo.nodo.nivel].hijo} en ${dialogo.nodo.nombre}`
        : 'Agregar sede'

  return (
    <div className="pila pila--l" style={{ maxWidth: 1080 }}>
      <Encabezado
        titulo="Ubicaciones"
        acciones={
          <span className="fila">
            <Boton variante="secundario" onClick={() => setAbiertos(new Set((lista.datos || []).map((u) => u.id)))}>
              Expandir todo
            </Boton>
            <Boton icono={Plus} onClick={() => abrirDialogo('agregar', null)}>
              Nueva sede
            </Boton>
          </span>
        }
      />
      <div className="tarjeta">
        {lista.error ? (
          <ErrorCarga error={lista.error} alReintentar={lista.recargar} />
        ) : !lista.datos ? (
          <EsqueletoLista />
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }} aria-label="Árbol de ubicaciones">
            {raices.map((r) => (
              <Nodo
                key={r.id}
                nodo={r}
                hijos={hijos}
                abiertos={abiertos}
                alternar={alternar}
                alAgregar={(n) => abrirDialogo('agregar', n)}
                alRenombrar={(n) => abrirDialogo('renombrar', n)}
                alActivar={async (n, activo) => {
                  await adminApi.activarUbicacion(n.id, activo)
                  lista.recargar()
                }}
              />
            ))}
          </ul>
        )}
      </div>

      <Modal
        abierto={!!dialogo}
        alCerrar={() => setDialogo(null)}
        titulo={titulo}
        acciones={
          <>
            <Boton variante="secundario" onClick={() => setDialogo(null)} disabled={f.enviando}>
              Cancelar
            </Boton>
            <Boton onClick={guardar} cargando={f.enviando}>
              Guardar
            </Boton>
          </>
        }
      >
        {f.error && <Alerta tipo="error">{f.error}</Alerta>}
        <CampoTexto etiqueta="Nombre" obligatorio maxLength={120} value={f.valores.nombre} onChange={f.cambiar('nombre')} error={f.errores.nombre} />
      </Modal>
    </div>
  )
}

import { Pencil, Plus, Tags } from 'lucide-react'
import { useEffect, useState } from 'react'
import { adminApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { Boton } from '../../components/ui/Boton'
import { CampoSelect, CampoTexto } from '../../components/ui/Campo'
import { Alerta, ErrorCarga, EsqueletoLista, Vacio } from '../../components/ui/Estados'
import { IconoCategoria, NOMBRES_ICONOS, tonoDeArea } from '../../components/ui/IconoCategoria'
import { InsigniaPrioridad } from '../../components/ui/Insignias'
import { Modal } from '../../components/ui/Modal'
import { Segmentado } from '../../components/ui/Navegacion'
import { useToast } from '../../components/ui/Toast'
import { useCarga } from '../../hooks/useCarga'
import { invalidarCatalogos } from '../../hooks/useCatalogos'
import { BotonActivar, InsigniaActivo, useFormularioModal } from './comun'

const VACIA = { nombre: '', ejemplos: '', icono: 'monitor', tipo: 'SERVICIO', areaId: '', prioridadId: '' }

/** A-03 Categorías: lo que el solicitante ve en tarjetas al registrar (nombre, ejemplos, icono, área y prioridad por defecto). */
export function Categorias() {
  const toast = useToast()
  const lista = useCarga(() => adminApi.categorias(), [])
  const apoyo = useCarga(() => Promise.all([adminApi.areas(), adminApi.prioridades()]), [])
  const [editando, setEditando] = useState(null)
  const [filtro, setFiltro] = useState('activas')
  const f = useFormularioModal(VACIA)

  useEffect(() => {
    document.title = 'Categorías · SIGSU-SM'
  }, [])

  const [areas, prioridades] = apoyo.datos || [[], []]

  const abrir = (c) => {
    setEditando(c || 'nueva')
    f.reiniciar(c ? { nombre: c.nombre, ejemplos: c.ejemplos, icono: c.icono, tipo: c.tipo, areaId: String(c.area.id), prioridadId: String(c.prioridad.id) } : VACIA)
  }

  const guardar = async () => {
    const r = await f.enviar((v) =>
      adminApi.guardarCategoria(editando === 'nueva' ? null : editando.id, { ...v, areaId: Number(v.areaId) || null, prioridadId: Number(v.prioridadId) || null }),
    )
    if (r) {
      invalidarCatalogos()
      toast.exito(editando === 'nueva' ? 'Categoría creada.' : 'Categoría actualizada.')
      setEditando(null)
      lista.recargar()
    }
  }

  const visibles = (lista.datos || []).filter((c) => filtro === 'todas' || (filtro === 'activas' ? c.activo : !c.activo))

  return (
    <div className="pila pila--l">
      <Encabezado
        titulo="Categorías"
        acciones={
          <Boton icono={Plus} onClick={() => abrir(null)}>
            Nueva categoría
          </Boton>
        }
      />
      <div className="tarjeta pila">
        <Segmentado
          etiqueta="Filtrar"
          valor={filtro}
          alCambiar={setFiltro}
          opciones={[
            { valor: 'activas', texto: 'Activas' },
            { valor: 'inactivas', texto: 'Inactivas' },
            { valor: 'todas', texto: 'Todas' },
          ]}
        />
        {lista.error ? (
          <ErrorCarga error={lista.error} alReintentar={lista.recargar} />
        ) : !lista.datos ? (
          <EsqueletoLista />
        ) : visibles.length === 0 ? (
          <Vacio icono={Tags} titulo="No hay categorías en este filtro" />
        ) : (
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr>
                  <th scope="col">Categoría</th>
                  <th scope="col">Tipo</th>
                  <th scope="col">Área responsable</th>
                  <th scope="col">Prioridad por defecto</th>
                  <th scope="col">Estado</th>
                  <th scope="col">
                    <span className="solo-lector">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <span className="fila" style={{ flexWrap: 'nowrap' }}>
                        <span className={`chip-categoria chip-categoria--${tonoDeArea(c.area.id)}`} aria-hidden>
                          <IconoCategoria icono={c.icono} tamano={16} />
                        </span>
                        <span>
                          <strong>{c.nombre}</strong>
                          <span className="texto-suave" style={{ display: 'block', fontSize: 'var(--texto-xs)' }}>
                            {c.ejemplos}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td>{c.tipo === 'CONSULTA' ? <span className="insignia insignia--neutra">Consulta</span> : 'Servicio'}</td>
                    <td>{c.area.nombre}</td>
                    <td>
                      <InsigniaPrioridad prioridad={c.prioridad} />
                    </td>
                    <td>
                      <InsigniaActivo activo={c.activo} />
                    </td>
                    <td>
                      <span className="fila" style={{ flexWrap: 'nowrap' }}>
                        <Boton variante="secundario" tamano="s" icono={Pencil} onClick={() => abrir(c)}>
                          Editar
                        </Boton>
                        <BotonActivar
                          activo={c.activo}
                          nombre={c.nombre}
                          alCambiar={async (activo) => {
                            await adminApi.activarCategoria(c.id, activo)
                            invalidarCatalogos()
                            lista.recargar()
                          }}
                        />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        abierto={!!editando}
        alCerrar={() => setEditando(null)}
        titulo={editando === 'nueva' ? 'Nueva categoría' : 'Editar categoría'}
        acciones={
          <>
            <Boton variante="secundario" onClick={() => setEditando(null)} disabled={f.enviando}>
              Cancelar
            </Boton>
            <Boton onClick={guardar} cargando={f.enviando}>
              Guardar
            </Boton>
          </>
        }
      >
        <div className="formulario">
          {f.error && <Alerta tipo="error">{f.error}</Alerta>}
          <CampoTexto etiqueta="Nombre" obligatorio maxLength={80} value={f.valores.nombre} onChange={f.cambiar('nombre')} error={f.errores.nombre} />
          <CampoTexto
            etiqueta="Ejemplos (los ve el solicitante)"
            obligatorio
            maxLength={255}
            value={f.valores.ejemplos}
            onChange={f.cambiar('ejemplos')}
            error={f.errores.ejemplos}
            placeholder="Ej.: proyector, ecran, parlantes"
          />
          <div className="campo">
            <span className="campo__etiqueta">Tipo</span>
            <Segmentado
              etiqueta="Tipo"
              valor={f.valores.tipo}
              alCambiar={f.cambiar('tipo')}
              opciones={[
                { valor: 'SERVICIO', texto: 'Servicio' },
                { valor: 'CONSULTA', texto: 'Consulta' },
              ]}
            />
          </div>
          <div className="formulario__fila">
            <CampoSelect
              etiqueta="Área responsable"
              obligatorio
              value={f.valores.areaId}
              onChange={f.cambiar('areaId')}
              error={f.errores.areaId}
              opciones={areas.filter((a) => a.activo).map((a) => ({ valor: String(a.id), texto: a.nombre }))}
            />
            <CampoSelect
              etiqueta="Prioridad por defecto"
              obligatorio
              value={f.valores.prioridadId}
              onChange={f.cambiar('prioridadId')}
              error={f.errores.prioridadId}
              opciones={prioridades.filter((p) => p.activo).map((p) => ({ valor: String(p.id), texto: `${p.nombre} · ${p.plazoHoras} h` }))}
            />
          </div>
          <div className="campo">
            <span className="campo__etiqueta" id="icono-etiqueta">
              Icono
            </span>
            <div className="galeria-avatares" role="radiogroup" aria-labelledby="icono-etiqueta" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(52px, 1fr))' }}>
              {NOMBRES_ICONOS.map((n) => (
                <button key={n} type="button" role="radio" aria-checked={f.valores.icono === n} aria-label={n} className="avatar-opcion" aria-pressed={f.valores.icono === n} onClick={() => f.cambiar('icono')(n)}>
                  <IconoCategoria icono={n} tamano={22} color="var(--primario-700)" />
                </button>
              ))}
            </div>
            {f.errores.icono && <span className="campo__error">{f.errores.icono}</span>}
          </div>
        </div>
      </Modal>
    </div>
  )
}

import { Flag, Pencil, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { adminApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { Boton } from '../../components/ui/Boton'
import { Campo, CampoTexto } from '../../components/ui/Campo'
import { Alerta, ErrorCarga, EsqueletoLista, Vacio } from '../../components/ui/Estados'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../components/ui/Toast'
import { useCarga } from '../../hooks/useCarga'
import { invalidarCatalogos } from '../../hooks/useCatalogos'
import { BotonActivar, InsigniaActivo, MuestraColor, useFormularioModal } from './comun'

function horasATexto(h) {
  return h % 24 === 0 ? `${h} h (${h / 24} día${h === 24 ? '' : 's'})` : `${h} h`
}

/** A-04 Prioridades y plazos: fecha límite = registro + plazo (horas corridas). */
export function Prioridades() {
  const toast = useToast()
  const lista = useCarga(() => adminApi.prioridades(), [])
  const [editando, setEditando] = useState(null)
  const f = useFormularioModal({ nombre: '', color: '#6D5DFC', plazoHoras: 48, orden: 1 })

  useEffect(() => {
    document.title = 'Prioridades y plazos · SIGSU-SM'
  }, [])

  const abrir = (p) => {
    setEditando(p || 'nueva')
    f.reiniciar(p ? { nombre: p.nombre, color: p.color, plazoHoras: p.plazoHoras, orden: p.orden } : { nombre: '', color: '#6D5DFC', plazoHoras: 48, orden: (lista.datos?.length || 0) + 1 })
  }

  const guardar = async () => {
    const r = await f.enviar((v) =>
      adminApi.guardarPrioridad(editando === 'nueva' ? null : editando.id, { ...v, plazoHoras: Number(v.plazoHoras), orden: Number(v.orden) }),
    )
    if (r) {
      invalidarCatalogos()
      toast.exito('Prioridad guardada. El nuevo plazo aplica a las solicitudes que se registren desde ahora.')
      setEditando(null)
      lista.recargar()
    }
  }

  return (
    <div className="pila pila--l" style={{ maxWidth: 1080 }}>
      <Encabezado
        titulo="Prioridades y plazos"
        acciones={
          <Boton icono={Plus} onClick={() => abrir(null)}>
            Nueva prioridad
          </Boton>
        }
      />
      <Alerta tipo="info">Un cambio de plazo aplica solo a las solicitudes nuevas.</Alerta>
      <div className="tarjeta">
        {lista.error ? (
          <ErrorCarga error={lista.error} alReintentar={lista.recargar} />
        ) : !lista.datos ? (
          <EsqueletoLista />
        ) : lista.datos.length === 0 ? (
          <Vacio icono={Flag} titulo="Sin prioridades" />
        ) : (
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr>
                  <th scope="col">Orden</th>
                  <th scope="col">Prioridad</th>
                  <th scope="col">Color</th>
                  <th scope="col">Plazo de atención</th>
                  <th scope="col">Estado</th>
                  <th scope="col">
                    <span className="solo-lector">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {lista.datos.map((p) => (
                  <tr key={p.id}>
                    <td className="mono">{p.orden}</td>
                    <td>
                      <strong>{p.nombre}</strong>
                      <span className="texto-suave mono" style={{ display: 'block', fontSize: 'var(--texto-xs)' }}>
                        {p.codigo}
                      </span>
                    </td>
                    <td>
                      <MuestraColor color={p.color} />
                    </td>
                    <td className="mono">{horasATexto(p.plazoHoras)}</td>
                    <td>
                      <InsigniaActivo activo={p.activo} />
                    </td>
                    <td>
                      <span className="fila" style={{ flexWrap: 'nowrap' }}>
                        <Boton variante="secundario" tamano="s" icono={Pencil} onClick={() => abrir(p)}>
                          Editar
                        </Boton>
                        <BotonActivar
                          activo={p.activo}
                          nombre={p.nombre}
                          alCambiar={async (activo) => {
                            await adminApi.activarPrioridad(p.id, activo)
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
        titulo={editando === 'nueva' ? 'Nueva prioridad' : 'Editar prioridad'}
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
          <CampoTexto etiqueta="Nombre" obligatorio maxLength={40} value={f.valores.nombre} onChange={f.cambiar('nombre')} error={f.errores.nombre} />
          <div className="formulario__fila">
            <CampoTexto
              etiqueta="Plazo de atención (horas)"
              obligatorio
              type="number"
              min={1}
              max={720}
              ayuda="Entre 1 y 720 horas (30 días)."
              value={f.valores.plazoHoras}
              onChange={f.cambiar('plazoHoras')}
              error={f.errores.plazoHoras}
            />
            <CampoTexto etiqueta="Orden" obligatorio type="number" min={1} max={99} value={f.valores.orden} onChange={f.cambiar('orden')} error={f.errores.orden} />
          </div>
          <Campo etiqueta="Color" obligatorio error={f.errores.color}>
            {(a11y) => (
              <div className="fila" style={{ flexWrap: 'nowrap' }}>
                <input type="color" value={f.valores.color} onChange={f.cambiar('color')} aria-label="Elegir color" style={{ width: 52, height: 46, border: 0, background: 'none', padding: 0 }} />
                <input className="entrada mono" {...a11y} value={f.valores.color} onChange={f.cambiar('color')} maxLength={7} />
              </div>
            )}
          </Campo>
        </div>
      </Modal>
    </div>
  )
}

import { ArrowRight, Pencil } from 'lucide-react'
import { useEffect, useState } from 'react'
import { catalogosApi, adminApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { Boton } from '../../components/ui/Boton'
import { Campo, CampoArea, CampoTexto } from '../../components/ui/Campo'
import { Alerta, ErrorCarga, EsqueletoLista } from '../../components/ui/Estados'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../components/ui/Toast'
import { useCarga } from '../../hooks/useCarga'
import { ESTADOS } from '../../utils/dominio'
import { MuestraColor, useFormularioModal } from './comun'

const TRANSICIONES = [
  ['Registrada', 'En evaluación', 'Supervisor'],
  ['En evaluación', 'Asignada', 'Supervisor'],
  ['En evaluación', 'Cerrada', 'Supervisor (duplicada o improcedente)'],
  ['Asignada', 'En atención', 'Técnico'],
  ['Asignada', 'En evaluación', 'Técnico (devolución con motivo)'],
  ['En atención', 'Resuelta', 'Técnico'],
  ['Resuelta', 'Cerrada', 'Solicitante o sistema (3 días hábiles)'],
  ['Resuelta', 'En atención', 'Solicitante (reapertura con motivo)'],
]

/** A-05 Estados: solo se edita cómo se muestran; los 6 estados y sus transiciones son reglas del backend. */
export function Estados() {
  const toast = useToast()
  const lista = useCarga(() => catalogosApi.estados(), [])
  const [editando, setEditando] = useState(null)
  const f = useFormularioModal({ nombre: '', descripcion: '', color: '#000000' })

  useEffect(() => {
    document.title = 'Estados · SIGSU-SM'
  }, [])

  const abrir = (e) => {
    setEditando(e)
    f.reiniciar({ nombre: e.nombre, descripcion: e.descripcion, color: e.color })
  }

  const guardar = async () => {
    const r = await f.enviar((v) => adminApi.guardarEstado(editando.codigo, v))
    if (r) {
      toast.exito('Estado actualizado.')
      setEditando(null)
      lista.recargar()
    }
  }

  return (
    <div className="pila pila--l" style={{ maxWidth: 1080 }}>
      <Encabezado titulo="Estados" />
      <Alerta tipo="info">Los estados y sus transiciones son reglas del flujo: no se agregan ni se reordenan desde aquí.</Alerta>
      <div className="tarjeta">
        {lista.error ? (
          <ErrorCarga error={lista.error} alReintentar={lista.recargar} />
        ) : !lista.datos ? (
          <EsqueletoLista />
        ) : (
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Estado</th>
                  <th scope="col">Descripción para el solicitante</th>
                  <th scope="col">Color</th>
                  <th scope="col">
                    <span className="solo-lector">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {lista.datos.map((e) => {
                  const Icono = ESTADOS[e.codigo].icono
                  return (
                    <tr key={e.codigo}>
                      <td className="mono">{e.orden}</td>
                      <td>
                        <span className="fila" style={{ flexWrap: 'nowrap' }}>
                          <span className="chip-categoria" style={{ background: e.color }} aria-hidden>
                            <Icono size={16} />
                          </span>
                          <strong>{e.nombre}</strong>
                        </span>
                      </td>
                      <td className="texto-s">{e.descripcion}</td>
                      <td>
                        <MuestraColor color={e.color} />
                      </td>
                      <td>
                        <Boton variante="secundario" tamano="s" icono={Pencil} onClick={() => abrir(e)}>
                          Editar
                        </Boton>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <section className="tarjeta">
        <h2 className="tarjeta__titulo" style={{ marginBottom: 12 }}>
          Transiciones permitidas (reglas del backend)
        </h2>
        <ul className="pila" style={{ listStyle: 'none', margin: 0, padding: 0, gap: 10 }}>
          {TRANSICIONES.map(([de, a, quien]) => (
            <li key={de + a} className="fila texto-s">
              <strong>{de}</strong>
              <ArrowRight size={16} aria-label="pasa a" />
              <strong>{a}</strong>
              <span className="texto-suave">· {quien}</span>
            </li>
          ))}
        </ul>
      </section>

      <Modal
        abierto={!!editando}
        alCerrar={() => setEditando(null)}
        titulo={`Editar estado ${editando?.codigo || ''}`}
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
          <CampoTexto etiqueta="Nombre visible" obligatorio maxLength={40} value={f.valores.nombre} onChange={f.cambiar('nombre')} error={f.errores.nombre} />
          <CampoArea etiqueta="Descripción para el solicitante" obligatorio maximo={255} rows={3} value={f.valores.descripcion} onChange={f.cambiar('descripcion')} error={f.errores.descripcion} />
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

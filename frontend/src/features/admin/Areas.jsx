import { Building2, Pencil, Plus, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { Boton } from '../../components/ui/Boton'
import { CampoTexto } from '../../components/ui/Campo'
import { Alerta, ErrorCarga, EsqueletoLista, Vacio } from '../../components/ui/Estados'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../components/ui/Toast'
import { useCarga } from '../../hooks/useCarga'
import { invalidarCatalogos } from '../../hooks/useCatalogos'
import { BotonActivar, InsigniaActivo, useFormularioModal } from './comun'

/** A-06 Áreas responsables. Los supervisores y técnicos se asignan desde Usuarios. */
export function Areas() {
  const toast = useToast()
  const lista = useCarga(() => adminApi.areas(), [])
  const [editando, setEditando] = useState(null)
  const f = useFormularioModal({ nombre: '', correo: '' })

  useEffect(() => {
    document.title = 'Áreas responsables · SIGSU-SM'
  }, [])

  const abrir = (a) => {
    setEditando(a || 'nueva')
    f.reiniciar({ nombre: a?.nombre || '', correo: a?.correo || '' })
  }

  const guardar = async () => {
    const r = await f.enviar((v) => adminApi.guardarArea(editando === 'nueva' ? null : editando.id, v))
    if (r) {
      invalidarCatalogos()
      toast.exito('Área guardada.')
      setEditando(null)
      lista.recargar()
    }
  }

  return (
    <div className="pila pila--l" style={{ maxWidth: 1080 }}>
      <Encabezado
        titulo="Áreas responsables"
        acciones={
          <Boton icono={Plus} onClick={() => abrir(null)}>
            Nueva área
          </Boton>
        }
      />
      <div className="tarjeta">
        {lista.error ? (
          <ErrorCarga error={lista.error} alReintentar={lista.recargar} />
        ) : !lista.datos ? (
          <EsqueletoLista />
        ) : lista.datos.length === 0 ? (
          <Vacio icono={Building2} titulo="Aún no hay áreas" />
        ) : (
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr>
                  <th scope="col">Área</th>
                  <th scope="col">Correo del área</th>
                  <th scope="col">Categorías activas</th>
                  <th scope="col">Estado</th>
                  <th scope="col">
                    <span className="solo-lector">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {lista.datos.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <strong>{a.nombre}</strong>
                    </td>
                    <td className="texto-s">{a.correo || '—'}</td>
                    <td className="mono">{a.categoriasActivas}</td>
                    <td>
                      <InsigniaActivo activo={a.activo} />
                    </td>
                    <td>
                      <span className="fila" style={{ flexWrap: 'nowrap' }}>
                        <Link to={`/admin/usuarios?area=${a.id}`} className="btn btn--fantasma btn--s">
                          <Users size={14} aria-hidden /> Personal
                        </Link>
                        <Boton variante="secundario" tamano="s" icono={Pencil} onClick={() => abrir(a)}>
                          Editar
                        </Boton>
                        <BotonActivar
                          activo={a.activo}
                          nombre={a.nombre}
                          efecto="Sus categorías deben estar desactivadas o movidas a otra área."
                          alCambiar={async (activo) => {
                            await adminApi.activarArea(a.id, activo)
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
        titulo={editando === 'nueva' ? 'Nueva área' : 'Editar área'}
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
          <CampoTexto etiqueta="Nombre" obligatorio maxLength={120} value={f.valores.nombre} onChange={f.cambiar('nombre')} error={f.errores.nombre} />
          <CampoTexto etiqueta="Correo del área (opcional)" type="email" value={f.valores.correo} onChange={f.cambiar('correo')} error={f.errores.correo} />
        </div>
      </Modal>
    </div>
  )
}

import { Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { adminApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { Boton } from '../../components/ui/Boton'
import { CampoTexto } from '../../components/ui/Campo'
import { ErrorCarga, EsqueletoLista } from '../../components/ui/Estados'
import { useToast } from '../../components/ui/Toast'
import { useCarga } from '../../hooks/useCarga'

const TITULOS = {
  dias_cierre_automatico: { titulo: 'Cierre automático', unidad: 'días hábiles' },
  porcentaje_por_vencer: { titulo: 'Aviso de "por vencer"', unidad: '% del plazo restante' },
  evidencias_maximo: { titulo: 'Evidencias por solicitud', unidad: 'archivos' },
  evidencia_tamano_mb: { titulo: 'Tamaño máximo por evidencia', unidad: 'MB' },
}

function Parametro({ p, alGuardar }) {
  const [valor, setValor] = useState(p.valor)
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const meta = TITULOS[p.clave] || { titulo: p.clave, unidad: '' }

  const guardar = async (e) => {
    e.preventDefault()
    const n = Number(valor)
    if (!Number.isInteger(n) || n < p.minimo || n > p.maximo) {
      setError(`Ingresa un número entre ${p.minimo} y ${p.maximo}.`)
      return
    }
    setEnviando(true)
    try {
      await alGuardar(p.clave, String(n))
      setError(null)
    } catch (ex) {
      setError(ex.errores?.valor || ex.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form className="resumen-bloque" onSubmit={guardar} noValidate style={{ alignItems: 'flex-end' }}>
      <div style={{ flex: 1 }}>
        <h3>{meta.titulo}</h3>
      </div>
      <div style={{ width: 200 }}>
        <CampoTexto etiqueta={meta.unidad} type="number" min={p.minimo} max={p.maximo} value={valor} onChange={(e) => setValor(e.target.value)} error={error} ayuda={`Entre ${p.minimo} y ${p.maximo}`} />
      </div>
      <Boton type="submit" variante="secundario" icono={Save} cargando={enviando} disabled={valor === p.valor}>
        Guardar
      </Boton>
    </form>
  )
}

/** A-08 Configuración general. */
export function Configuracion() {
  const toast = useToast()
  const lista = useCarga(() => adminApi.configuracion(), [])

  useEffect(() => {
    document.title = 'Configuración · SIGSU-SM'
  }, [])

  const guardar = async (clave, valor) => {
    const r = await adminApi.guardarConfiguracion(clave, valor)
    lista.actualizar(lista.datos.map((p) => (p.clave === clave ? r : p)))
    toast.exito('Configuración guardada.')
  }

  return (
    <div className="pila pila--l" style={{ maxWidth: 960 }}>
      <Encabezado titulo="Configuración general" />
      <div className="tarjeta">
        {lista.error ? (
          <ErrorCarga error={lista.error} alReintentar={lista.recargar} />
        ) : !lista.datos ? (
          <EsqueletoLista />
        ) : (
          lista.datos.map((p) => <Parametro key={p.clave} p={p} alGuardar={guardar} />)
        )}
      </div>
    </div>
  )
}

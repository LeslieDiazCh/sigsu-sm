import { Check, ShieldCheck, Users } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../api/servicios'
import { Encabezado } from '../../app/layouts/AppLayout'
import { Alerta, ErrorCarga, Esqueleto } from '../../components/ui/Estados'
import { useCarga } from '../../hooks/useCarga'

const TONOS = { SOLICITANTE: 'violeta', TECNICO: 'azul', SUPERVISOR: 'ambar', ADMINISTRADOR: 'rosa' }

/** Matriz rol × capacidad (sección 6 de vistas). */
const MATRIZ = [
  ['Registrar solicitudes y consultas', ['SOLICITANTE']],
  ['Confirmar o rechazar la solución', ['SOLICITANTE']],
  ['Atender solicitudes asignadas', ['TECNICO']],
  ['Comentarios internos', ['TECNICO', 'SUPERVISOR']],
  ['Evaluar, priorizar y asignar', ['SUPERVISOR']],
  ['Cerrar duplicadas o improcedentes', ['SUPERVISOR']],
  ['Dashboard e indicadores', ['SUPERVISOR', 'ADMINISTRADOR']],
  ['Ver todas las solicitudes (solo lectura)', ['ADMINISTRADOR']],
  ['Gestionar usuarios, catálogos y configuración', ['ADMINISTRADOR']],
  ['Auditoría', ['ADMINISTRADOR']],
]

/** A-10 Roles y permisos: los permisos son reglas del backend, por eso aquí son de solo lectura. */
export function Roles() {
  const { datos, error, recargar } = useCarga(() => adminApi.roles(), [])

  useEffect(() => {
    document.title = 'Roles y permisos · SIGSU-SM'
  }, [])

  return (
    <div className="pila pila--l">
      <Encabezado titulo="Roles y permisos" />
      <Alerta tipo="info">Los permisos se aplican en el servidor y no se editan desde aquí.</Alerta>

      {error ? (
        <ErrorCarga error={error} alReintentar={recargar} />
      ) : (
        <div className="contadores" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          {(datos || [1, 2, 3, 4]).map((r, i) =>
            !datos ? (
              <Esqueleto key={i} alto={240} radio={20} />
            ) : (
              <section key={r.codigo} className="tarjeta pila" style={{ padding: 0, overflow: 'hidden' }}>
                <div className={`contador contador--color contador--${TONOS[r.codigo]}`} style={{ borderRadius: 0, boxShadow: 'none' }}>
                  <span className="contador__etiqueta">
                    <span className="contador__icono">
                      <ShieldCheck size={18} aria-hidden />
                    </span>
                    {r.nombre}
                  </span>
                  <span className="contador__valor">{r.activos}</span>
                  <span className="contador__nota">
                    usuario(s) activo(s) de {r.usuarios}
                  </span>
                </div>
                <div className="pila" style={{ padding: '0 20px 20px', gap: 10 }}>
                  <p className="texto-s texto-suave">{r.descripcion}</p>
                  <ul style={{ margin: 0, paddingLeft: 18 }} className="texto-s">
                    {r.permisos.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  <Link to={`/admin/usuarios?rol=${r.codigo}`} className="btn btn--secundario btn--s" style={{ alignSelf: 'flex-start' }}>
                    <Users size={14} aria-hidden /> Ver usuarios
                  </Link>
                </div>
              </section>
            ),
          )}
        </div>
      )}

      <section className="tarjeta">
        <h2 className="tarjeta__titulo" style={{ marginBottom: 12 }}>
          Matriz de permisos
        </h2>
        <div className="tabla-contenedor">
          <table className="tabla">
            <thead>
              <tr>
                <th scope="col">Capacidad</th>
                {['Solicitante', 'Técnico', 'Supervisor', 'Administrador'].map((r) => (
                  <th key={r} scope="col" style={{ textAlign: 'center' }}>
                    {r}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MATRIZ.map(([cap, roles]) => (
                <tr key={cap}>
                  <th scope="row" style={{ textAlign: 'left', fontWeight: 600, textTransform: 'none', letterSpacing: 0, color: 'var(--tinta)' }}>
                    {cap}
                  </th>
                  {['SOLICITANTE', 'TECNICO', 'SUPERVISOR', 'ADMINISTRADOR'].map((r) => (
                    <td key={r} style={{ textAlign: 'center' }}>
                      {roles.includes(r) ? (
                        <span className="insignia insignia--resuelta" style={{ padding: '4px 8px' }}>
                          <Check aria-hidden /> Sí
                        </span>
                      ) : (
                        <span className="texto-suave" aria-label="No">
                          —
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

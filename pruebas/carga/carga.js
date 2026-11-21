// Prueba de carga y de estrés de la API con k6.
//   Carga  (uso esperado):   docker run --rm -i -e CLAVE=... grafana/k6 run - < pruebas/carga/carga.js
//   Estrés (buscar el límite): agregar  -e ESCENARIO=estres
// Cada usuario virtual hace lo que hace un supervisor: lista solicitudes, abre el dashboard y un detalle.
import http from 'k6/http'
import { check, group, sleep } from 'k6'

const BASE = __ENV.BASE || 'http://host.docker.internal:8080'
const CORREO = __ENV.CORREO || 'jorge.salazar@unmsm.edu.pe'

const ESCENARIOS = {
  // Uso esperado: hasta 30 personas a la vez durante 2 minutos
  carga: [
    { duration: '30s', target: 30 },
    { duration: '2m', target: 30 },
    { duration: '15s', target: 0 },
  ],
  // Estrés: se sube por escalones hasta 200 usuarios para ver dónde se degrada
  estres: [
    { duration: '30s', target: 50 },
    { duration: '45s', target: 100 },
    { duration: '45s', target: 150 },
    { duration: '45s', target: 200 },
    { duration: '20s', target: 0 },
  ],
}

export const options = {
  stages: ESCENARIOS[__ENV.ESCENARIO || 'carga'],
  thresholds: {
    // RNF-05: el 95 % de las consultas responde en menos de 500 ms
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
  },
}

// Se inicia sesión una sola vez (el login tiene límite de intentos por IP) y todos reutilizan la cookie.
export function setup() {
  const inicial = http.get(`${BASE}/api/v1/perfil`)
  const xsrf = inicial.cookies['XSRF-TOKEN'][0].value
  const login = http.post(`${BASE}/api/v1/auth/login`, JSON.stringify({ correo: CORREO, contrasena: __ENV.CLAVE }), {
    headers: { 'Content-Type': 'application/json', 'X-XSRF-TOKEN': xsrf, Cookie: `XSRF-TOKEN=${xsrf}` },
  })
  if (login.status !== 200) throw new Error(`No se pudo iniciar sesión: ${login.status}`)
  return { sesion: login.cookies['SIGSU_SESION'][0].value }
}

export default function (datos) {
  const params = { headers: { Cookie: `SIGSU_SESION=${datos.sesion}` } }

  group('Seguimiento', () => {
    const r = http.get(`${BASE}/api/v1/solicitudes?tamano=10&orden=limite`, params)
    check(r, { 'lista 200': (x) => x.status === 200 })
    const codigo = r.status === 200 ? r.json('contenido.0.codigo') : null
    if (codigo) {
      const d = http.get(`${BASE}/api/v1/solicitudes/${codigo}`, params)
      check(d, { 'detalle 200': (x) => x.status === 200 })
    }
  })
  group('Dashboard', () => {
    check(http.get(`${BASE}/api/v1/indicadores?periodo=30d`, params), { 'indicadores 200': (x) => x.status === 200 })
  })
  group('Catálogos y avisos', () => {
    check(http.get(`${BASE}/api/v1/categorias`, params), { 'categorías 200': (x) => x.status === 200 })
    check(http.get(`${BASE}/api/v1/notificaciones`, params), { 'notificaciones 200': (x) => x.status === 200 })
  })
  sleep(1)
}

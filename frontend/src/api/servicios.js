import { api } from './cliente'

/** Un objeto por módulo del backend. Las páginas usan estas funciones, nunca fetch directamente. */

export const authApi = {
  login: (correo, contrasena) => api.post('/auth/login', { correo, contrasena }),
  logout: () => api.post('/auth/logout'),
  registro: (datos) => api.post('/auth/registro', datos),
  verificarCorreo: (token) => api.post('/auth/verificar-correo', { token }),
  reenviarVerificacion: (correo) => api.post('/auth/reenviar-verificacion', { correo }),
  recuperar: (correo) => api.post('/auth/recuperar', { correo }),
  restablecer: (token, contrasena) => api.post('/auth/restablecer', { token, contrasena }),
}

export const perfilApi = {
  obtener: () => api.get('/perfil'),
  actualizar: (datos) => api.patch('/perfil', datos),
  cambiarContrasena: (actual, nueva) => api.put('/perfil/contrasena', { actual, nueva }),
  cambiarAvatar: (estilo, semilla) => api.put('/perfil/avatar', { estilo, semilla }),
}

export const catalogosApi = {
  categorias: () => api.get('/categorias'),
  prioridades: () => api.get('/prioridades'),
  estados: () => api.get('/estados'),
  areas: () => api.get('/areas'),
  ubicaciones: (padreId) => api.get('/ubicaciones', { params: { padreId } }),
}

export const solicitudesApi = {
  listar: (filtros, signal) => api.get('/solicitudes', { params: filtros, signal }),
  resumen: () => api.get('/solicitudes/resumen'),
  detalle: (codigo) => api.get(`/solicitudes/${encodeURIComponent(codigo)}`),
  registrar: (datos) => api.post('/solicitudes', datos),
  duplicados: (ubicacionId, categoriaId) =>
    api.get('/solicitudes/posibles-duplicados', { params: { ubicacionId, categoriaId } }),
  transicion: (codigo, datos) => api.post(`/solicitudes/${encodeURIComponent(codigo)}/transiciones`, datos),
  cambiarPrioridad: (codigo, prioridadId, motivo) =>
    api.patch(`/solicitudes/${encodeURIComponent(codigo)}/prioridad`, { prioridadId, motivo }),
  reasignar: (codigo, tecnicoId, motivo) =>
    api.patch(`/solicitudes/${encodeURIComponent(codigo)}/tecnico`, { tecnicoId, motivo }),
  comentar: (codigo, texto, interno = false) =>
    api.post(`/solicitudes/${encodeURIComponent(codigo)}/comentarios`, { texto, interno }),
  adjuntar: (codigo, archivo) => {
    const formulario = new FormData()
    formulario.append('archivo', archivo)
    return api.subir(`/solicitudes/${encodeURIComponent(codigo)}/evidencias`, formulario)
  },
  seguir: (codigo) => api.post(`/solicitudes/${encodeURIComponent(codigo)}/seguidores`),
  dejarDeSeguir: (codigo) => api.eliminar(`/solicitudes/${encodeURIComponent(codigo)}/seguidores`),
  tecnicos: (areaId) => api.get('/gestion/tecnicos', { params: { areaId } }),
}

/** Administración (A-01 a A-10). El backend exige rol ADMINISTRADOR en /admin/**. */
export const adminApi = {
  usuarios: (filtros, signal) => api.get('/admin/usuarios', { params: filtros, signal }),
  usuario: (id) => api.get(`/admin/usuarios/${id}`),
  crearUsuario: (datos) => api.post('/admin/usuarios', datos),
  editarUsuario: (id, datos) => api.put(`/admin/usuarios/${id}`, datos),
  estadoUsuario: (id, activo) => api.patch(`/admin/usuarios/${id}/estado`, { activo }),
  restablecerContrasena: (id) => api.post(`/admin/usuarios/${id}/restablecer-contrasena`),
  roles: () => api.get('/admin/roles'),

  categorias: () => api.get('/admin/categorias'),
  guardarCategoria: (id, datos) => (id ? api.put(`/admin/categorias/${id}`, datos) : api.post('/admin/categorias', datos)),
  activarCategoria: (id, activo) => api.patch(`/admin/categorias/${id}/activo`, { activo }),

  prioridades: () => api.get('/admin/prioridades'),
  guardarPrioridad: (id, datos) => (id ? api.put(`/admin/prioridades/${id}`, datos) : api.post('/admin/prioridades', datos)),
  activarPrioridad: (id, activo) => api.patch(`/admin/prioridades/${id}/activo`, { activo }),

  guardarEstado: (codigo, datos) => api.put(`/admin/estados/${codigo}`, datos),

  areas: () => api.get('/admin/areas'),
  guardarArea: (id, datos) => (id ? api.put(`/admin/areas/${id}`, datos) : api.post('/admin/areas', datos)),
  activarArea: (id, activo) => api.patch(`/admin/areas/${id}/activo`, { activo }),

  ubicaciones: () => api.get('/admin/ubicaciones'),
  crearUbicacion: (padreId, nombre) => api.post('/admin/ubicaciones', { padreId, nombre }),
  renombrarUbicacion: (id, nombre) => api.put(`/admin/ubicaciones/${id}`, { nombre }),
  activarUbicacion: (id, activo) => api.patch(`/admin/ubicaciones/${id}/activo`, { activo }),

  configuracion: () => api.get('/admin/configuracion'),
  guardarConfiguracion: (clave, valor) => api.put(`/admin/configuracion/${clave}`, { valor }),

  auditoria: (filtros, signal) => api.get('/admin/auditoria', { params: filtros, signal }),
  accionesAuditoria: () => api.get('/admin/auditoria/acciones'),
}

export const notificacionesApi = {
  listar: () => api.get('/notificaciones'),
  marcar: (id) => api.patch(`/notificaciones/${id}/leida`),
  marcarTodas: () => api.post('/notificaciones/leer-todas'),
}

export const asistenteApi = {
  preguntar: (mensaje, historial) => api.post('/asistente/mensajes', { mensaje, historial }),
  /** HU-42: propone categoría, ambiente y urgencia desde un texto libre. No registra nada. */
  clasificar: (texto) => api.post('/asistente/clasificar', { texto }),
}

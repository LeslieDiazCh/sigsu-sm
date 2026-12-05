import {
  CircleCheckBig,
  ClipboardList,
  FilePlus2,
  Lock,
  Search,
  UserCheck,
  Wrench,
} from 'lucide-react'

/** Los 6 estados del enunciado: nombre, icono y descripción en el lenguaje del usuario. */
export const ESTADOS = {
  REGISTRADA: { nombre: 'Registrada', icono: FilePlus2, paraSolicitante: 'Recibimos tu solicitud. Un supervisor la revisará pronto.' },
  EN_EVALUACION: { nombre: 'En evaluación', icono: Search, paraSolicitante: 'Un supervisor está revisando tu solicitud para asignarla.' },
  ASIGNADA: { nombre: 'Asignada', icono: UserCheck, paraSolicitante: 'Tu solicitud ya tiene un técnico responsable.' },
  EN_ATENCION: { nombre: 'En atención', icono: Wrench, paraSolicitante: 'Un técnico ya está trabajando en tu solicitud.' },
  RESUELTA: { nombre: 'Resuelta', icono: CircleCheckBig, paraSolicitante: 'El técnico registró la solución. Confirma si se resolvió.' },
  CERRADA: { nombre: 'Cerrada', icono: Lock, paraSolicitante: 'La solicitud terminó su ciclo.' },
}

export const ORDEN_ESTADOS = ['REGISTRADA', 'EN_EVALUACION', 'ASIGNADA', 'EN_ATENCION', 'RESUELTA', 'CERRADA']

export const ESTADOS_ABIERTOS = ['REGISTRADA', 'EN_EVALUACION', 'ASIGNADA', 'EN_ATENCION']

export const ICONO_GENERICO = ClipboardList

export const ROLES = {
  SOLICITANTE: 'Solicitante',
  TECNICO: 'Técnico',
  SUPERVISOR: 'Supervisor',
  ADMINISTRADOR: 'Administrador',
}

export const TIPOS_SOLICITANTE = {
  ESTUDIANTE: 'Estudiante',
  DOCENTE: 'Docente',
  PERSONAL_ADMINISTRATIVO: 'Personal administrativo',
}

export const MOTIVOS_CIERRE = {
  CONFIRMADA: 'Solución confirmada por el solicitante',
  AUTOMATICA: 'Cierre automático sin respuesta',
  DUPLICADA: 'Cerrada por duplicada',
  IMPROCEDENTE: 'Cerrada por improcedente',
}

/** Textos de cada acción de la línea de tiempo. */
export const ACCIONES = {
  REGISTRAR: 'Registró la solicitud',
  EVALUAR: 'Inició la evaluación',
  ASIGNAR: 'Asignó un técnico',
  ASIGNAR_AUTOMATICO: 'Asignación automática por urgencia',
  CERRAR: 'Cerró la solicitud',
  INICIAR: 'Inició la atención',
  DEVOLVER: 'Devolvió la solicitud al supervisor',
  RESOLVER: 'Registró la solución',
  CONFIRMAR: 'Confirmó la solución',
  RECHAZAR: 'Indicó que el problema sigue',
  REASIGNAR: 'Reasignó la solicitud',
  CAMBIAR_PRIORIDAD: 'Cambió la prioridad',
  CIERRE_AUTOMATICO: 'Cierre automático',
}

/** Inicio de cada rol tras iniciar sesión. */
export function inicioDeRol(rol) {
  switch (rol) {
    case 'SOLICITANTE':
      return '/inicio'
    case 'TECNICO':
      return '/bandeja'
    case 'SUPERVISOR':
      return '/por-evaluar'
    default:
      return '/admin/usuarios'
  }
}

/** Facultades y dependencias para el registro (lista: reconocer antes que recordar). */
export const DEPENDENCIAS = [
  'Facultad de Ingeniería de Sistemas e Informática',
  'Facultad de Ciencias Matemáticas',
  'Facultad de Ciencias Físicas',
  'Facultad de Química e Ingeniería Química',
  'Facultad de Ingeniería Industrial',
  'Facultad de Ingeniería Electrónica y Eléctrica',
  'Facultad de Ciencias Administrativas',
  'Facultad de Ciencias Contables',
  'Facultad de Ciencias Económicas',
  'Facultad de Derecho y Ciencia Política',
  'Facultad de Letras y Ciencias Humanas',
  'Facultad de Educación',
  'Facultad de Medicina',
  'Facultad de Psicología',
  'Facultad de Ciencias Sociales',
  'Biblioteca Central',
  'Oficina General de Tecnologías de la Información',
  'Rectorado y oficinas administrativas',
  'Otra dependencia',
]

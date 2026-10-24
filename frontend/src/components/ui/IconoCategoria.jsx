import {
  Armchair,
  Building2,
  CalendarDays,
  ClipboardList,
  Droplets,
  FileText,
  KeyRound,
  MessageCircleQuestion,
  Monitor,
  Projector,
  Shield,
  Sparkles,
  Wifi,
  Zap,
} from 'lucide-react'

/** El backend guarda el nombre del icono (catálogo editable); aquí se traduce al componente. */
const ICONOS = {
  zap: Zap,
  droplets: Droplets,
  armchair: Armchair,
  'building-2': Building2,
  monitor: Monitor,
  projector: Projector,
  wifi: Wifi,
  'key-round': KeyRound,
  'calendar-days': CalendarDays,
  'file-text': FileText,
  'message-circle-question': MessageCircleQuestion,
  sparkles: Sparkles,
  shield: Shield,
}

export const NOMBRES_ICONOS = Object.keys(ICONOS)

/** Paleta por área para las fichas de categoría (estilo de tarjetas de color de Jiron). */
const TONOS = ['violeta', 'azul', 'ambar', 'rosa', 'menta']

export function tonoDeArea(areaId) {
  return TONOS[(Number(areaId) - 1 + TONOS.length) % TONOS.length]
}

export function IconoCategoria({ icono, tamano = 20, ...props }) {
  const Icono = ICONOS[icono] || ClipboardList
  return <Icono size={tamano} aria-hidden {...props} />
}

// HU-42 Completar la solicitud desde un texto libre y HU-07 prioridad Urgente en categorías que detienen una clase.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { asistenteApi } from '../../api/servicios'
import { NuevaSolicitud } from './NuevaSolicitud'

const URGENTE = { id: 4, codigo: 'URGENTE', nombre: 'Urgente', color: '#B91C1C', plazoHoras: 2 }
const ALTA = { id: 1, codigo: 'ALTA', nombre: 'Alta', color: '#EF4444', plazoHoras: 24 }
const AREA = { id: 2, nombre: 'Soporte Informático' }
const CATALOGOS = {
  categorias: [
    { id: 6, nombre: 'Proyector y multimedia', ejemplos: 'Proyector, ecran', icono: 'projector', tipo: 'SERVICIO', area: AREA, prioridadSugerida: ALTA },
  ],
  prioridades: [URGENTE, ALTA],
  areas: [AREA],
}

vi.mock('../../hooks/useCatalogos', () => ({ useCatalogos: () => CATALOGOS }))
vi.mock('../../app/layouts/AppLayout', () => ({ Encabezado: ({ titulo }) => <h1>{titulo}</h1> }))
vi.mock('../../components/ui/Toast', () => ({ useToast: () => ({ exito: vi.fn(), error: vi.fn() }) }))
vi.mock('../../api/servicios', () => ({
  asistenteApi: { clasificar: vi.fn() },
  catalogosApi: {
    ubicaciones: vi.fn((padre) =>
      Promise.resolve(
        {
          undefined: [{ id: 1, nombre: 'Ciudad Universitaria' }],
          1: [{ id: 151, nombre: 'FISI – Pabellón nuevo' }],
          151: [{ id: 152, nombre: 'Piso 2' }],
          152: [{ id: 3125, nombre: 'Aula 205 NP' }],
        }[padre] || [],
      ),
    ),
  },
  solicitudesApi: { duplicados: vi.fn(() => Promise.resolve([])) },
}))

const pantalla = () =>
  render(
    <MemoryRouter>
      <NuevaSolicitud />
    </MemoryRouter>,
  )

describe('NuevaSolicitud · Completar por mí', () => {
  beforeEach(() => {
    sessionStorage.clear()
    asistenteApi.clasificar.mockReset()
  })

  it('llena la categoría, el ambiente y "impide usar" con la propuesta y lleva a revisar los detalles', async () => {
    asistenteApi.clasificar.mockResolvedValue({
      categoriaId: 6,
      categoria: 'Proyector y multimedia',
      ubicacion: { sedeId: 1, edificioId: 151, pisoId: 152, ambienteId: 3125, ruta: 'Ciudad Universitaria › FISI – Pabellón nuevo › Piso 2 › Aula 205 NP' },
      descripcion: 'El proyector del aula 205 no prende y estoy en plena clase.',
      impideUso: true,
      motor: 'IA',
    })
    pantalla()
    await userEvent.type(screen.getByLabelText(/Cuéntanos qué pasa/), 'el proyector del aula 205 del pabellón nuevo no prende y estoy en clase')
    await userEvent.click(screen.getByRole('button', { name: 'Completar por mí' }))

    expect(asistenteApi.clasificar).toHaveBeenCalledWith('el proyector del aula 205 del pabellón nuevo no prende y estoy en clase')
    expect(await screen.findByText('Completamos el formulario con lo que contaste')).toBeInTheDocument()
    expect(screen.getByText('Proyector y multimedia')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: /Impide usar el ambiente/ })).toBeChecked()
    expect(screen.getByText('Pasa a Urgente (2 h) y se asigna de inmediato a un técnico.')).toBeInTheDocument()
    expect(screen.getByLabelText(/Describe el problema/)).toHaveValue('El proyector del aula 205 no prende y estoy en plena clase.')
    expect(await screen.findByRole('option', { name: 'Aula 205 NP' })).toBeInTheDocument()
    expect(screen.getByLabelText(/^Ambiente/)).toHaveValue('3125')
  })

  it('si no identifica el tipo de ayuda, lo dice y deja elegir la categoría', async () => {
    asistenteApi.clasificar.mockResolvedValue({ categoriaId: null, ubicacion: null, descripcion: 'x', impideUso: false, motor: 'REGLAS' })
    pantalla()
    await userEvent.type(screen.getByLabelText(/Cuéntanos qué pasa/), 'quisiera saber cómo estará el clima el fin de semana')
    await userEvent.click(screen.getByRole('button', { name: 'Completar por mí' }))

    expect(await screen.findByText(/No pudimos identificar el tipo de ayuda/)).toBeInTheDocument()
    expect(screen.getByText('Paso 1 de 3 · ¿Qué necesitas?')).toBeInTheDocument()
  })

  it('valida en el cliente que el texto tenga al menos 20 caracteres', async () => {
    pantalla()
    await userEvent.type(screen.getByLabelText(/Cuéntanos qué pasa/), 'no hay luz')
    await userEvent.click(screen.getByRole('button', { name: 'Completar por mí' }))

    expect(screen.getByText('Escribe entre 20 y 500 caracteres: qué falla y dónde.')).toBeInTheDocument()
    expect(asistenteApi.clasificar).not.toHaveBeenCalled()
  })
})

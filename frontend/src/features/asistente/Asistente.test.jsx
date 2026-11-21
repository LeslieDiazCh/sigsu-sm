// HU-40 Asistente: abrir el panel, preguntar con una sugerencia y recibir la respuesta con sus enlaces.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { asistenteApi } from '../../api/servicios'
import { Asistente } from './Asistente'

vi.mock('../../api/servicios', () => ({ asistenteApi: { preguntar: vi.fn() } }))
vi.mock('../../app/sesion', () => ({ useSesion: () => ({ usuario: { nombres: 'Valeria', rol: 'SOLICITANTE' } }) }))

const abrir = async () => {
  render(
    <MemoryRouter>
      <Asistente />
    </MemoryRouter>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Abrir el asistente' }))
}

describe('Asistente', () => {
  beforeEach(() => {
    asistenteApi.preguntar.mockReset()
    Element.prototype.scrollIntoView = vi.fn()
  })

  it('saluda por el nombre y ofrece sugerencias según el rol', async () => {
    await abrir()
    expect(screen.getByText('Hola, Valeria. ¿En qué te ayudo?')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '¿Cómo registro una solicitud?' })).toBeInTheDocument()
  })

  it('envía la pregunta y muestra la respuesta con un enlace a la solicitud', async () => {
    asistenteApi.preguntar.mockResolvedValue({
      respuesta: 'Tienes 1 solicitud(es) abiertas:\n• SOL-2026-000041 · Red e Internet · En atención',
      enlaces: [{ texto: 'Ver SOL-2026-000041', ruta: '/solicitudes/SOL-2026-000041' }],
      motor: 'GUIADO',
    })
    await abrir()
    await userEvent.click(screen.getByRole('button', { name: '¿Cómo van mis solicitudes?' }))

    expect(asistenteApi.preguntar).toHaveBeenCalledWith('¿Cómo van mis solicitudes?', [])
    expect(await screen.findByText(/SOL-2026-000041 · Red e Internet/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver SOL-2026-000041' })).toHaveAttribute('href', '/solicitudes/SOL-2026-000041')
  })

  it('en la segunda pregunta envía el historial de la conversación', async () => {
    asistenteApi.preguntar.mockResolvedValue({ respuesta: 'Respuesta', enlaces: [], motor: 'GUIADO' })
    await abrir()
    await userEvent.type(screen.getByLabelText('Escribe tu pregunta'), 'hola{Enter}')
    await screen.findByText('Respuesta')
    await userEvent.type(screen.getByLabelText('Escribe tu pregunta'), 'plazos{Enter}')

    expect(asistenteApi.preguntar).toHaveBeenLastCalledWith('plazos', [
      { rol: 'usuario', texto: 'hola' },
      { rol: 'asistente', texto: 'Respuesta' },
    ])
  })

  it('muestra el mensaje del servidor cuando la consulta falla', async () => {
    asistenteApi.preguntar.mockRejectedValue({ message: 'Enviaste muchos mensajes seguidos. Espera un minuto e inténtalo de nuevo.' })
    await abrir()
    await userEvent.type(screen.getByLabelText('Escribe tu pregunta'), 'hola{Enter}')
    expect(await screen.findByText(/Espera un minuto/)).toBeInTheDocument()
  })
})

// HU-01 Iniciar sesión: ante credenciales incorrectas se recuerda la regla de bloqueo, sin decir cuántos intentos quedan.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { Login } from './Login'

const iniciarSesion = vi.fn()
vi.mock('../../app/sesion', () => ({ useSesion: () => ({ iniciarSesion, expirada: false }) }))
vi.mock('../../api/servicios', () => ({ authApi: { reenviarVerificacion: vi.fn() } }))

const abrir = () =>
  render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>,
  )

async function ingresar() {
  await userEvent.type(screen.getByLabelText(/Correo institucional/), 'valeria.castro@unmsm.edu.pe')
  await userEvent.type(screen.getByLabelText(/Contraseña/), 'clave-equivocada')
  await userEvent.click(screen.getByRole('button', { name: /Ingresar/ }))
}

describe('Iniciar sesión', () => {
  it('con credenciales incorrectas muestra el error y la regla de bloqueo', async () => {
    iniciarSesion.mockRejectedValueOnce(Object.assign(new Error('Correo o contraseña incorrectos.'), { codigo: 'CREDENCIALES', status: 401 }))
    abrir()
    await ingresar()
    expect(await screen.findByText('Correo o contraseña incorrectos.')).toBeInTheDocument()
    expect(screen.getByText(/tras 3 intentos fallidos la cuenta se bloquea 15 minutos/)).toBeInTheDocument()
    expect(screen.queryByText(/te quedan/i)).not.toBeInTheDocument()
  })

  it('con la cuenta bloqueada muestra solo el mensaje del bloqueo', async () => {
    iniciarSesion.mockRejectedValueOnce(
      Object.assign(new Error('Tu cuenta está bloqueada por varios intentos fallidos. Inténtalo de nuevo en 14 minuto(s) o recupera tu contraseña.'), { codigo: 'CUENTA_BLOQUEADA', status: 423 }),
    )
    abrir()
    await ingresar()
    expect(await screen.findByText(/Tu cuenta está bloqueada/)).toBeInTheDocument()
    expect(screen.queryByText(/tras 3 intentos fallidos/)).not.toBeInTheDocument()
  })
})

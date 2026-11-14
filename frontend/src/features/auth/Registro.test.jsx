// HU-02 Crear cuenta: el formulario se completa en dos pasos y cada paso se valida antes de continuar.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { Registro } from './Registro'

vi.mock('../../api/servicios', () => ({ authApi: { registro: vi.fn() } }))

const abrir = () =>
  render(
    <MemoryRouter>
      <Registro />
    </MemoryRouter>,
  )

describe('Crear cuenta', () => {
  it('no avanza con los datos vacíos y marca cada campo', async () => {
    abrir()
    await userEvent.click(screen.getByRole('button', { name: /Continuar/ }))
    expect(screen.getByText('Ingresa tus nombres.')).toBeInTheDocument()
    expect(screen.getByText('Ingresa tus apellidos.')).toBeInTheDocument()
    expect(screen.getByText('Selecciona tu facultad o dependencia.')).toBeInTheDocument()
    expect(screen.queryByLabelText('Correo institucional')).not.toBeInTheDocument()
  })

  it('con el paso 1 completo pasa a los datos de acceso', async () => {
    abrir()
    await userEvent.type(screen.getByLabelText(/Nombres/), 'Ana')
    await userEvent.type(screen.getByLabelText(/Apellidos/), 'Pérez')
    const dependencia = screen.getByLabelText(/Facultad o dependencia/)
    await userEvent.selectOptions(dependencia, dependencia.querySelectorAll('option')[1])
    await userEvent.click(screen.getByRole('button', { name: /Continuar/ }))

    expect(screen.getByLabelText(/Correo institucional/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Crear cuenta/ })).toBeInTheDocument()
  })

  it('en el paso 2 exige un correo institucional y que las contraseñas coincidan', async () => {
    abrir()
    await userEvent.type(screen.getByLabelText(/Nombres/), 'Ana')
    await userEvent.type(screen.getByLabelText(/Apellidos/), 'Pérez')
    const dependencia = screen.getByLabelText(/Facultad o dependencia/)
    await userEvent.selectOptions(dependencia, dependencia.querySelectorAll('option')[1])
    await userEvent.click(screen.getByRole('button', { name: /Continuar/ }))

    await userEvent.type(screen.getByLabelText(/Correo institucional/), 'ana@gmail.com')
    await userEvent.type(screen.getByLabelText(/^Contraseña/), 'Sanmarcos2026')
    await userEvent.type(screen.getByLabelText(/Repite la contraseña/), 'otra-clave-1')
    await userEvent.click(screen.getByRole('button', { name: /Crear cuenta/ }))

    expect(screen.getByText('Usa tu correo institucional (@unmsm.edu.pe).')).toBeInTheDocument()
    expect(screen.getByText('Las contraseñas no coinciden.')).toBeInTheDocument()
  })
})

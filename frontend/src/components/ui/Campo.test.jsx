// Campo accesible: etiqueta asociada, error anunciado y botón para mostrar la contraseña (pautas de UI del curso).
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CampoContrasena, CampoTexto } from './Campo'

describe('CampoTexto', () => {
  it('asocia la etiqueta visible con la entrada', () => {
    render(<CampoTexto etiqueta="Nombres" obligatorio />)
    expect(screen.getByLabelText(/Nombres/)).toHaveAttribute('aria-required', 'true')
  })

  it('muestra el error junto al campo y lo enlaza para lectores de pantalla', () => {
    render(<CampoTexto etiqueta="Correo institucional" error="Ingresa tu correo institucional." />)
    const entrada = screen.getByLabelText('Correo institucional')
    expect(entrada).toHaveAttribute('aria-invalid', 'true')
    expect(entrada).toHaveAccessibleDescription('Ingresa tu correo institucional.')
  })

  it('muestra la ayuda solo mientras no hay error', () => {
    const { rerender } = render(<CampoTexto etiqueta="Descripción" ayuda="Mínimo 20 caracteres." />)
    expect(screen.getByText('Mínimo 20 caracteres.')).toBeInTheDocument()
    rerender(<CampoTexto etiqueta="Descripción" ayuda="Mínimo 20 caracteres." error="Describe el problema." />)
    expect(screen.queryByText('Mínimo 20 caracteres.')).not.toBeInTheDocument()
  })
})

describe('CampoContrasena', () => {
  it('oculta la contraseña y permite mostrarla con el botón', async () => {
    render(<CampoContrasena />)
    const entrada = screen.getByLabelText('Contraseña')
    expect(entrada).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button'))
    expect(entrada).toHaveAttribute('type', 'text')
  })
})

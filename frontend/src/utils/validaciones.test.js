// Validaciones del cliente (HU-01, HU-02, HU-07 y HU-09). El servidor vuelve a validar; aquí se prueba la orientación al usuario.
import { describe, expect, it } from 'vitest'
import { archivoEvidencia, contrasena, correoInstitucional, longitud, requerido, validar } from './validaciones'

describe('correo institucional', () => {
  it('acepta un correo @unmsm.edu.pe, sin importar mayúsculas ni espacios', () => {
    expect(correoInstitucional('  Ana.Torres@UNMSM.edu.pe ')).toBeNull()
  })
  it('pide el correo cuando está vacío', () => {
    expect(correoInstitucional('')).toBe('Ingresa tu correo institucional.')
  })
  it('rechaza un formato inválido', () => {
    expect(correoInstitucional('ana.torres')).toMatch(/correo válido/)
  })
  it('rechaza correos de otros dominios', () => {
    expect(correoInstitucional('ana@gmail.com')).toBe('Usa tu correo institucional (@unmsm.edu.pe).')
  })
})

describe('contraseña', () => {
  it.each([
    ['', 'Crea una contraseña.'],
    ['corta', 'La contraseña debe tener al menos 8 caracteres.'],
    ['x'.repeat(73), 'La contraseña admite hasta 72 caracteres.'],
  ])('"%s" → %s', (valor, mensaje) => {
    expect(contrasena(valor)).toBe(mensaje)
  })
  it('acepta de 8 a 72 caracteres', () => {
    expect(contrasena('Sanmarcos2026')).toBeNull()
  })
})

describe('descripción de la solicitud (20 a 1000 caracteres)', () => {
  const descripcion = longitud(20, 1000, 'La descripción')
  it('rechaza menos de 20 caracteres', () => {
    expect(descripcion('No funciona')).toBe('La descripción debe tener al menos 20 caracteres.')
  })
  it('no cuenta los espacios de los extremos', () => {
    expect(descripcion(`   ${'a'.repeat(19)}   `)).not.toBeNull()
  })
  it('acepta una descripción completa', () => {
    expect(descripcion('El wifi del laboratorio se desconecta cada pocos minutos.')).toBeNull()
  })
})

describe('validar un formulario completo', () => {
  const reglas = {
    nombres: requerido('Ingresa tus nombres.'),
    correo: correoInstitucional,
    confirmacion: [requerido('Repite la contraseña.'), (v, todos) => (v !== todos.contrasena ? 'Las contraseñas no coinciden.' : null)],
  }
  it('devuelve solo los campos con error, con el primer mensaje de cada uno', () => {
    expect(validar({ nombres: '', correo: 'ana@unmsm.edu.pe', contrasena: 'abcdefgh', confirmacion: 'otra' }, reglas)).toEqual({
      nombres: 'Ingresa tus nombres.',
      confirmacion: 'Las contraseñas no coinciden.',
    })
  })
  it('devuelve un objeto vacío cuando todo es válido', () => {
    expect(validar({ nombres: 'Ana', correo: 'ana@unmsm.edu.pe', contrasena: 'abcdefgh', confirmacion: 'abcdefgh' }, reglas)).toEqual({})
  })
})

describe('evidencias (JPG, PNG o PDF de hasta 5 MB)', () => {
  const archivo = (name, type, size) => ({ name, type, size })
  it('acepta una foto JPG pequeña', () => {
    expect(archivoEvidencia(archivo('foto.jpg', 'image/jpeg', 200_000))).toBeNull()
  })
  it('rechaza otros tipos de archivo', () => {
    expect(archivoEvidencia(archivo('virus.exe', 'application/x-msdownload', 1000))).toBe('"virus.exe" no es JPG, PNG ni PDF.')
  })
  it('rechaza archivos de más de 5 MB', () => {
    expect(archivoEvidencia(archivo('plano.pdf', 'application/pdf', 6 * 1024 * 1024))).toBe('"plano.pdf" supera los 5 MB.')
  })
})

// Configuración común de las pruebas: aserciones del DOM. Testing Library limpia el DOM entre pruebas
// por sí sola porque Vitest expone afterEach de forma global (test.globals en vite.config.js).
import '@testing-library/jest-dom/vitest'

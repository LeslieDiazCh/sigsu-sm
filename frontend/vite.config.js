import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// En desarrollo, /api se redirige al backend: el navegador ve un solo origen,
// así la cookie de sesión (HttpOnly, SameSite=Strict) viaja sin problemas de CORS.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        // A través del proxy la petición ya es del mismo origen: se quita Origin para que CORS
        // no la rechace si se abre la app como 127.0.0.1 en lugar de localhost.
        configure: (proxy) => proxy.on('proxyReq', (req) => req.removeHeader('origin')),
      },
    },
  },
  // Pruebas con Vitest en un navegador simulado (jsdom)
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/pruebas/configuracion.js',
    css: false,
    coverage: { provider: 'v8', include: ['src/**/*.{js,jsx}'], exclude: ['src/**/*.test.*', 'src/pruebas/**', 'src/main.jsx'] },
  },
})

# SIGSU-SM · Frontend

Aplicación React 19 + Vite. Cómo levantarla, las cuentas de prueba y la estructura del proyecto están en el
[README principal](../README.md).

```bash
npm install
npm run dev     # http://localhost:5173 (las llamadas a /api van al backend en http://localhost:8080)
npm test        # pruebas con Vitest
npm run build   # versión de producción en dist/
```

`src/app` router, sesión y layouts · `src/api` cliente HTTP · `src/features` vistas por funcionalidad ·
`src/components/ui` componentes reutilizables · `src/styles` tokens y estilos.

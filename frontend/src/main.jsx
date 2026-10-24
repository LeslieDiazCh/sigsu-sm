import '@fontsource-variable/plus-jakarta-sans'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './app/App'
import { SesionProvider } from './app/sesion'
import { ToastProvider } from './components/ui/Toast'
import './styles/tokens.css'
import './styles/base.css'
import './styles/ui.css'
import './styles/paginas.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <SesionProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </SesionProvider>
    </BrowserRouter>
  </StrictMode>,
)

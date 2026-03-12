import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

const rootEl = document.getElementById('root')
rootEl.style.width = '100%'
rootEl.style.minHeight = '100vh'

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

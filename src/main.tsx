import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import './index.css'
import './lib/motion'

// After a new deployment, an open tab may ask for a file that no longer exists. Reload once to update it.
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('airlab_chunk_reload') ?? 0)
  if (Date.now() - last < 10_000) return
  event.preventDefault()
  sessionStorage.setItem('airlab_chunk_reload', String(Date.now()))
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)

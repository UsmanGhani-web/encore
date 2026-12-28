import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ToastProvider } from '@/components/common/Toaster'
import { AuthProvider } from '@/context/AuthContext'

// Defensive sanitization: Purge any legacy oversized tokens or rogue cookies that trigger HTTP 431
if (typeof window !== 'undefined') {
  try {
    const token = localStorage.getItem('encore_token') || sessionStorage.getItem('encore_token')
    if (token && token.length > 4096) {
      console.warn('[Bootstrap] Purged oversized legacy auth token (>4KB)')
      localStorage.removeItem('encore_token')
      sessionStorage.removeItem('encore_token')
    }
  } catch {}

  // Recover gracefully when a new deploy replaces lazy-loaded chunk hashes mid-session.
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault()
    try {
      const lastReload = Number(sessionStorage.getItem('chunk_reload_time') || 0)
      const now = Date.now()
      if (!lastReload || now - lastReload > 8000) {
        sessionStorage.setItem('chunk_reload_time', String(now))
        window.location.reload()
      }
    } catch {
      window.location.reload()
    }
  })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </AuthProvider>
  </StrictMode>,
)


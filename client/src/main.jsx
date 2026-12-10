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


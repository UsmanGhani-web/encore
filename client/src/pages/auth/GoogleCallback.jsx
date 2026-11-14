import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { setToken, refreshSession } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { roleMeta } from '@/config/navigation'

function decodeJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1]
    if (!base64Url) return null
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    )
    return JSON.parse(json)
  } catch {
    return null
  }
}

function safeReturnPath(value) {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\') || value === '/login' || value === '/register') {
    return ''
  }
  try {
    const url = new URL(value, window.location.origin)
    return url.origin === window.location.origin ? `${url.pathname}${url.search}${url.hash}` : ''
  } catch {
    return ''
  }
}

/**
 * GoogleCallback completes the OAuth login flow seamlessly:
 * 1. Reads access token from query param ?token=...
 * 2. Decodes user profile directly from enriched JWT payload
 * 3. Persists token in memory + sessionStorage/localStorage
 * 4. Navigates cleanly to dashboard
 */
export default function GoogleCallback() {
  const navigate = useNavigate()
  const { setSession } = useAuth()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const tokenFromUrl = params.get('token')
    const rawReturnTo = params.get('returnTo')
    const returnTo = safeReturnPath(rawReturnTo)

    let currentUser = null

    if (tokenFromUrl) {
      setToken(tokenFromUrl)
      const payload = decodeJwtPayload(tokenFromUrl)
      if (payload?.sub) {
        currentUser = {
          _id: payload.sub,
          id: payload.id || payload.sub,
          role: payload.role || 'attendee',
          email: payload.email || '',
          name: payload.name || 'User',
          avatar: payload.avatar || null,
          companyName: payload.companyName || null,
          accountStatus: payload.accountStatus || 'active',
          organizerStatus: payload.organizerStatus,
        }
      }
    }

    if (currentUser) {
      setSession(currentUser)
      const role = currentUser.role || 'attendee'
      const baseRoute = roleMeta[role]?.base || '/'
      const dest = returnTo && returnTo !== '/' ? returnTo : baseRoute
      navigate(dest, { replace: true })
      return
    }

    // Fallback: try refresh session via cookie
    refreshSession().then((session) => {
      if (session?.user) {
        setSession(session.user)
        const role = session.user.role || 'attendee'
        const baseRoute = roleMeta[role]?.base || '/'
        const dest = returnTo && returnTo !== '/' ? returnTo : baseRoute
        navigate(dest, { replace: true })
      } else {
        navigate('/login?error=Google%20sign-in%20failed', { replace: true })
      }
    }).catch(() => {
      navigate('/login?error=Google%20sign-in%20failed', { replace: true })
    })
  }, [navigate, setSession])

  return null
}

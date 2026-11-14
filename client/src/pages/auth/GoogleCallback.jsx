import { useEffect } from 'react'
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
 * GoogleCallback completes the OAuth login flow directly:
 * 1. Reads access token from query param ?token=...
 * 2. Decodes payload immediately for zero-latency session resolution
 * 3. Installs session and redirects directly to role dashboard or returnTo
 * 4. No trapped modals, no stuck spinners, clean seamless navigation
 */
export default function GoogleCallback() {
  const { setSession } = useAuth()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const tokenFromUrl = params.get('token')
    const rawReturnTo = params.get('returnTo')
    const returnTo = safeReturnPath(rawReturnTo)

    async function finish() {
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

      // If token wasn't in URL, exchange refresh cookie
      if (!currentUser) {
        try {
          const session = await refreshSession()
          if (session?.user) {
            currentUser = session.user
          }
        } catch {
          // ignore
        }
      }

      if (currentUser) {
        setSession(currentUser)
        const role = currentUser.role || 'attendee'
        const baseRoute = roleMeta[role]?.base || '/'
        const dest = returnTo && returnTo !== '/' ? returnTo : baseRoute
        // Direct replacement navigation - ensures instant redirection
        window.location.replace(dest)
        return
      }

      // Fallback redirect to login
      window.location.replace('/login?error=Google%20sign-in%20failed.%20Please%20try%20again.')
    }

    finish()
  }, [setSession])

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#070D14]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#DF9638] border-t-transparent" />
    </div>
  )
}

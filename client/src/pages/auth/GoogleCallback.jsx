import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api, setToken, refreshSession } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { roleMeta } from '@/config/navigation'
import { AlertCircle, CheckCircle2 } from 'lucide-react'

function safeReturnPath(value) {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return ''
  try {
    const url = new URL(value, window.location.origin)
    return url.origin === window.location.origin ? `${url.pathname}${url.search}${url.hash}` : ''
  } catch {
    return ''
  }
}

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

/**
 * GoogleCallback completes the OAuth login flow:
 * 1. Reads access token from query param ?token=...
 * 2. Decodes payload immediately for instant responsiveness
 * 3. Fetches fresh profile from /auth/me or falls back to refresh cookie
 * 4. Renders a luxury preloader and navigates cleanly
 */
export default function GoogleCallback() {
  const navigate = useNavigate()
  const { setSession } = useAuth()
  const [errorMsg, setErrorMsg] = useState('')
  const [statusText, setStatusText] = useState('Verifying credentials with Google...')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const tokenFromUrl = params.get('token')
    const returnTo = safeReturnPath(params.get('returnTo'))

    let isMounted = true

    async function completeAuth() {
      try {
        let currentUser = null

        // 1. Direct access token delivered in redirect URL
        if (tokenFromUrl) {
          setToken(tokenFromUrl)

          // Immediate token payload decode as safety net
          const payload = decodeJwtPayload(tokenFromUrl)
          if (payload?.sub) {
            currentUser = {
              _id: payload.sub,
              id: payload.sub,
              role: payload.role || 'attendee',
              email: payload.email || '',
              name: payload.name || 'User',
            }
          }

          // Fetch full user record from /auth/me
          try {
            setStatusText('Loading account workspace...')
            const res = await api.get('/auth/me')
            if (res?.user) {
              currentUser = res.user
            }
          } catch (meErr) {
            console.warn('[GoogleCallback] /auth/me fallback to decoded token:', meErr.message)
          }
        }

        // 2. Fall back to refresh cookie if no token in URL
        if (!currentUser) {
          setStatusText('Refreshing authentication session...')
          const session = await refreshSession()
          if (session?.user) {
            currentUser = session.user
          }
        }

        if (!currentUser) {
          throw new Error('Google sign-in could not establish a valid session. Please try again.')
        }

        if (!isMounted) return

        setStatusText('Sign-in confirmed! Redirecting...')
        setSession(currentUser)
        // Do NOT fire encore:session-established here — setSession already updates AuthContext.
        // Firing it would trigger a redundant loadMe() that could reset loading state.

        const role = currentUser.role || 'attendee'
        const baseRoute = roleMeta[role]?.base || '/'
        const dest = returnTo || baseRoute

        // Smooth brief transition
        setTimeout(() => {
          if (isMounted) {
            navigate(dest, { replace: true })
          }
        }, 400)
      } catch (err) {
        console.error('[GoogleCallback] OAuth error:', err)
        if (isMounted) {
          setErrorMsg(err.message || 'Authentication failed. Please return to the login page.')
        }
      }
    }

    completeAuth()

    return () => {
      isMounted = false
    }
  }, [navigate, setSession])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#070D14] px-4 text-center">
      {errorMsg ? (
        <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-[#0E1A26]/80 p-8 shadow-2xl backdrop-blur-md">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 text-red-400">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h2 className="font-serif text-xl font-bold text-[#E5DAC8]">Sign-in Encountered an Issue</h2>
          <p className="mt-2 text-sm text-white/60">{errorMsg}</p>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              to="/login"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#DF9638] to-[#C88A48] text-sm font-bold text-[#070D14] shadow-lg transition-transform hover:scale-[1.02]"
            >
              Return to Login
            </Link>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#0E1A26]/80 p-8 shadow-2xl backdrop-blur-md">
          {/* Animated luxury branding ring */}
          <div className="relative mx-auto mb-6 flex h-16 w-16 items-center justify-center">
            <div className="absolute inset-0 animate-ping rounded-full bg-[#DF9638]/20" />
            <div className="h-12 w-12 animate-spin rounded-full border-2 border-[#DF9638] border-t-transparent shadow-lg" />
          </div>

          <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-[#DF9638]">✦ ENCORE LUXURY ✦</span>
          <h2 className="mt-2 font-serif text-2xl font-semibold tracking-wide text-[#E5DAC8]">
            Authenticating with Google
          </h2>
          <p className="mt-2 text-sm text-white/60">{statusText}</p>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-white/40">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>Secure TLS 1.3 · Single Sign-On</span>
          </div>
        </div>
      )}
    </div>
  )
}

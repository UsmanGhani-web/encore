import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, setToken, refreshSession } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { roleMeta } from '@/config/navigation'

function safeReturnPath(value) {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return ''
  try {
    const url = new URL(value, window.location.origin)
    return url.origin === window.location.origin ? `${url.pathname}${url.search}${url.hash}` : ''
  } catch {
    return ''
  }
}

/**
 * GoogleCallback completes the OAuth login flow:
 * 1. Checks for direct access token delivered via query param
 * 2. Or exchanges the httpOnly refresh cookie for an access token
 * 3. Safely redirects to the role base dashboard or original returnTo page.
 */
export default function GoogleCallback() {
  const navigate = useNavigate()
  const { setSession } = useAuth()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const tokenFromUrl = params.get('token')
    const returnTo = safeReturnPath(params.get('returnTo'))

    ;(async () => {
      try {
        let currentUser = null

        // Step 1: The server redirects here with a short-lived access token.
        if (tokenFromUrl) {
          setToken(tokenFromUrl)
          try {
            const res = await api.get('/auth/me')
            currentUser = res?.user
          } catch (err) {
            console.warn('[Google Callback] /auth/me failed:', err)
          }
        }

        // Step 2: If the token path failed, fall back to the refresh cookie.
        if (!currentUser) {
          const session = await refreshSession()
          currentUser = session?.user
        }

        // Step 3: If still no user, throw error with helpful message
        if (!currentUser) {
          throw new Error(
            'Google sign-in did not establish a valid session. This may be due to:\n' +
              '- Blocked third-party cookies\n' +
              '- Incorrect redirect URI configuration\n' +
              '- Expired authorization code'
          )
        }

        const dest = returnTo || roleMeta[currentUser.role]?.base || '/'
        console.log('[Google Callback] Successful sign-in as:', currentUser.email, '→ Redirecting to:', dest)

        // Install the session in context, then SPA-navigate. A full reload
        // (window.location) would discard the in-memory access token.
        setSession(currentUser)
        navigate(dest, { replace: true })
      } catch (err) {
        console.error('[Google Callback] Authentication error:', err)
        navigate('/login?oauthError=session', { replace: true })
      }
    })()

    // Add timeout to prevent infinite loading
    const timeout = setTimeout(() => {
      navigate('/login?oauthError=timeout', { replace: true })
    }, 15000) // 15 second timeout

    return () => clearTimeout(timeout)
  }, [navigate, setSession])

  // No render - direct redirect for instant experience
  return null
}

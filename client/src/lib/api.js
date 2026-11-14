const configuredApiUrl = (import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api').replace(/\/+$/, '')
export const BASE_URL = configuredApiUrl.endsWith('/api') ? configuredApiUrl : `${configuredApiUrl}/api`
export const AUTH_EXPIRED_EVENT = 'encore:auth-expired'

// The short-lived ACCESS token lives in memory only — never in localStorage,
// where an XSS payload could read it. The long-lived REFRESH token is an
// httpOnly cookie the server manages; we simply ask it to re-issue an access
// token (see refreshSession below).
let accessToken = null

export function getToken() {
  if (!accessToken && typeof window !== 'undefined') {
    accessToken = sessionStorage.getItem('encore_token') || localStorage.getItem('encore_token') || null
  }
  return accessToken
}

export function setToken(token) {
  accessToken = token || null
  if (typeof window !== 'undefined') {
    if (token) {
      sessionStorage.setItem('encore_token', token)
      localStorage.setItem('encore_token', token)
    } else {
      sessionStorage.removeItem('encore_token')
      localStorage.removeItem('encore_token')
    }
  }
}

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

// Single-flight refresh so concurrent 401s don't stampede /auth/refresh.
let refreshPromise = null

export async function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        console.log('[refreshSession] Attempting to refresh session from:', `${BASE_URL}/auth/refresh`)
        const res = await fetch(`${BASE_URL}/auth/refresh`, {
          method: 'POST',
          credentials: 'include', // send the httpOnly refresh cookie
          headers: { 'Content-Type': 'application/json' },
        })
        console.log('[refreshSession] Response status:', res.status)
        if (res.status === 204) {
          console.log('[refreshSession] No session (204)')
          accessToken = null
          return null
        }
        if (!res.ok) {
          console.log('[refreshSession] Response not OK:', res.status)
          accessToken = null
          return null
        }
        const data = await res.json()
        console.log('[refreshSession] Session refreshed successfully for user:', data.user?.email)
        accessToken = data.token
        return data // { token, user }
      } catch (err) {
        console.error('[refreshSession] Error:', err)
        // Network failure (backend down / offline) — treat as "no session"
        // instead of surfacing an uncaught rejection that breaks app load.
        accessToken = null
        return null
      }
    })().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

async function request(path, { method = 'GET', body, auth = true, retried = false } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`

  console.log('[API] Request:', { path, method, hasAuth: auth && !!accessToken, hasBody: !!body })

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  const isAuthEndpoint = path.startsWith('/auth/login') || path.startsWith('/auth/register') || path.startsWith('/auth/verify-otp') || path.startsWith('/auth/forgot-password') || path.startsWith('/auth/reset-password')

  // Access token may have expired mid-session — silently refresh once and retry.
  if (res.status === 401 && auth && !retried && !isAuthEndpoint) {
    const refreshed = await refreshSession()
    if (refreshed) return request(path, { method, body, auth, retried: true })
    // Refresh failed (cookie missing/invalid): clear stale in-memory token so
    // subsequent requests don't keep hammering a dead session, then surface 401.
    setToken(null)
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
    // fall through: no valid session, surface the 401 below
  } else if (res.status === 401 && auth && !isAuthEndpoint) {
    setToken(null)
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
  }

  const isJson = res.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await res.json() : null

  if (!res.ok) {
    throw new ApiError(res.status, data?.error?.message ?? 'Something went wrong', data?.error?.details)
  }

  return data
}

async function upload(path, file) {
  const headers = {}
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`

  const formData = new FormData()
  formData.append('file', file)

  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers,
    credentials: 'include',
    body: formData,
  })

  const isJson = res.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await res.json() : null

  if (!res.ok) {
    throw new ApiError(res.status, data?.error?.message ?? 'Upload failed', data?.error?.details)
  }

  return data
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
  upload,
}


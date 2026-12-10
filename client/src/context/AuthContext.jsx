import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api, setToken, getToken, refreshSession, ApiError, AUTH_EXPIRED_EVENT } from '@/lib/api'
import { toast } from 'react-hot-toast'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // On first load the in-memory access token is empty. If the browser still
  // holds a valid httpOnly refresh cookie, silently exchange it for a session.
  const loadMe = useCallback(async () => {
    try {
      const session = await refreshSession()
      if (session?.user) {
        setUser(session.user)
        setLoading(false)
        return
      }

      // If no session and no in-memory access token, visitor is simply unauthenticated.
      if (!getToken()) {
        setUser(null)
        setLoading(false)
        return
      }

      // Only attempt /auth/me if an access token was preserved in memory
      const { user: me } = await api.get('/auth/me')
      setUser(me)
    } catch {
      setToken(null)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMe()
    // Google OAuth completes outside the normal login() flow — the callback
    // page sets the access token then signals us to re-resolve the session.
    const onSessionEstablished = () => loadMe()
    window.addEventListener('encore:session-established', onSessionEstablished)
    return () => window.removeEventListener('encore:session-established', onSessionEstablished)
  }, [loadMe])

  useEffect(() => {
    const handleAuthExpired = () => {
      setUser(null)
      setToken(null)
      // Never force a hard reload if already on an auth page
      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
        toast.error('Session expired. Please log in again.')
        window.location.href = '/login'
      }
    }
    window.addEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired)
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired)
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    if (res.requiresOTP) {
      return res
    }
    setToken(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const verifyLoginOTP = useCallback(async (userId, otp) => {
    const res = await api.post('/auth/verify-otp', { userId, otp })
    setToken(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const register = useCallback(async (payload) => {
    try {
      const { token, user: newUser } = await api.post('/auth/register', payload)
      setToken(token)
      setUser(newUser)
      toast.success('Account created successfully!')
      return newUser
    } catch (error) {
      toast.error('Registration failed. Please try again.')
      throw error
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      // Ask the server to revoke the refresh-token family + clear the cookie.
      await api.post('/auth/logout')
    } catch {
      // ignore — still clear local state
    }
    setToken(null)
    setUser(null)
    toast.success('Logged out successfully!')
  }, [])

  // Lets the Google OAuth callback install a session without a full reload
  // (which would wipe the in-memory access token before it can be used).
  const setSession = useCallback((sessionUser) => {
    setUser(sessionUser)
    setLoading(false)
  }, [])

  const refresh = loadMe

  return (
    <AuthContext.Provider value={{ user, loading, login, verifyOTP: verifyLoginOTP, verifyLoginOTP, register, logout, refresh, setSession }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    return {
      user: null,
      loading: false,
      login: async () => {},
      verifyOTP: async () => {},
      verifyLoginOTP: async () => {},
      register: async () => {},
      logout: async () => {},
      refresh: async () => {},
      setSession: () => {},
    }
  }
  return ctx
}

export { ApiError }

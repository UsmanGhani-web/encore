import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { setToken, BASE_URL } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { roleMeta } from '@/config/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ShieldAlert } from 'lucide-react'

function decodeJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1]
    if (!base64Url) return null
    let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    while (base64.length % 4) {
      base64 += '='
    }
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

function GoogleGIcon({ className = 'h-7 w-7' }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  )
}

function parseInitialOAuth() {
  if (typeof window === 'undefined') {
    return { user: null, token: null, destPath: '/', error: null, suspendedEmail: '' }
  }

  const params = new URLSearchParams(window.location.search)
  const oauthError = params.get('oauthError') || params.get('error')
  if (oauthError) {
    const email = params.get('email') || ''
    return {
      user: null,
      token: null,
      destPath: '/',
      error: oauthError === 'suspended' ? 'suspended' : oauthError === 'cancelled' ? 'Sign in cancelled' : 'Authentication was not completed',
      suspendedEmail: email,
    }
  }

  const tokenFromUrl = params.get('token')
  const rawReturnTo = params.get('returnTo')
  const returnTo = safeReturnPath(rawReturnTo)

  if (!tokenFromUrl) {
    return { user: null, token: null, destPath: '/', error: 'No authentication token received from Google.', suspendedEmail: '' }
  }

  const payload = decodeJwtPayload(tokenFromUrl)
  if (!payload) {
    return { user: null, token: null, destPath: '/', error: 'Invalid security token format.', suspendedEmail: '' }
  }

  if (payload.accountStatus === 'suspended') {
    return { user: null, token: null, destPath: '/', error: 'suspended', suspendedEmail: payload.email || '' }
  }

  const currentUser = {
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

  const role = currentUser.role || 'attendee'
  const baseRoute = roleMeta[role]?.base || '/'
  const finalDest = returnTo && returnTo !== '/' ? returnTo : baseRoute

  return {
    user: currentUser,
    token: tokenFromUrl,
    destPath: finalDest,
    error: null,
    suspendedEmail: '',
  }
}

export default function GoogleCallback() {
  const navigate = useNavigate()
  const { setSession } = useAuth()
  const [initialData] = useState(parseInitialOAuth)
  const { user, token, destPath, error, suspendedEmail } = initialData
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    // Strip ?token=... from address bar and browser history once parsed into state.
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [])

  function handleContinue() {
    if (!user || !token || confirming) return
    setConfirming(true)
    setToken(token)
    setSession(user)
    setTimeout(() => {
      navigate(destPath, { replace: true })
    }, 350)
  }

  function handleSwitchAccount() {
    setToken(null)
    const googleAuthUrl = `${BASE_URL}/auth/google?prompt=select_account`
    window.location.href = googleAuthUrl
  }

  function handleCancel() {
    setToken(null)
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-between bg-[#131314] p-4 text-[#e3e3e3] font-sans antialiased selection:bg-[#a8c7fa]/30">
      <div className="flex-1 flex items-center justify-center w-full max-w-4xl py-8">
        <AnimatePresence mode="wait">
          {error === 'suspended' ? (
            <motion.div
              key="suspended"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="w-full max-w-[800px] rounded-[28px] border border-[#444746]/50 bg-[#1e1e1e] p-8 md:p-12 shadow-2xl"
            >
              <GoogleGIcon className="h-7 w-7 mb-6" />

              <div className="space-y-4">
                <div className="flex items-center gap-3 text-rose-400">
                  <ShieldAlert className="h-6 w-6 shrink-0" />
                  <h1 className="text-2xl font-normal text-white">Account suspended</h1>
                </div>
                <p className="text-sm text-[#c4c7c5] leading-relaxed">
                  The Google account <strong className="text-white">{suspendedEmail}</strong> has been suspended from Encore under platform guidelines.
                </p>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => navigate(`/appeal?email=${encodeURIComponent(suspendedEmail)}`)}
                  className="rounded-full bg-[#a8c7fa] px-6 py-2.5 text-xs font-semibold text-[#062e6f] hover:bg-[#c2e7ff] transition"
                >
                  Submit appeal
                </button>
                <button
                  type="button"
                  onClick={handleSwitchAccount}
                  className="rounded-full border border-[#8e918f] px-6 py-2.5 text-xs font-medium text-[#e3e3e3] hover:bg-[#282a2c] transition"
                >
                  Use another account
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-full px-6 py-2.5 text-xs font-medium text-[#c4c7c5] hover:text-white transition sm:ml-auto"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="w-full max-w-[800px] rounded-[28px] border border-[#444746]/50 bg-[#1e1e1e] p-8 md:p-12 shadow-2xl"
            >
              <GoogleGIcon className="h-7 w-7 mb-6" />
              <h1 className="text-2xl font-normal text-white">Couldn't sign you in</h1>
              <p className="mt-2 text-sm text-[#c4c7c5]">{error}</p>
              <div className="mt-8 flex gap-3">
                <button
                  type="button"
                  onClick={handleSwitchAccount}
                  className="rounded-full bg-[#a8c7fa] px-6 py-2.5 text-xs font-semibold text-[#062e6f] hover:bg-[#c2e7ff] transition"
                >
                  Try again
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-full px-6 py-2.5 text-xs font-medium text-[#c4c7c5] hover:text-white transition"
                >
                  Back to login
                </button>
              </div>
            </motion.div>
          ) : user && confirming ? (
            /* Complete login preloader: ONLY shown after user clicks Sign in */
            <motion.div
              key="signing-in"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-[840px] rounded-[28px] border border-[#444746]/40 bg-[#1e1e1e] p-12 md:p-16 shadow-2xl flex flex-col items-center justify-center text-center space-y-5"
            >
              <GoogleGIcon className="h-8 w-8 mb-2" />
              <div className="h-10 w-10 animate-spin rounded-full border-3 border-[#a8c7fa] border-t-transparent" />
              <h2 className="text-lg font-medium text-white">Signing in to Encore...</h2>
              <p className="text-xs text-[#c4c7c5]">Establishing secure workspace session</p>
            </motion.div>
          ) : user ? (
            /* Official Google Dark Consent Screen */
            <motion.div
              key="google-consent"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="w-full max-w-[840px] rounded-[28px] border border-[#444746]/40 bg-[#1e1e1e] p-8 md:p-12 shadow-2xl"
            >
              {/* Google G Icon */}
              <div className="mb-6">
                <GoogleGIcon className="h-8 w-8" />
              </div>

              {/* 2-Column Layout */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
                {/* Left Column: Heading + Account Identification */}
                <div className="md:col-span-6 flex flex-col justify-between">
                  <div>
                    <h1 className="text-2xl sm:text-3xl md:text-[34px] font-normal text-white tracking-tight leading-snug">
                      Make sure that you downloaded this app from Google
                    </h1>

                    <div className="mt-8 flex items-center gap-3">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="h-7 w-7 rounded-full object-cover border border-[#444746]"
                        />
                      ) : (
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#3c4043] text-white text-xs font-semibold">
                          {user.name?.[0]?.toUpperCase() || 'U'}
                        </div>
                      )}
                      <span className="text-xs md:text-sm font-medium text-[#e8eaed] truncate max-w-[260px]">
                        {user.email}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Explanatory text + Buttons */}
                <div className="md:col-span-6 flex flex-col justify-between">
                  <div className="space-y-4 text-xs md:text-[13px] text-[#c4c7c5] leading-relaxed">
                    <p>
                      Don't sign in to <span className="text-white font-medium">Encore</span> unless you're sure you want to access this workspace.
                    </p>
                    <p>
                      If you continue, Google will share your name, email address, and profile with <span className="text-white font-medium">Encore</span> to complete your sign in.
                    </p>
                    <p>
                      If you're not sure whether you want to sign in to Encore, you should cancel and return to login.
                    </p>
                  </div>

                  {/* Bottom Action Buttons */}
                  <div className="mt-10 flex items-center justify-end gap-3 pt-4">
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="rounded-full border border-[#8e918f] px-6 py-2 text-xs md:text-sm font-medium text-[#e3e3e3] hover:bg-[#282a2c] transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleContinue}
                      className="rounded-full border border-[#8e918f]/50 bg-[#1e293b]/70 hover:bg-[#1e293b] text-[#a8c7fa] px-7 py-2 text-xs md:text-sm font-semibold transition-colors"
                    >
                      Sign in
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Official Google Dark Footer */}
      <footer className="w-full max-w-[840px] pb-4 px-2 flex flex-col sm:flex-row items-center justify-between text-xs text-[#c4c7c5] gap-4">
        <div className="flex items-center gap-1.5 cursor-pointer hover:text-white transition-colors">
          <span>English (United States)</span>
          <ChevronDown className="h-3.5 w-3.5 text-[#8e918f]" />
        </div>

        <div className="flex items-center gap-7 text-xs text-[#c4c7c5]">
          <a href="/help" className="hover:text-white transition-colors">Help</a>
          <a href="/privacy" className="hover:text-white transition-colors">Privacy</a>
          <a href="/terms" className="hover:text-white transition-colors">Terms</a>
        </div>
      </footer>
    </div>
  )
}

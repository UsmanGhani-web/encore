import { useState, useCallback, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, ShieldAlert } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth, ApiError } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { roleMeta } from '@/config/navigation'
import AuthLayout from '@/layouts/AuthLayout'
import Field, { Input } from '@/components/common/Field'
import Button from '@/components/common/Button'
import GoogleContinueButton from '@/components/auth/GoogleContinueButton'
import OTPScreen from '@/components/auth/OTPScreen'

// ─── Lock countdown display ───────────────────────────────────────────────────
function LockCountdown({ message }) {
  const match = message?.match(/locked until (.+)/i)
  const until = match ? new Date(match[1]) : null
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (!until || isNaN(until.getTime())) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [until])

  if (!until || isNaN(until.getTime())) return null

  const remaining = Math.max(0, until.getTime() - now)
  const mins = Math.floor(remaining / 60000)
  const secs = Math.floor((remaining % 60000) / 1000)
  return (
    <p className="text-xs text-white/50 mt-1">
      Unlocks in <span className="text-[#DF9638] font-mono font-bold">{mins}:{String(secs).padStart(2, '0')}</span>
    </p>
  )
}

export default function Login() {
  const { login, verifyOTP } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // ── Phase 1: credentials ──────────────────────────────────────────────────
  const [email, setEmail] = useState(location.state?.email ?? '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [shake, setShake] = useState(false)
  const [successAnim, setSuccessAnim] = useState(false) // green glow + fade-out

  // ── Phase 2: OTP ──────────────────────────────────────────────────────────
  const [otpPhase, setOtpPhase] = useState(false)
  const [otpUserId, setOtpUserId] = useState('')
  const [otpEmail, setOtpEmail] = useState('')
  const [otpError, setOtpError] = useState('')

  const [isAppealOpen, setIsAppealOpen] = useState(false)
  const [appealEmail, setAppealEmail] = useState('')
  const [appealReason, setAppealReason] = useState('')
  const [appealSubmitting, setAppealSubmitting] = useState(false)
  const [appealSuccess, setAppealSuccess] = useState('')
  const [appealError, setAppealError] = useState('')

  async function handleAppealSubmit(e) {
    e.preventDefault()
    setAppealSubmitting(true)
    setAppealError('')
    try {
      const res = await api.post('/inquiries', {
        email: appealEmail || email,
        appealReason,
      })
      setAppealSuccess(res.message || 'Inquiry submitted successfully.')
    } catch (err) {
      setAppealError(err instanceof ApiError ? err.message : 'Failed to submit review inquiry')
    } finally {
      setAppealSubmitting(false)
    }
  }

  const searchParams = new URLSearchParams(location.search)
  const oauthError = searchParams.get('oauthError') || searchParams.get('error')
  const urlEmail = searchParams.get('email')

  useEffect(() => {
    if (urlEmail) {
      setEmail(urlEmail)
      setAppealEmail(urlEmail)
    }
  }, [urlEmail])

  const triggerShake = useCallback(() => {
    setShake(true)
    setTimeout(() => setShake(false), 600)
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const response = await login(email, password)
      if (response?.requiresOTP) {
        setOtpUserId(response.userId)
        setOtpEmail(response.email)
        setOtpPhase(true)
        return
      }
      // Legacy / direct token path
      const user = response
      setSuccessAnim(true)
      setTimeout(() => {
        // Auto-restore pending cart intent (from unauthenticated Buy Pass click)
        if (user.role === 'attendee') {
          try {
            const pending = JSON.parse(localStorage.getItem('encore:pending_cart') || 'null')
            if (pending?.eventId && pending?.tierId) {
              const cartStr = localStorage.getItem('encore-ticket-cart-v1') || '[]'
              const cart = JSON.parse(cartStr)
              const exists = cart.some(i => i.eventId === pending.eventId)
              if (!exists) {
                cart.push({
                  eventId: pending.eventId,
                  eventTitle: '',
                  eventDate: '',
                  venue: '',
                  currency: 'USD',
                  eventTicketPrice: 0,
                  tierId: pending.tierId,
                  tierName: pending.tierName || 'General Pass',
                  unitPrice: Number(pending.tierPrice) || 0,
                  quantity: 1,
                })
                localStorage.setItem('encore-ticket-cart-v1', JSON.stringify(cart))
              }
              localStorage.removeItem('encore:pending_cart')
              navigate('/cart', { replace: true })
              return
            }
          } catch { /* ignore */ }
        }
        const redirectTo = location.state?.from ?? roleMeta[user.role]?.base ?? '/'
        navigate(redirectTo, { replace: true })
      }, 650)
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to sign in right now'
      setError(msg)
      triggerShake()
    } finally {
      setLoading(false)
    }
  }

  async function handleOTPVerify(otp) {
    setOtpError('')
    try {
      const user = await verifyOTP(otpUserId, otp)
      // Fast, snappy redirect after successful verification
      setTimeout(() => {
        // Auto-restore pending cart intent
        if (user.role === 'attendee') {
          try {
            const pending = JSON.parse(localStorage.getItem('encore:pending_cart') || 'null')
            if (pending?.eventId && pending?.tierId) {
              const cartStr = localStorage.getItem('encore-ticket-cart-v1') || '[]'
              const cart = JSON.parse(cartStr)
              if (!cart.some(i => i.eventId === pending.eventId)) {
                cart.push({ eventId: pending.eventId, eventTitle: '', eventDate: '', venue: '', currency: 'USD', eventTicketPrice: 0, tierId: pending.tierId, tierName: pending.tierName || 'General Pass', unitPrice: Number(pending.tierPrice) || 0, quantity: 1 })
                localStorage.setItem('encore-ticket-cart-v1', JSON.stringify(cart))
              }
              localStorage.removeItem('encore:pending_cart')
              navigate('/cart', { replace: true })
              return
            }
          } catch { /* ignore */ }
        }
        const redirectTo = location.state?.from ?? roleMeta[user.role]?.base ?? '/'
        navigate(redirectTo, { replace: true })
      }, 350)
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : (err?.message || 'Invalid or expired verification code')
      setOtpError(msg)
      throw err
    }
  }

  const isLocked = error && (error.toLowerCase().includes('locked') || error.toLowerCase().includes('locked until'))

  return (
    <AuthLayout
      title={otpPhase ? 'Verify your identity' : 'Welcome back'}
      subtitle={
        otpPhase
          ? 'Enter the 6-digit code we sent to your email.'
          : 'Sign in to your Encore workspace.'
      }
      footer={
        otpPhase ? null : (
          <>
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              state={location.state}
              className="font-semibold text-[#E5DAC8] hover:underline underline-offset-2"
            >
              Create one
            </Link>
          </>
        )
      }
    >
      <AnimatePresence mode="wait">
        {otpPhase ? (
          // ── Phase 2: OTP screen ───────────────────────────────────────────
          <motion.div
            key="otp"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="backdrop-blur-xl bg-white/[0.03] border border-white/[0.12] rounded-3xl p-6"
          >
            <OTPScreen
              userId={otpUserId}
              email={otpEmail}
              onVerify={handleOTPVerify}
              onBack={() => {
                setOtpPhase(false)
                setOtpError('')
              }}
              error={otpError}
              onClearError={() => setOtpError('')}
            />
          </motion.div>
        ) : (
          // ── Phase 1: Credential form ──────────────────────────────────────
          <motion.div
            key="login"
            initial={{ opacity: 0, x: -24 }}
            animate={
              successAnim
                ? { opacity: 0, scale: 0.96 }
                : { opacity: 1, x: 0 }
            }
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            style={
              successAnim
                ? { boxShadow: '0 0 40px 8px rgba(52,211,153,0.25)' }
                : {}
            }
          >
            {/* Reset success banner */}
            {location.state?.resetSuccess && (
              <p className="mb-5 rounded-xl bg-[var(--color-status-approved-bg)] px-4 py-3 text-sm font-medium text-[var(--color-status-approved)]">
                Password updated — sign in with your new password.
              </p>
            )}

            {/* OAuth error */}
            {oauthError && (
              <div
                role="alert"
                className="mb-5 rounded-xl bg-[var(--color-status-rejected-bg)] p-4 text-sm font-medium text-[var(--color-status-rejected)]"
              >
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0 text-red-400" />
                  <div className="flex-1">
                    <p className="font-semibold text-white">
                      {oauthError === 'cancelled'
                        ? 'Google sign-in was cancelled.'
                        : oauthError === 'state'
                          ? 'Your Google sign-in session expired. Please click Continue with Google again.'
                          : oauthError === 'unverified'
                            ? 'Your Google email address is not verified by Google.'
                            : oauthError === 'suspended'
                              ? 'This account has been suspended by administration.'
                              : oauthError === 'token_exchange_failed'
                                ? 'Google session expired or account switch in progress. Please click Continue with Google to choose your account.'
                                : oauthError === 'session'
                                  ? 'Google sign-in finished, but your session could not be started. Please try again.'
                                  : oauthError}
                    </p>
                    {oauthError === 'suspended' && (
                      <div className="mt-2.5 pt-2 border-t border-red-500/20">
                        <p className="text-xs text-white/70 mb-2">
                          If you believe this suspension was made in error, you may submit a formal appeal inquiry to our compliance team.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setAppealEmail(urlEmail || email)
                            setIsAppealOpen(true)
                            setAppealSuccess('')
                            setAppealError('')
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#DF9638] px-3 py-1.5 text-xs font-bold text-[#070D14] hover:bg-[#E5DAC8] transition-colors"
                        >
                          Submit Account Review Appeal →
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            <motion.form
              onSubmit={handleSubmit}
              animate={shake ? { x: [-12, 12, -10, 10, -6, 6, -3, 3, 0] } : {}}
              transition={{ duration: 0.5 }}
              className="space-y-4"
            >
              <Field
                label="Email"
                htmlFor="email"
                icon={<Mail className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />}
              >
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setError('')
                  }}
                />
              </Field>

              <Field
                label="Password"
                htmlFor="password"
                icon={<Lock className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />}
                labelAction={
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-[var(--color-ink-charcoal)] underline underline-offset-2 hover:text-[var(--color-ink-900)]"
                  >
                    Forgot password?
                  </Link>
                }
              >
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      setError('')
                    }}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[var(--color-ink-muted)] hover:text-[var(--color-ink-charcoal)] focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </Field>

              {/* Error display */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    role="alert"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="rounded-lg bg-[var(--color-status-rejected-bg)] px-3.5 py-2.5"
                  >
                    <div className="flex items-start gap-2">
                      {isLocked && (
                        <ShieldAlert className="h-4 w-4 mt-0.5 text-[var(--color-status-rejected)] shrink-0" />
                      )}
                      <div className="flex-1">
                        <p className="text-sm font-medium text-[var(--color-status-rejected)]">{error}</p>
                        {isLocked && <LockCountdown message={error} />}

                        {(error.toLowerCase().includes('suspended') || error.toLowerCase().includes('not active') || oauthError === 'suspended') && (
                          <div className="mt-2 pt-2 border-t border-red-500/20">
                            <button
                              type="button"
                              onClick={() => {
                                setAppealEmail(email)
                                setIsAppealOpen(true)
                                setAppealSuccess('')
                                setAppealError('')
                              }}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DF9638] hover:underline"
                            >
                              <span>Account suspended? Submit an appeal review →</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <Button type="submit" className="w-full" loading={loading}>
                Sign in
              </Button>
              <div className="mt-3">
                <GoogleContinueButton className="w-full" />
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Appeal Review Modal */}
      {isAppealOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0E1A26] p-6 shadow-2xl">
            <h3 className="font-serif text-lg font-bold text-[#E5DAC8]">Submit Account Review Appeal</h3>
            <p className="mt-1 text-xs text-white/60">
              If your account was suspended, you may submit a formal inquiry to our compliance team for review.
            </p>

            {appealSuccess ? (
              <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300">
                <p className="font-semibold">{appealSuccess}</p>
                <div className="mt-4 flex justify-end">
                  <Button size="sm" variant="primary" onClick={() => setIsAppealOpen(false)}>
                    Close
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAppealSubmit} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-white/80">Account Email</label>
                  <input
                    type="email"
                    required
                    value={appealEmail}
                    onChange={(e) => setAppealEmail(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-black/40 px-3 text-xs text-white placeholder:text-white/30 focus:border-[#DF9638] focus:outline-none"
                    placeholder="your.email@example.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/80">Appeal Explanation & Reason</label>
                  <textarea
                    rows={4}
                    required
                    minLength={10}
                    value={appealReason}
                    onChange={(e) => setAppealReason(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-3 text-xs text-white placeholder:text-white/30 focus:border-[#DF9638] focus:outline-none"
                    placeholder="Explain why your account should be reviewed and reinstated..."
                  />
                </div>

                {appealError && <p className="text-xs text-rose-400 font-medium">{appealError}</p>}

                <div className="mt-5 flex items-center justify-end gap-2.5">
                  <Button size="sm" variant="ghost" type="button" onClick={() => setIsAppealOpen(false)}>
                    Cancel
                  </Button>
                  <Button size="sm" variant="primary" type="submit" loading={appealSubmitting}>
                    Submit Inquiry
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </AuthLayout>
  )
}

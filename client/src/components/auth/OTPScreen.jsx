import { useRef, useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, RefreshCw, CheckCircle } from 'lucide-react'
import { api } from '@/lib/api'

/**
 * Premium glassmorphism OTP verification screen.
 *
 * Props:
 *   userId   - string
 *   email    - string — shown in subtitle
 *   onVerify - async (otp: string) => void — called when 6 digits filled
 *   onBack   - () => void — back-to-login link handler
 *   error    - string | null — shown as error message
 *   onClearError - () => void
 */
export default function OTPScreen({ userId, email, onVerify, onBack, error, onClearError }) {
  const LENGTH = 6
  const [digits, setDigits] = useState(Array(LENGTH).fill(''))
  const [shake, setShake] = useState(false)
  const [success, setSuccess] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(60)
  const [resending, setResending] = useState(false)
  const [resendMsg, setResendMsg] = useState('')
  const [expiresIn, setExpiresIn] = useState(300) // 5 minutes validity
  const inputRefs = useRef([])
  const verifyingRef = useRef(false)

  // Auto-focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  // Cooldown timer for resend
  useEffect(() => {
    if (resendCooldown <= 0) return
    const id = setTimeout(() => setResendCooldown((c) => c - 1), 1000)
    return () => clearTimeout(id)
  }, [resendCooldown])

  // Expiry countdown timer (5 minutes)
  useEffect(() => {
    if (expiresIn <= 0) return
    const id = setTimeout(() => setExpiresIn((t) => Math.max(0, t - 1)), 1000)
    return () => clearTimeout(id)
  }, [expiresIn])

  // Trigger fast shake animation when error prop changes
  useEffect(() => {
    if (error) {
      setShake(true)
      setIsVerifying(false)
      setTimeout(() => {
        setShake(false)
        setDigits(Array(LENGTH).fill(''))
        inputRefs.current[0]?.focus()
      }, 350)
    }
  }, [error])

  const submit = useCallback(
    async (otpString) => {
      if (verifyingRef.current) return
      verifyingRef.current = true
      setIsVerifying(true)
      try {
        await onVerify(otpString)
        setSuccess(true)
      } catch (err) {
        setSuccess(false)
        setShake(true)
        setTimeout(() => {
          setShake(false)
          setDigits(Array(LENGTH).fill(''))
          inputRefs.current[0]?.focus()
        }, 350)
      } finally {
        setIsVerifying(false)
        verifyingRef.current = false
      }
    },
    [onVerify],
  )

  function handleChange(idx, value) {
    if (onClearError) onClearError()
    // Filter to single digit
    const digit = value.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[idx] = digit
    setDigits(next)
    if (digit && idx < LENGTH - 1) {
      inputRefs.current[idx + 1]?.focus()
    }
    if (next.every(Boolean)) {
      submit(next.join(''))
    }
  }

  function handleKeyDown(idx, e) {
    if (e.key === 'Backspace') {
      if (digits[idx]) {
        const next = [...digits]
        next[idx] = ''
        setDigits(next)
      } else if (idx > 0) {
        inputRefs.current[idx - 1]?.focus()
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      inputRefs.current[idx - 1]?.focus()
    } else if (e.key === 'ArrowRight' && idx < LENGTH - 1) {
      inputRefs.current[idx + 1]?.focus()
    }
  }

  function handlePaste(e) {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH)
    if (pasted.length === 0) return
    const next = [...digits]
    for (let i = 0; i < LENGTH; i++) {
      next[i] = pasted[i] ?? ''
    }
    setDigits(next)
    // Focus last filled or end
    const focusIdx = Math.min(pasted.length, LENGTH - 1)
    inputRefs.current[focusIdx]?.focus()
    if (pasted.length === LENGTH) {
      submit(pasted)
    }
  }

  async function handleResend() {
    if (resendCooldown > 0 || resending) return
    setResending(true)
    setResendMsg('')
    try {
      await api.post('/auth/resend-otp', { userId })
      setResendMsg('A new verification code was sent. Previous code revoked.')
      setResendCooldown(60)
      setExpiresIn(300) // Reset 5-minute validity window on new code
    } catch (err) {
      setResendMsg(err?.message ?? 'Failed to resend code.')
    } finally {
      setResending(false)
    }
  }

  // ── Orbital success animation configuration ──────────────────────────────
  const orbitRadius = 48
  const orbitAngles = Array.from({ length: LENGTH }, (_, i) => (i * 360) / LENGTH)

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        {success ? (
          // ── Orbital success burst ─────────────────────────────────────────
          <motion.div
            key="success"
            className="relative flex h-32 items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* SVG connecting lines */}
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 200 128"
              fill="none"
            >
              {orbitAngles.map((angle, i) => {
                const rad = (angle * Math.PI) / 180
                const x = 100 + orbitRadius * Math.cos(rad)
                const y = 64 + orbitRadius * Math.sin(rad)
                const nextRad = (((i + 1) % LENGTH) * 60 * Math.PI) / 180
                const nx = 100 + orbitRadius * Math.cos(nextRad)
                const ny = 64 + orbitRadius * Math.sin(nextRad)
                return (
                  <motion.line
                    key={i}
                    x1={100}
                    y1={64}
                    x2={x}
                    y2={y}
                    stroke="#DF9638"
                    strokeWidth="1"
                    strokeOpacity={0.5}
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: [0, 0.6, 0] }}
                    transition={{ duration: 0.6, delay: i * 0.05 }}
                  />
                )
              })}
            </svg>

            {/* Orbiting digits */}
            {orbitAngles.map((angle, i) => {
              const rad = (angle * Math.PI) / 180
              const x = orbitRadius * Math.cos(rad)
              const y = orbitRadius * Math.sin(rad)
              return (
                <motion.span
                  key={i}
                  className="absolute text-xl font-black text-[#DF9638]"
                  style={{ left: '50%', top: '50%' }}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{
                    x: [0, x * 1.3, 0],
                    y: [0, y * 1.3, 0],
                    opacity: [1, 1, 0],
                    scale: [1, 1.4, 0],
                  }}
                  transition={{ duration: 0.7, delay: i * 0.04, ease: 'easeInOut' }}
                >
                  {digits[i]}
                </motion.span>
              )
            })}

            {/* Checkmark implosion */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5, type: 'spring', stiffness: 300, damping: 20 }}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20"
            >
              <CheckCircle className="h-8 w-8 text-emerald-400" />
            </motion.div>
          </motion.div>
        ) : (
          // ── OTP Input row ─────────────────────────────────────────────────
          <motion.div
            key="inputs"
            animate={shake ? { x: [-10, 10, -8, 8, -5, 5, -2, 2, 0] } : {}}
            transition={{ duration: 0.5 }}
            className="flex gap-2 justify-center"
            onPaste={handlePaste}
          >
            {digits.map((d, idx) => (
              <input
                key={idx}
                ref={(el) => (inputRefs.current[idx] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={d}
                disabled={isVerifying}
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className={`h-14 w-11 rounded-2xl border text-center text-2xl font-black outline-none transition-all ${
                  error || shake
                    ? 'border-red-500/80 bg-red-500/10 text-red-200 ring-2 ring-red-500/30'
                    : isVerifying
                    ? 'border-[#DF9638] bg-[#DF9638]/10 text-white animate-pulse'
                    : 'border-white/20 bg-white/[0.06] text-white focus:border-[#DF9638] focus:ring-2 focus:ring-[#DF9638]/30'
                }`}
                aria-label={`OTP digit ${idx + 1}`}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 text-center text-sm font-medium text-red-400"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Info row */}
      <p className="mt-4 text-center text-xs text-white/40">
        Code sent to <span className="text-white/60 font-medium">{email}</span>. Valid for 5 minutes.
      </p>

      {/* Resend */}
      <div className="mt-5 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={handleResend}
          disabled={resendCooldown > 0 || resending}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DF9638] hover:text-[#E5DAC8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <RefreshCw className={`h-3 w-3 ${resending ? 'animate-spin' : ''}`} />
          {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : resending ? 'Sending...' : 'Resend code'}
        </button>
        {resendMsg && (
          <p className="text-xs text-white/50">{resendMsg}</p>
        )}
      </div>

      {/* Back link */}
      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs text-white/40 hover:text-white/70 transition-colors"
        >
          <ArrowLeft className="h-3 w-3" />
          Back to sign in
        </button>
      </div>
    </div>
  )
}

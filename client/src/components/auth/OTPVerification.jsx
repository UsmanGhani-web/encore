import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, ShieldCheck, RefreshCw, ArrowLeft, Mail, AlertTriangle } from 'lucide-react'
import Button from '@/components/common/Button'
import { api } from '@/lib/api'

export default function OTPVerification({ email, userId, onVerified, onCancel }) {
  const [digits, setDigits] = useState(['', '', '', '', '', ''])
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)
  const [success, setSuccess] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [resending, setResending] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(60)
  const [resendMessage, setResendMessage] = useState('')
  const inputRefs = useRef([])

  // Focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  // Cooldown countdown for resend button
  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = setInterval(() => setResendCooldown((c) => c - 1), 1000)
    return () => clearInterval(timer)
  }, [resendCooldown])

  const handleInputChange = (e, index) => {
    const val = e.target.value.replace(/\D/g, '')
    if (!val) {
      setDigits((prev) => {
        const next = [...prev]
        next[index] = ''
        return next
      })
      return
    }

    const lastChar = val.slice(-1)
    const nextDigits = [...digits]
    nextDigits[index] = lastChar
    setDigits(nextDigits)
    setError('')

    // Auto-focus next input
    if (index < 5 && lastChar) {
      inputRefs.current[index + 1]?.focus()
    }

    // Auto-verify when all 6 filled
    if (nextDigits.every((d) => d !== '')) {
      executeVerify(nextDigits.join(''))
    }
  }

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus()
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus()
    } else if (e.key === 'Enter') {
      const code = digits.join('')
      if (code.length === 6) executeVerify(code)
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!text) return

    const chars = text.split('')
    const nextDigits = ['', '', '', '', '', '']
    chars.forEach((c, i) => {
      if (i < 6) nextDigits[i] = c
    })
    setDigits(nextDigits)
    setError('')

    if (chars.length === 6) {
      inputRefs.current[5]?.focus()
      executeVerify(text)
    } else {
      inputRefs.current[chars.length]?.focus()
    }
  }

  async function executeVerify(code) {
    if (verifying || success) return
    setVerifying(true)
    setError('')
    try {
      const user = await onVerified(code)
      setSuccess(true)
      // Wait for the circular orbit animation to complete
      setTimeout(() => {
        // Parent navigates
      }, 1600)
    } catch (err) {
      setShake(true)
      setError(err?.message || 'Invalid or expired verification code')
      setDigits(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
      setTimeout(() => setShake(false), 550)
    } finally {
      setVerifying(false)
    }
  }

  async function handleResend() {
    if (resending || resendCooldown > 0) return
    setResending(true)
    setError('')
    setResendMessage('')
    try {
      await api.post('/auth/resend-otp', { userId })
      setResendMessage('A new 6-digit code has been dispatched to your email.')
      setResendCooldown(60)
      setDigits(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
      setTimeout(() => setResendMessage(''), 5000)
    } catch (err) {
      setError(err?.message || 'Could not resend code. Please try again.')
    } finally {
      setResending(false)
    }
  }

  // Calculate polygon points for connecting line when success triggers
  // 6 points arranged in a circle of radius R=75 at center (140, 100)
  const RADIUS = 75
  const CENTER_X = 140
  const CENTER_Y = 100
  const orbitPoints = [0, 1, 2, 3, 4, 5].map((i) => {
    const angle = (i * 60 - 90) * (Math.PI / 180)
    return {
      x: CENTER_X + RADIUS * Math.cos(angle),
      y: CENTER_Y + RADIUS * Math.sin(angle),
    }
  })
  const polygonPointsStr = orbitPoints.map((p) => `${p.x},${p.y}`).join(' ')

  return (
    <div className="relative w-full overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0E1A26]/80 p-6 sm:p-8 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_30px_rgba(223,150,56,0.15)]">
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-[#DF9638]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-[#0E4B5E]/30 blur-3xl" />

      {/* Header */}
      <div className="text-center relative z-10 mb-6">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DF9638]/40 bg-[#DF9638]/10 text-[#DF9638] shadow-inner mb-3">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h2 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
          Enter Verification Code
        </h2>
        <p className="mt-1.5 text-xs text-white/60 leading-relaxed max-w-xs mx-auto">
          We sent a 6-digit security code to{' '}
          <span className="font-mono font-semibold text-[#E5DAC8]">{email}</span>. Valid for 10 minutes.
        </p>
      </div>

      {/* Input Stage Container */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-[170px] my-2">
        {/* SVG Connecting Polygon Line: only appears when code is correct and orbiting */}
        <AnimatePresence>
          {success && (
            <motion.svg
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 280 200"
            >
              <polygon
                points={polygonPointsStr}
                fill="rgba(223, 150, 56, 0.08)"
                stroke="#DF9638"
                strokeWidth="2"
                strokeDasharray="6 4"
                className="animate-spin"
                style={{ transformOrigin: `${CENTER_X}px ${CENTER_Y}px`, animationDuration: '12s' }}
              />
              {/* Inner accent circle */}
              <circle
                cx={CENTER_X}
                cy={CENTER_Y}
                r="30"
                fill="rgba(16, 185, 129, 0.15)"
                stroke="#10B981"
                strokeWidth="1.5"
              />
            </motion.svg>
          )}
        </AnimatePresence>

        {/* The 6 Digit Boxes */}
        <motion.div
          animate={shake ? { x: [-14, 14, -10, 10, -6, 6, -2, 2, 0] } : {}}
          transition={{ duration: 0.5 }}
          className="relative flex items-center justify-center gap-2 sm:gap-2.5 w-full"
        >
          {digits.map((digit, index) => {
            // Target coordinates if in circular orbit
            const angle = (index * 60 - 90) * (Math.PI / 180)
            const targetX = Math.round(RADIUS * Math.cos(angle))
            const targetY = Math.round(RADIUS * Math.sin(angle))

            return (
              <motion.div
                key={index}
                animate={
                  success
                    ? {
                        x: targetX,
                        y: targetY,
                        scale: [1, 1.15, 1],
                        borderColor: '#DF9638',
                        backgroundColor: 'rgba(223, 150, 56, 0.25)',
                      }
                    : { x: 0, y: 0 }
                }
                transition={{
                  duration: 0.85,
                  ease: [0.23, 1, 0.32, 1],
                  delay: success ? index * 0.04 : 0,
                }}
                className="relative"
              >
                <input
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  disabled={verifying || success}
                  onChange={(e) => handleInputChange(e, index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  onPaste={handlePaste}
                  className={`h-13 w-10 sm:h-14 sm:w-12 rounded-xl border text-center font-mono text-xl sm:text-2xl font-black transition-all outline-none ${
                    success
                      ? 'border-[#DF9638] bg-[#DF9638]/20 text-[#E5DAC8] shadow-[0_0_20px_rgba(223,150,56,0.6)]'
                      : error
                      ? 'border-rose-500/80 bg-rose-500/10 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.3)]'
                      : digit
                      ? 'border-[#E5DAC8] bg-white/[0.08] text-white shadow-[0_0_12px_rgba(229,218,200,0.2)]'
                      : 'border-white/15 bg-white/[0.03] text-white/80 hover:border-white/30 focus:border-[#DF9638] focus:bg-white/[0.06] focus:ring-2 focus:ring-[#DF9638]/30'
                  }`}
                />
              </motion.div>
            )
          })}
        </motion.div>

        {/* Center Success Checkmark Icon appearing inside the orbit */}
        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.4, type: 'spring', stiffness: 350, damping: 20 }}
              className="absolute z-20 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-black shadow-[0_0_30px_rgba(16,185,129,0.7)]"
            >
              <Check className="h-8 w-8 stroke-[3]" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-400 text-center"
        >
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </motion.div>
      )}

      {/* Resend success notice */}
      {resendMessage && (
        <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400 text-center">
          {resendMessage}
        </div>
      )}

      {/* Success banner */}
      {success && (
        <div className="mt-4 text-center">
          <p className="text-xs font-bold text-emerald-400 tracking-wide uppercase">
            Authentication Verified · Launching Workspace...
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="mt-6 flex flex-col items-center gap-3 relative z-10">
        <Button
          type="button"
          variant="primary"
          className="w-full justify-center shadow-lg h-11 text-sm font-bold"
          loading={verifying}
          disabled={success || digits.some((d) => !d)}
          onClick={() => executeVerify(digits.join(''))}
        >
          Verify &amp; Continue
        </Button>

        <div className="flex items-center justify-between w-full pt-2 text-xs text-white/50 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-1 text-white/60 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3 w-3" /> Back to sign-in
          </button>

          <button
            type="button"
            disabled={resendCooldown > 0 || resending || success}
            onClick={handleResend}
            className={`font-semibold transition-colors ${
              resendCooldown > 0
                ? 'text-white/30 cursor-not-allowed'
                : 'text-[#DF9638] hover:text-[#E5DAC8] underline underline-offset-2'
            }`}
          >
            {resending
              ? 'Sending...'
              : resendCooldown > 0
              ? `Resend code in ${resendCooldown}s`
              : 'Resend code'}
          </button>
        </div>
      </div>
    </div>
  )
}

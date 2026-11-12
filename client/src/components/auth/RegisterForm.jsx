import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, AlertCircle } from 'lucide-react'

export function RegisterForm({ onRegister, isLoading }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)
  const [success, setSuccess] = useState(false)
  const formRef = useRef(null)

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    if (!formRef.current.checkValidity()) {
      setShake(true)
      setTimeout(() => setShake(false), 500)
      return
    }
    if (password !== confirmPassword) {
      setShake(true)
      setError('Passwords do not match')
      setTimeout(() => setShake(false), 500)
      return
    }
    try {
      await onRegister({ name, email, password })
      setSuccess(true)
    } catch (err) {
      setShake(true)
      setError(err.message || 'Registration failed')
      setTimeout(() => setShake(false), 500)
    }
  }

  return (
    <motion.form
      ref={formRef}
      onSubmit={handleRegister}
      animate={shake ? { x: [-12, 12, -10, 10, -6, 6, -2, 2, 0] } : {}}
      transition={{ duration: 0.5 }}
      className="max-w-md mx-auto space-y-4 rounded-3xl border border-white/10 bg-[#0E1A26]/80 p-6 backdrop-blur-xl shadow-2xl text-white"
    >
      <h2 className="text-center font-display text-xl font-bold text-white">Create Account</h2>

      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs font-semibold text-emerald-400"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Account created successfully!</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div>
        <label htmlFor="name" className="block text-xs font-medium text-white/70 mb-1.5">Full Name</label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={e => { setName(e.target.value); setError('') }}
          required
          className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-sm text-white focus:border-[#DF9638] focus:outline-none focus:ring-1 focus:ring-[#DF9638]"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-xs font-medium text-white/70 mb-1.5">Email</label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={e => { setEmail(e.target.value); setError('') }}
          required
          className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-sm text-white focus:border-[#DF9638] focus:outline-none focus:ring-1 focus:ring-[#DF9638]"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-xs font-medium text-white/70 mb-1.5">Password</label>
        <input
          type="password"
          id="password"
          value={password}
          onChange={e => { setPassword(e.target.value); setError('') }}
          required
          minLength={8}
          className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-sm text-white focus:border-[#DF9638] focus:outline-none focus:ring-1 focus:ring-[#DF9638]"
        />
      </div>

      <div>
        <label htmlFor="confirmPassword" className="block text-xs font-medium text-white/70 mb-1.5">Confirm Password</label>
        <input
          type="password"
          id="confirmPassword"
          value={confirmPassword}
          onChange={e => { setConfirmPassword(e.target.value); setError('') }}
          required
          className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-sm text-white focus:border-[#DF9638] focus:outline-none focus:ring-1 focus:ring-[#DF9638]"
        />
      </div>

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-rose-400">
          <AlertCircle className="h-3.5 w-3.5" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading || success}
        className="w-full py-2.5 rounded-xl bg-[#DF9638] text-[#070D14] font-bold text-sm hover:bg-[#E5DAC8] transition-colors disabled:opacity-50 shadow-md"
      >
        {isLoading ? 'Creating account...' : success ? 'Created!' : 'Sign Up'}
      </button>
    </motion.form>
  )
}

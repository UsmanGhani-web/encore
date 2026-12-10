import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, Users, User, Building2, CheckCircle2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth, ApiError } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { roleMeta } from '@/config/navigation'
import AuthLayout from '@/layouts/AuthLayout'
import Field, { Input, Select } from '@/components/common/Field'
import Button from '@/components/common/Button'
import GoogleContinueButton from '@/components/auth/GoogleContinueButton'

const roleOptions = [
  { value: 'attendee', label: 'Attendee — discover and register for events' },
  { value: 'exhibitor', label: 'Exhibitor — apply to exhibit and manage booths' },
  { value: 'organizer', label: 'Organizer — create and run events' },
]

export default function Register() {
  const { register } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'attendee', companyName: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [existingAccount, setExistingAccount] = useState(false)
  const [loading, setLoading] = useState(false)
  const [registrationComplete, setRegistrationComplete] = useState(false)
  const [shake, setShake] = useState(false)
  const [organizerRegAllowed, setOrganizerRegAllowed] = useState(true)

  useEffect(() => {
    let mounted = true
    api.get('/settings/public')
      .then((data) => {
        if (mounted && data?.settings) {
          setOrganizerRegAllowed(data.settings.allowOrganizerRegistration !== false)
        }
      })
      .catch(() => {})
    return () => { mounted = false }
  }, [])

  function update(field) {
    return (e) => {
      setExistingAccount(false)
      setError('')
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }))
      setForm((f) => ({ ...f, [field]: e.target.value }))
    }
  }

  function validate() {
    const errs = {}
    if (!form.name.trim() || form.name.trim().length < 2) {
      errs.name = 'Full name must be at least 2 characters.'
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!form.email.trim() || !emailRegex.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address.'
    }

    // Strict Password Validation
    const pwd = form.password
    const hasUpper = /[A-Z]/.test(pwd)
    const hasLower = /[a-z]/.test(pwd)
    const hasNumber = /[0-9]/.test(pwd)
    const hasSpecial = /[^A-Za-z0-9]/.test(pwd)

    if (pwd.length < 8) {
      errs.password = 'Password must be at least 8 characters.'
    } else if (!hasUpper) {
      errs.password = 'Password must contain at least one uppercase letter (A-Z).'
    } else if (!hasLower) {
      errs.password = 'Password must contain at least one lowercase letter (a-z).'
    } else if (!hasNumber) {
      errs.password = 'Password must contain at least one number (0-9).'
    } else if (!hasSpecial) {
      errs.password = 'Password must contain at least one special character (!@#$%^&*).'
    }

    if (form.role === 'exhibitor' && !form.companyName.trim()) {
      errs.companyName = 'Company name is required for exhibitors.'
    }

    if (form.role === 'organizer' && !organizerRegAllowed) {
      errs.role = 'New organizer registrations are currently closed by platform administrators.'
    }

    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setExistingAccount(false)

    const clientErrors = validate()
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors)
      setShake(true)
      setTimeout(() => setShake(false), 550)
      return
    }

    setLoading(true)
    try {
      const payload = { name: form.name.trim(), email: form.email.trim(), password: form.password, role: form.role }
      if (form.role === 'exhibitor') payload.companyName = form.companyName.trim() || form.name.trim()
      const user = await register(payload)
      setRegistrationComplete(true)
      const redirectTo = location.state?.from ?? roleMeta[user.role]?.base ?? '/'
      window.setTimeout(() => navigate(redirectTo, { replace: true }), 1200)
    } catch (err) {
      setShake(true)
      setTimeout(() => setShake(false), 550)
      if (err instanceof ApiError) {
        const duplicate = err.status === 409
        setExistingAccount(duplicate)
        setError(
          duplicate
            ? 'An account with this email already exists. Sign in to the existing account; choosing another role will not change it.'
            : err.details?.[0]?.message ?? err.message,
        )
      } else {
        setError('Unable to create your account right now')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join Encore as an attendee, exhibitor or organizer."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[var(--color-ink-charcoal)] underline underline-offset-2">
            Sign in
          </Link>
        </>
      }
    >
      <AnimatePresence>
        {registrationComplete && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs font-semibold text-emerald-400"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
            <span>Registration successful! Launching your workspace...</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.form
        onSubmit={handleSubmit}
        animate={shake ? { x: [-12, 12, -10, 10, -6, 6, -3, 3, 0] } : {}}
        transition={{ duration: 0.5 }}
        className="space-y-4"
      >
        <Field
          label="Full name"
          htmlFor="name"
          error={fieldErrors.name}
          icon={<User className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />}
        >
          <Input
            id="name"
            required
            value={form.name}
            onChange={update('name')}
            invalid={Boolean(fieldErrors.name)}
            className={fieldErrors.name ? 'border-rose-500 bg-rose-500/10 focus:ring-rose-500/40 text-white' : ''}
          />
        </Field>

        <Field
          label="Email"
          htmlFor="email"
          error={fieldErrors.email}
          icon={<Mail className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />}
        >
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={update('email')}
            invalid={Boolean(fieldErrors.email)}
            className={fieldErrors.email ? 'border-rose-500 bg-rose-500/10 focus:ring-rose-500/40 text-white' : ''}
          />
        </Field>

        <Field
          label="Password"
          htmlFor="password"
          error={fieldErrors.password}
          icon={<Lock className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />}
          hint="At least 8 characters (uppercase, lowercase, number & special character)"
        >
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              minLength={8}
              value={form.password}
              onChange={update('password')}
              invalid={Boolean(fieldErrors.password)}
              className={`pr-10 ${
                fieldErrors.password ? 'border-rose-500 bg-rose-500/10 focus:ring-rose-500/40 text-white' : ''
              }`}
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

        <Field
          label="I am a…"
          htmlFor="role"
        >
          <Select id="role" value={form.role} onChange={update('role')}>
            {roleOptions.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[#0E1A26] text-[#E5DAC8]">
                {opt.label}
              </option>
            ))}
          </Select>
        </Field>

        {form.role === 'exhibitor' && (
          <Field
            label="Company name"
            htmlFor="companyName"
            error={fieldErrors.companyName}
            icon={<Building2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />}
          >
            <Input
              id="companyName"
              value={form.companyName}
              onChange={update('companyName')}
              invalid={Boolean(fieldErrors.companyName)}
              className={fieldErrors.companyName ? 'border-rose-500 bg-rose-500/10 focus:ring-rose-500/40 text-white' : ''}
            />
          </Field>
        )}

        {form.role === 'organizer' && (
          !organizerRegAllowed ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-300">
              New organizer registrations are currently closed by platform administrators. Please choose Attendee or Exhibitor, or contact support.
            </div>
          ) : (
            <p className="rounded-xl bg-[var(--color-status-pending-bg)] px-3.5 py-2.5 text-xs text-[var(--color-status-pending)]">
              Organizer accounts need admin approval before you can publish events.
            </p>
          )
        )}

        {error && (
          <div role="alert" className="space-y-2">
            <p className="text-sm font-medium text-[var(--color-status-rejected)]">{error}</p>
            {existingAccount && (
              <Link
                to="/login"
                state={{ email: form.email, from: location.state?.from }}
                className="inline-flex min-h-10 items-center rounded-full border border-[var(--color-focus-ring)]/35 px-4 text-sm font-semibold text-[var(--color-ink-charcoal)] underline underline-offset-2 hover:bg-[var(--color-surface-raised)]"
              >
                Sign in with this email
              </Link>
            )}
          </div>
        )}

        <Button
          type="submit"
          className="w-full"
          variant={registrationComplete ? 'destructive' : 'primary'}
          loading={loading}
          disabled={registrationComplete}
        >
          {registrationComplete ? 'Registration complete' : 'Create account'}
        </Button>

        <div className="mt-6 relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-hairline"></span>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[var(--color-surface-base)] px-4 text-[var(--color-ink-taupe)]">
              Or continue with
            </span>
          </div>
        </div>

        <GoogleContinueButton className="mt-2 w-full" role={form.role} />
      </motion.form>
    </AuthLayout>
  )
}

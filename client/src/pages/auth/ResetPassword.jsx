import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import AuthLayout from '@/layouts/AuthLayout'
import Field, { Input } from '@/components/common/Field'
import Button from '@/components/common/Button'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') ?? ''
  const emailParam = searchParams.get('email') ?? ''

  const [email, setEmail] = useState(emailParam)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!password || password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    if (confirmPassword && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      const payload = { token: token.trim(), password }
      if (email && email.trim()) {
        payload.email = email.trim().toLowerCase()
      }
      await api.post('/auth/reset-password', payload)
      navigate('/login', { state: { resetSuccess: true } })
    } catch (err) {
      if (err instanceof ApiError) {
        if (Array.isArray(err.details) && err.details.length > 0) {
          setError(err.details.map((d) => d.message).join('. '))
        } else {
          setError(err.message || 'Validation failed. Please try again.')
        }
      } else {
        setError('Something went wrong. Please request a new reset link.')
      }
    } finally {
      setLoading(false)
    }
  }

  // Check for invalid or missing token
  if (!token || token === 'undefined' || token === 'null') {
    return (
      <AuthLayout
        title="Reset link incomplete"
        subtitle="This reset link is missing required token information."
        footer={
          <Link to="/forgot-password" className="font-semibold text-[var(--color-ink-charcoal)] underline underline-offset-2">
            Request a new link
          </Link>
        }
      >
        <p className="text-sm text-[var(--color-ink-taupe)]">
          Request a new password reset link from the forgot password page.
        </p>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Set a new password" subtitle={email ? `For ${email}` : 'Enter your new credentials below'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {!emailParam && (
          <Field label="Account email (optional)" htmlFor="email">
            <Input
              id="email"
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
        )}

        <Field label="New password" htmlFor="password" hint="At least 8 characters">
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

        <Field label="Confirm password" htmlFor="confirmPassword">
          <div className="relative">
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[var(--color-ink-muted)] hover:text-[var(--color-ink-charcoal)] focus:outline-none"
            >
              {showConfirmPassword ? (
                <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
          </div>
        </Field>

        {error && <p className="text-sm font-medium text-[var(--color-status-rejected)]">{error}</p>}
        <Button type="submit" className="w-full" loading={loading}>
          Update password
        </Button>
      </form>
    </AuthLayout>
  )
}

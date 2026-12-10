import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import AuthLayout from '@/layouts/AuthLayout'
import Field, { Input } from '@/components/common/Field'
import Button from '@/components/common/Button'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [showEmail, setShowEmail] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/auth/forgot-password', { email })
      setSent(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your account email and we'll send you a reset link."
      footer={
        <Link to="/login" className="font-semibold text-[var(--color-ink-charcoal)] underline underline-offset-2">
          Back to sign in
        </Link>
      }
    >
      {sent ? (
        <p className="rounded-xl bg-[var(--color-status-approved-bg)] px-4 py-3 text-sm font-medium text-[var(--color-status-approved)]">
          If an account exists for that email, a reset link is on its way.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Email" htmlFor="email">
            <div className="relative">
              <Input
                id="email"
                type={showEmail ? 'text' : 'email'}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowEmail(!showEmail)}
                aria-label={showEmail ? 'Hide email' : 'Show email'}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[var(--color-ink-muted)] hover:text-[var(--color-ink-charcoal)] focus:outline-none"
              >
                {showEmail ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>
            </div>
          </Field>
          {error && <p className="text-sm font-medium text-[var(--color-status-rejected)]">{error}</p>}
          <Button type="submit" className="w-full" loading={loading}>
            Send reset link
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}

import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api, ApiError } from '@/lib/api'
import AuthLayout from '@/layouts/AuthLayout'
import Field, { Input } from '@/components/common/Field'
import Button from '@/components/common/Button'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') ?? ''
  const email = searchParams.get('email') ?? ''

  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/auth/reset-password', { email, token, password })
      navigate('/login', { state: { resetSuccess: true } })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  if (!token || !email) {
    return (
      <AuthLayout
        title="Reset link incomplete"
        subtitle="This reset link is missing required information."
        footer={
          <Link to="/forgot-password" className="font-semibold text-[var(--color-ink-charcoal)] underline underline-offset-2">
            Request a new link
          </Link>
        }
      >
        <p className="text-sm text-[var(--color-ink-taupe)]">
          Request a new one from the forgot password page.
        </p>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Set a new password" subtitle={`For ${email}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="New password" htmlFor="password" hint="At least 8 characters">
          <Input
            id="password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        {error && <p className="text-sm font-medium text-[var(--color-status-rejected)]">{error}</p>}
        <Button type="submit" className="w-full" loading={loading}>
          Update password
        </Button>
      </form>
    </AuthLayout>
  )
}

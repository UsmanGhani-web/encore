import { useState, useEffect } from 'react'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import { ShieldAlert, ArrowLeft, Send, CheckCircle2, AlertCircle, HelpCircle } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import Button from '@/components/common/Button'

export default function AccountAppeal() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('attendee')
  const [subject, setSubject] = useState('Account Suspension Appeal & Compliance Review')
  const [appealReason, setAppealReason] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const emailParam = searchParams.get('email')
    if (emailParam) {
      setEmail(emailParam)
    }
    const roleParam = searchParams.get('role')
    if (roleParam && ['attendee', 'exhibitor', 'organizer'].includes(roleParam)) {
      setRole(roleParam)
    }
  }, [searchParams])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!email.trim() || !name.trim()) {
      setError('Please provide your name and account email.')
      return
    }

    if (!appealReason.trim() || appealReason.trim().length < 20) {
      setError('Please provide a detailed appeal explanation (minimum 20 characters).')
      return
    }

    setLoading(true)
    try {
      await api.post('/inquiries', {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
        subject: subject.trim(),
        appealReason: appealReason.trim(),
      })
      setSubmitted(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to submit appeal. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#070D14] px-4 py-12 text-[#E5DAC8]">
      {/* Background Ambient Glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 h-[450px] w-[550px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#DF9638]/5 blur-[120px]" />
        <div className="absolute bottom-10 right-10 h-64 w-64 rounded-full bg-blue-500/5 blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-xl">
        {/* Navigation link */}
        <div className="mb-6">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/50 transition-colors hover:text-[#DF9638]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Login</span>
          </Link>
        </div>

        {/* Card */}
        <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1A26]/90 p-8 shadow-2xl backdrop-blur-2xl sm:p-10">
          {submitted ? (
            <div className="space-y-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20">
                <CheckCircle2 className="h-8 w-8" />
              </div>

              <div className="space-y-2">
                <h1 className="font-serif text-2xl font-bold tracking-tight text-[#E5DAC8]">
                  Appeal Submitted for Review
                </h1>
                <p className="text-sm leading-relaxed text-white/60">
                  Your formal review inquiry for <strong className="text-white">{email}</strong> has been logged with our platform compliance team.
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-black/30 p-5 text-left text-xs leading-relaxed text-white/70">
                <p className="font-semibold text-white/90">What happens next?</p>
                <ul className="mt-2.5 list-inside list-disc space-y-1.5 text-white/60">
                  <li>An Encore administrator will review your account activity and appeal defense.</li>
                  <li>You will receive an official determination email at your registered email address.</li>
                  <li>Reinstated accounts have immediate access and unfreezes any held booth allocations.</li>
                </ul>
              </div>

              <div className="pt-2">
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={() => navigate('/login')}
                >
                  Back to Sign In
                </Button>
              </div>
            </div>
          ) : (
            <div>
              {/* Header */}
              <div className="flex items-center gap-3.5 border-b border-white/[0.08] pb-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#DF9638]">
                    Account Compliance
                  </span>
                  <h1 className="font-serif text-xl font-bold text-[#E5DAC8] sm:text-2xl">
                    Suspension Review Inquiry
                  </h1>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-white/60">
                If your Encore account has been temporarily restricted or suspended, you may submit a formal appeal to our administration desk for review and reinstatement.
              </p>

              {error && (
                <div className="mt-5 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-3.5 text-xs text-red-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/80">
                      Full Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alexander Vance"
                      className="h-10 w-full rounded-xl border border-white/[0.08] bg-black/40 px-3.5 text-xs text-white placeholder:text-white/30 focus:border-[#DF9638] focus:outline-none focus:ring-1 focus:ring-[#DF9638]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/80">
                      Account Email <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your.email@example.com"
                      className="h-10 w-full rounded-xl border border-white/[0.08] bg-black/40 px-3.5 text-xs text-white placeholder:text-white/30 focus:border-[#DF9638] focus:outline-none focus:ring-1 focus:ring-[#DF9638]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/80">
                      Account Role
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      style={{ colorScheme: 'dark' }}
                      className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0E1A26] px-3.5 text-xs text-white focus:border-[#DF9638] focus:outline-none focus:ring-1 focus:ring-[#DF9638]"
                    >
                      <option value="attendee">Attendee</option>
                      <option value="exhibitor">Exhibitor</option>
                      <option value="organizer">Organizer</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/80">
                      Inquiry Subject
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="h-10 w-full rounded-xl border border-white/[0.08] bg-black/40 px-3.5 text-xs text-white placeholder:text-white/30 focus:border-[#DF9638] focus:outline-none focus:ring-1 focus:ring-[#DF9638]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-white/80">
                      Appeal Statement & Defense <span className="text-red-400">*</span>
                    </label>
                    <span className="text-[10px] text-white/40">Min. 20 characters</span>
                  </div>
                  <textarea
                    rows={4}
                    required
                    value={appealReason}
                    onChange={(e) => setAppealReason(e.target.value)}
                    placeholder="Provide a detailed explanation regarding your account status, clarify any security flags or misunderstandings, and outline why your account should be reinstated..."
                    className="w-full rounded-xl border border-white/[0.08] bg-black/40 p-3.5 text-xs text-white placeholder:text-white/30 focus:border-[#DF9638] focus:outline-none focus:ring-1 focus:ring-[#DF9638]"
                  />
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    loading={loading}
                    className="flex w-full items-center justify-center gap-2"
                  >
                    <Send className="h-4 w-4" />
                    <span>Submit Appeal to Compliance</span>
                  </Button>
                </div>
              </form>

              <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-white/[0.06] pt-4 text-[11px] text-white/40">
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Need urgent assistance? Contact compliance desk at adminencore.dev@gmail.com</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

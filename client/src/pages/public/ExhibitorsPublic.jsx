import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Building2, MapPin, CalendarDays, ExternalLink, CalendarClock, X, CheckCircle2, Send } from 'lucide-react'
import { api } from '@/lib/api'
import PublicHeader from '@/components/navigation/PublicHeader'
import PublicFooter from '@/components/navigation/PublicFooter'
import { Skeleton, SkeletonCard } from '@/components/common/AsyncState'
import { useToast } from '@/components/common/Toaster'
import Button from '@/components/common/Button'

const MEETING_PURPOSES = [
  'Commercial Partnership / Purchase',
  'Product Demonstration',
  'Executive Discussion',
  'Media & Press Inquiry',
]

const emptyMeetingForm = { name: '', email: '', purpose: MEETING_PURPOSES[0], date: '', message: '' }

export default function ExhibitorsPublic() {
  const toast = useToast()
  const [exhibitors, setExhibitors] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [meetingModalOpen, setMeetingModalOpen] = useState(false)
  const [selectedExhibitor, setSelectedExhibitor] = useState(null)
  const [meetingForm, setMeetingForm] = useState(emptyMeetingForm)
  const [meetingErrors, setMeetingErrors] = useState({})
  const [meetingSending, setMeetingSending] = useState(false)
  const [meetingSent, setMeetingSent] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)

  function openMeetingModal(exhibitor) {
    setSelectedExhibitor(exhibitor)
    setMeetingForm(emptyMeetingForm)
    setMeetingErrors({})
    setMeetingSent(false)
    setMeetingModalOpen(true)
  }

  function closeMeetingModal() {
    setMeetingModalOpen(false)
    setSelectedExhibitor(null)
    setMeetingErrors({})
    setMeetingSent(false)
  }

  function updateMeetingField(field, value) {
    setMeetingForm((f) => ({ ...f, [field]: value }))
    setMeetingErrors((e) => ({ ...e, [field]: undefined }))
  }

  async function submitMeetingRequest(e) {
    e.preventDefault()
    const errors = {}
    if (meetingForm.name.trim().length < 2) errors.name = 'Please enter your full name'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(meetingForm.email.trim())) errors.email = 'Enter a valid corporate email'
    if (!MEETING_PURPOSES.includes(meetingForm.purpose)) errors.purpose = 'Select a meeting purpose'
    setMeetingErrors(errors)
    if (Object.keys(errors).length > 0) {
      setShakeKey((k) => k + 1)
      return
    }
    setMeetingSending(true)
    try {
      await api.post(`/exhibitors/${selectedExhibitor._id}/meeting-requests`, {
        name: meetingForm.name.trim(),
        email: meetingForm.email.trim(),
        purpose: meetingForm.purpose,
      })
      setMeetingSent(true)
      toast?.success?.('Meeting request sent. The exhibitor will be in touch shortly.')
    } catch (err) {
      toast?.error?.(err?.message || 'Could not send the meeting request. Please try again.')
    } finally {
      setMeetingSending(false)
    }
  }

  useEffect(() => {
    async function loadExhibitors() {
      try {
        const data = await api.get('/exhibitors')
        setExhibitors(data.exhibitors || [])
      } catch (err) {
        setError('Failed to load exhibitors')
      } finally {
        setLoading(false)
      }
    }
    loadExhibitors()
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-[#070D14]">
        <PublicHeader />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SkeletonCard key={i} className="h-48" />
            ))}
          </div>
        </main>
        <PublicFooter />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#070D14]">
      <PublicHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#0E1A26] via-[#0A131F] to-[#070D14] p-6 lg:p-10">
          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#DF9638]">
                Exhibitor Directory
              </span>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Meet the Exhibitors
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-white/60 sm:text-base">
                Discover industry leaders showcasing their products and services at Encore events. Connect directly to book meetings and explore partnerships.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-6 text-center">
              <div>
                <p className="font-display text-2xl font-bold text-white">{exhibitors?.length || '—'}</p>
                <p className="text-xs text-white/40">Exhibitors</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#E5DAC8]">24+</p>
                <p className="text-xs text-white/40">Industries</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#10B981]">B2B</p>
                <p className="text-xs text-white/40">Meetings</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8">

        {error ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-8 text-center">
            <p className="text-white/60">{error}</p>
          </div>
        ) : exhibitors && exhibitors.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {exhibitors.map((exhibitor) => (
              <div
                key={exhibitor._id}
                className="h-full flex flex-col group rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 transition-all hover:border-[#DF9638]/50 hover:shadow-raised"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#DF9638]/10 text-[#DF9638]">
                    <Building2 className="h-6 w-6" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-lg font-semibold text-white">
                      {exhibitor.companyName || exhibitor.name || 'Exhibitor'}
                    </h3>
                    {exhibitor.industry && (
                      <p className="mt-1 text-sm text-white/60">{exhibitor.industry}</p>
                    )}
                  </div>
                </div>

                {exhibitor.description && (
                  <p className="mt-4 text-sm text-white/70 line-clamp-2">
                    {exhibitor.description}
                  </p>
                )}

                {exhibitor.website && (
                  <a
                    href={exhibitor.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#DF9638] transition-colors hover:text-[#E5DAC8]"
                  >
                    Visit Website <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </a>
                )}

                <button
                  className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#DF9638]/40 bg-[#DF9638]/10 px-3 py-2 text-xs font-semibold text-[#DF9638] transition-colors hover:bg-[#DF9638]/20 hover:text-[#E5DAC8]"
                  onClick={() => openMeetingModal(exhibitor)}
                >
                  <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Request Meeting
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-12 text-center">
            <Building2 className="mx-auto h-12 w-12 text-white/30" strokeWidth={1.75} />
            <h2 className="mt-4 font-display text-xl font-semibold text-white">No Exhibitors Yet</h2>
            <p className="mt-2 text-white/60">
              Check back soon to see upcoming exhibitors.
            </p>
            <Link to="/events" className="mt-6 inline-block">
              <Button variant="primary">Browse Events</Button>
            </Link>
          </div>
        )}
        </div>
      </main>

      {/* B2B Meeting Modal */}
      <AnimatePresence>
        {meetingModalOpen && selectedExhibitor && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={closeMeetingModal}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              key={shakeKey}
              initial={{ scale: 0.95, opacity: 0, y: 20, x: 0 }}
              animate={
                shakeKey > 0
                  ? { scale: 1, opacity: 1, y: 0, x: [0, -10, 10, -10, 10, 0] }
                  : { scale: 1, opacity: 1, y: 0, x: 0 }
              }
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{
                scale: { type: 'spring', stiffness: 320, damping: 28 },
                opacity: { duration: 0.2 },
                y: { duration: 0.25 },
                x: { duration: 0.4, ease: 'easeInOut' },
              }}
              className="w-full max-w-md rounded-3xl border border-white/10 bg-[#1E1E24]/90 backdrop-blur-xl p-8 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-display text-xl font-bold text-white">Request B2B Meeting</h3>
                  <p className="mt-1 text-xs text-white/50">
                    with {selectedExhibitor.companyName || selectedExhibitor.name || 'this exhibitor'}
                  </p>
                </div>
                <button onClick={closeMeetingModal} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-xl text-white/50 hover:bg-white/10 hover:text-white transition">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {meetingSent ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" strokeWidth={1.5} />
                  <h4 className="mt-4 font-display text-lg font-bold text-white">Request Sent</h4>
                  <p className="mt-2 text-sm text-white/60">
                    Your meeting request was delivered to {selectedExhibitor.companyName || selectedExhibitor.name}. They'll reach out to confirm a time.
                  </p>
                  <button
                    onClick={closeMeetingModal}
                    className="mt-6 w-full py-3 rounded-xl bg-[#DF9638] text-[#070D14] font-bold text-sm transition-all hover:bg-[#E5DAC8]"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={submitMeetingRequest} className="space-y-4" noValidate>
                  <div>
                    <label htmlFor="meeting-name" className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Your Name</label>
                    <input
                      id="meeting-name"
                      type="text"
                      required
                      value={meetingForm.name}
                      onChange={(e) => updateMeetingField('name', e.target.value)}
                      placeholder="Jane Doe"
                      className={`w-full rounded-xl border bg-[#0A1117] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none transition-all ${meetingErrors.name ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-white/[0.08] focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638]'}`}
                    />
                    {meetingErrors.name && <p className="mt-1.5 text-[11px] text-red-400">{meetingErrors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="meeting-email" className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Corporate Email</label>
                    <input
                      id="meeting-email"
                      type="email"
                      required
                      value={meetingForm.email}
                      onChange={(e) => updateMeetingField('email', e.target.value)}
                      placeholder="jane@company.com"
                      className={`w-full rounded-xl border bg-[#0A1117] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none transition-all ${meetingErrors.email ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-white/[0.08] focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638]'}`}
                    />
                    {meetingErrors.email && <p className="mt-1.5 text-[11px] text-red-400">{meetingErrors.email}</p>}
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="meeting-purpose" className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Meeting Purpose</label>
                      <select
                        id="meeting-purpose"
                        value={meetingForm.purpose}
                        onChange={(e) => updateMeetingField('purpose', e.target.value)}
                        style={{ colorScheme: 'dark', backgroundColor: '#0A1117', color: '#E5DAC8' }}
                        className={`w-full appearance-none rounded-xl border bg-[#0A1117] px-4 py-3 text-sm text-[#E5DAC8] focus:outline-none transition-all ${meetingErrors.purpose ? 'border-red-500' : 'border-white/[0.08] focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638]'}`}
                      >
                        {MEETING_PURPOSES.map((p) => (
                          <option key={p} value={p} className="bg-[#1E1E24] text-white">{p}</option>
                        ))}
                      </select>
                      {meetingErrors.purpose && <p className="mt-1.5 text-[11px] text-red-400">{meetingErrors.purpose}</p>}
                    </div>
                    <div>
                      <label htmlFor="meeting-date" className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Preferred Date</label>
                      <input
                        id="meeting-date"
                        type="date"
                        value={meetingForm.date}
                        onChange={(e) => updateMeetingField('date', e.target.value)}
                        className="w-full rounded-xl border border-white/[0.08] bg-[#0A1117] px-4 py-3 text-sm text-white focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638] outline-none transition-all [color-scheme:dark]"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="meeting-message" className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Message</label>
                    <textarea
                      id="meeting-message"
                      rows={3}
                      value={meetingForm.message}
                      onChange={(e) => updateMeetingField('message', e.target.value)}
                      placeholder="Tell us about your meeting goals..."
                      className="w-full rounded-xl border border-white/[0.08] bg-[#0A1117] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638] outline-none transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={meetingSending}
                    className="mt-2 flex w-full items-center justify-center gap-2 py-3.5 rounded-xl bg-[#DF9638] text-[#070D14] font-bold text-sm transition-all hover:bg-[#E5DAC8] shadow-[0_0_20px_rgba(223,150,56,0.4)] disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    {meetingSending ? 'Sending…' : 'Send Request'}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <PublicFooter />
    </div>
  )
}

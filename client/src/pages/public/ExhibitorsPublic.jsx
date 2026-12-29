import { useEffect, useState, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Building2, MapPin, CalendarDays, ExternalLink, CalendarClock, X, CheckCircle2, Send, ChevronLeft, ChevronRight } from 'lucide-react'
import { api } from '@/lib/api'
import PublicHeader from '@/components/navigation/PublicHeader'
import PublicFooter from '@/components/navigation/PublicFooter'
import { Skeleton, SkeletonCard } from '@/components/common/AsyncState'
import { useToast } from '@/components/common/Toaster'
import Button from '@/components/common/Button'
import Seo from '@/components/common/Seo'

const MEETING_PURPOSES = [
  'Commercial Partnership / Purchase',
  'Product Demonstration',
  'Executive Discussion',
  'Media & Press Inquiry',
]

const emptyMeetingForm = { name: '', email: '', purpose: MEETING_PURPOSES[0], date: '', message: '' }

const DAY_NAMES = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December']

function MiniCalendar({ value, onChange, error }) {
  const today = new Date(); today.setHours(0,0,0,0)
  const todayStr = today.toISOString().split('T')[0]

  const selectedDate = value ? new Date(value + 'T00:00:00') : null

  const [viewYear, setViewYear] = useState(() => {
    const d = value ? new Date(value + 'T00:00:00') : today
    return d.getFullYear()
  })
  const [viewMonth, setViewMonth] = useState(() => {
    const d = value ? new Date(value + 'T00:00:00') : today
    return d.getMonth()
  })

  const days = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1)
    const startDay = first.getDay()
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    const grid = []
    for (let i = 0; i < startDay; i++) grid.push(null)
    for (let d = 1; d <= daysInMonth; d++) grid.push(d)
    return grid
  }, [viewYear, viewMonth])

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1) }
    else setViewMonth(m => m - 1)
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1) }
    else setViewMonth(m => m + 1)
  }

  function selectDay(day) {
    if (!day) return
    const mm = String(viewMonth + 1).padStart(2, '0')
    const dd = String(day).padStart(2, '0')
    const str = `${viewYear}-${mm}-${dd}`
    if (str < todayStr) return // past — blocked
    onChange(str)
  }

  function isPast(day) {
    if (!day) return false
    const mm = String(viewMonth + 1).padStart(2, '0')
    const dd = String(day).padStart(2, '0')
    return `${viewYear}-${mm}-${dd}` < todayStr
  }
  function isSelected(day) {
    if (!day || !selectedDate) return false
    return selectedDate.getFullYear() === viewYear && selectedDate.getMonth() === viewMonth && selectedDate.getDate() === day
  }
  function isToday(day) {
    if (!day) return false
    return today.getFullYear() === viewYear && today.getMonth() === viewMonth && today.getDate() === day
  }

  // Can't go back before current month
  const canGoPrev = viewYear > today.getFullYear() || (viewYear === today.getFullYear() && viewMonth > today.getMonth())

  return (
    <div className={`rounded-2xl border ${error ? 'border-red-500' : 'border-white/[0.12]'} bg-[#0D151F] shadow-[0_12px_36px_rgba(0,0,0,0.85)] overflow-hidden backdrop-blur-xl`}>
      {/* Month/Year header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/[0.07] bg-white/[0.02]">
        <button type="button" onClick={prevMonth} disabled={!canGoPrev}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-white/50 transition hover:bg-white/[0.08] hover:text-white disabled:opacity-20 disabled:cursor-not-allowed">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-xs font-semibold text-white tracking-wide">
          {MONTH_NAMES[viewMonth]} <span className="text-[#DF9638]">{viewYear}</span>
        </span>
        <button type="button" onClick={nextMonth}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-white/50 transition hover:bg-white/[0.08] hover:text-white">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      {/* Day names */}
      <div className="grid grid-cols-7 px-2 pt-1.5">
        {DAY_NAMES.map(d => (
          <div key={d} className="flex h-6 items-center justify-center text-[9px] font-bold uppercase tracking-wider text-white/30">{d}</div>
        ))}
      </div>
      {/* Day grid */}
      <div className="grid grid-cols-7 gap-y-0.5 px-2 pb-2">
        {days.map((day, i) => {
          const past = isPast(day)
          const selected = isSelected(day)
          const tod = isToday(day)
          return (
            <button key={i} type="button"
              onClick={() => selectDay(day)}
              disabled={!day || past}
              className={[
                'flex h-7 w-full items-center justify-center rounded-lg text-xs font-medium transition-all',
                !day && 'pointer-events-none',
                past && 'text-white/20 cursor-not-allowed',
                selected && 'bg-[#DF9638] text-[#070D14] font-bold shadow-[0_0_12px_rgba(223,150,56,0.5)]',
                !selected && tod && 'ring-1 ring-[#DF9638]/60 text-[#DF9638]',
                !selected && !past && !tod && 'text-white/80 hover:bg-white/[0.08] hover:text-white',
              ].filter(Boolean).join(' ')}
            >
              {day || ''}
            </button>
          )
        })}
      </div>
      {/* Footer */}
      <div className="flex items-center justify-between border-t border-white/[0.07] px-3 py-1.5 bg-white/[0.02]">
        <button type="button" onClick={() => onChange('')}
          className="text-[10px] text-white/40 hover:text-white/70 transition">Clear</button>
        <button type="button" onClick={() => {
          setViewYear(today.getFullYear()); setViewMonth(today.getMonth())
        }}
          className="text-[10px] text-[#DF9638] hover:text-[#E5DAC8] transition">Today</button>
      </div>
    </div>
  )
}

function DatePickerField({ value, onChange, error }) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  const formatted = value
    ? new Date(value + 'T00:00:00').toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : ''

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between rounded-xl border bg-[#0A1117] px-3.5 py-2.5 text-xs text-left transition-all ${
          error
            ? 'border-red-500 ring-1 ring-red-500/40'
            : 'border-white/[0.08] hover:border-[#DF9638]/50 focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638]'
        }`}
      >
        <span className={value ? 'text-white font-medium' : 'text-white/30'}>
          {value ? formatted : 'Select preferred date...'}
        </span>
        <CalendarDays className="h-4 w-4 text-[#DF9638] shrink-0 ml-2" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-full z-40 mt-1.5 shadow-2xl"
          >
            <MiniCalendar
              value={value}
              onChange={(newDate) => {
                onChange(newDate)
                setOpen(false)
              }}
              error={error}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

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
    const today = new Date(); today.setHours(0,0,0,0)
    const todayStr = today.toISOString().split('T')[0]
    const errors = {}
    if (meetingForm.name.trim().length < 2) errors.name = 'Please enter your full name'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(meetingForm.email.trim())) errors.email = 'Enter a valid corporate email'
    if (!MEETING_PURPOSES.includes(meetingForm.purpose)) errors.purpose = 'Select a meeting purpose'
    if (!meetingForm.date) errors.date = 'Please select a preferred date'
    else if (meetingForm.date < todayStr) errors.date = 'Please select a future date'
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
      <Seo
        title="Exhibitor Directory — Encore"
        description="Meet industry-leading exhibitors showcasing products and services at Encore global events. Request B2B meetings and explore partnerships directly."
        keywords="exhibitor directory, B2B meetings, trade show exhibitors, Encore booths, event sponsors"
        canonical="https://encore.muhammadusmanghanie1.workers.dev/exhibitors"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Exhibitors', path: '/exhibitors' },
        ]}
      />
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
                  <p className="mt-3.5 min-h-[40px] text-sm text-white/70 line-clamp-2 leading-relaxed">
                    {exhibitor.description}
                  </p>
                )}

                {exhibitor.website && (
                  <a
                    href={exhibitor.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#DF9638] transition-colors hover:text-[#E5DAC8]"
                  >
                    Visit Website <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </a>
                )}

                <div className="flex-1 min-h-[16px]" />
                <button
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#DF9638]/40 bg-[#DF9638]/10 px-4 py-2.5 text-xs font-semibold text-[#DF9638] transition-all hover:bg-[#DF9638]/20 hover:border-[#DF9638]/60 hover:text-[#E5DAC8] active:scale-[0.98]"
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
              className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl border border-white/10 bg-[#141B24]/95 backdrop-blur-2xl p-5 sm:p-6 shadow-2xl relative custom-scrollbar"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4 border-b border-white/[0.08] pb-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">Request B2B Meeting</h3>
                  <p className="mt-0.5 text-xs text-white/50">
                    with {selectedExhibitor.companyName || selectedExhibitor.name || 'this exhibitor'}
                  </p>
                </div>
                <button onClick={closeMeetingModal} aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-xl text-white/50 hover:bg-white/10 hover:text-white transition">
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {meetingSent ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  className="py-6 text-center"
                >
                  <motion.div
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 0.1 }}
                    className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 ring-1 ring-emerald-500/40"
                  >
                    <CheckCircle2 className="h-8 w-8 text-emerald-400" strokeWidth={1.5} />
                  </motion.div>
                  <motion.h4
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mt-4 font-display text-base font-bold text-white"
                  >
                    Meeting Request Sent!
                  </motion.h4>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-2 text-xs text-white/60 leading-relaxed"
                  >
                    Your request was delivered to <span className="text-white font-medium">{selectedExhibitor.companyName || selectedExhibitor.name}</span>. They'll reach out to confirm a time.
                    {meetingForm.date && (
                      <span className="block mt-1 text-[#DF9638] font-medium">
                        Preferred: {new Date(meetingForm.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                      </span>
                    )}
                  </motion.p>
                  <motion.button
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    onClick={closeMeetingModal}
                    className="mt-5 w-full py-2.5 rounded-xl bg-[#DF9638] text-[#070D14] font-bold text-xs transition-all hover:bg-[#E5DAC8] shadow-[0_0_16px_rgba(223,150,56,0.35)]"
                  >
                    Done
                  </motion.button>
                </motion.div>
              ) : (
                <motion.form
                  key={shakeKey}
                  onSubmit={submitMeetingRequest}
                  noValidate
                  animate={shakeKey > 0 ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : {}}
                  transition={{ duration: 0.45, ease: 'easeInOut' }}
                  className="space-y-3"
                >
                  {/* Name */}
                  <div>
                    <label htmlFor="meeting-name" className="block text-[11px] font-semibold text-white/50 uppercase tracking-wider mb-1">Your Name</label>
                    <input
                      id="meeting-name"
                      type="text"
                      required
                      value={meetingForm.name}
                      onChange={(e) => updateMeetingField('name', e.target.value)}
                      placeholder="Jane Doe"
                      className={`w-full rounded-xl border bg-[#0A1117] px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none transition-all ${meetingErrors.name ? 'border-red-500 ring-1 ring-red-500/40' : 'border-white/[0.08] focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638]'}`}
                    />
                    {meetingErrors.name && <p className="mt-1 text-[11px] text-red-400">{meetingErrors.name}</p>}
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="meeting-email" className="block text-[11px] font-semibold text-white/50 uppercase tracking-wider mb-1">Corporate Email</label>
                    <input
                      id="meeting-email"
                      type="email"
                      required
                      value={meetingForm.email}
                      onChange={(e) => updateMeetingField('email', e.target.value)}
                      placeholder="jane@company.com"
                      className={`w-full rounded-xl border bg-[#0A1117] px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none transition-all ${meetingErrors.email ? 'border-red-500 ring-1 ring-red-500/40' : 'border-white/[0.08] focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638]'}`}
                    />
                    {meetingErrors.email && <p className="mt-1 text-[11px] text-red-400">{meetingErrors.email}</p>}
                  </div>

                  {/* Purpose */}
                  <div>
                    <label htmlFor="meeting-purpose" className="block text-[11px] font-semibold text-white/50 uppercase tracking-wider mb-1">Meeting Purpose</label>
                    <select
                      id="meeting-purpose"
                      value={meetingForm.purpose}
                      onChange={(e) => updateMeetingField('purpose', e.target.value)}
                      style={{ colorScheme: 'dark', backgroundColor: '#0A1117', color: '#E5DAC8' }}
                      className={`w-full appearance-none rounded-xl border bg-[#0A1117] px-3.5 py-2.5 text-xs text-[#E5DAC8] focus:outline-none transition-all ${meetingErrors.purpose ? 'border-red-500 ring-1 ring-red-500/40' : 'border-white/[0.08] focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638]'}`}
                    >
                      {MEETING_PURPOSES.map((p) => (
                        <option key={p} value={p} className="bg-[#1E1E24] text-white">{p}</option>
                      ))}
                    </select>
                    {meetingErrors.purpose && <p className="mt-1 text-[11px] text-red-400">{meetingErrors.purpose}</p>}
                  </div>

                  {/* Premium Calendar Date Picker - toggles open and auto-closes on mouse leave */}
                  <div>
                    <label className="block text-[11px] font-semibold text-white/50 uppercase tracking-wider mb-1">
                      Preferred Date
                    </label>
                    <DatePickerField
                      value={meetingForm.date}
                      onChange={(v) => updateMeetingField('date', v)}
                      error={!!meetingErrors.date}
                    />
                    {meetingErrors.date && <p className="mt-1 text-[11px] text-red-400">{meetingErrors.date}</p>}
                  </div>

                  {/* Message */}
                  <div>
                    <label htmlFor="meeting-message" className="block text-[11px] font-semibold text-white/50 uppercase tracking-wider mb-1">Message</label>
                    <textarea
                      id="meeting-message"
                      rows={2.5}
                      value={meetingForm.message}
                      onChange={(e) => updateMeetingField('message', e.target.value)}
                      placeholder="Tell us about your meeting goals..."
                      className="w-full rounded-xl border border-white/[0.08] bg-[#0A1117] px-3.5 py-2 text-xs text-white placeholder:text-white/30 focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638] outline-none transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={meetingSending}
                    aria-busy={meetingSending}
                    className="mt-1 flex w-full items-center justify-center gap-2 py-3 rounded-xl bg-[#DF9638] text-[#070D14] font-bold text-xs transition-all hover:bg-[#E5DAC8] shadow-[0_0_20px_rgba(223,150,56,0.4)] disabled:opacity-50 active:scale-[0.98]"
                  >
                    {meetingSending ? (
                      <><span className="shrink-0 h-3.5 w-3.5 rounded-full border-2 border-[#070D14]/30 border-t-[#070D14] animate-spin" /> Sending…</>
                    ) : (
                      <><Send className="h-3.5 w-3.5" /> Send Request</>
                    )}
                  </button>
                </motion.form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <PublicFooter />
    </div>
  )
}

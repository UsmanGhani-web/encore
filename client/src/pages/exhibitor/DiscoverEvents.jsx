import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CalendarDays, MapPin, Compass, Edit2, Trash2, RefreshCw, Clock, History } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDateRange } from '@/lib/format'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import { Select, Textarea } from '@/components/common/Field'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

function ApplyPanel({ event, application, onApplied, onUpdated, onCancelled }) {
  const [booths, setBooths] = useState([])
  const [boothId, setBoothId] = useState(application?.requestedBooth?._id || application?.requestedBooth || '')
  const [message, setMessage] = useState(application?.message || '')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api
      .get(`/events/${event._id}/booths`)
      .then(({ booths: data }) => setBooths(data.filter((b) => b.status === 'available')))
      .catch(() => setBooths([]))
  }, [event._id])

  async function submit(e) {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      if (application) {
        // Update existing application
        await api.patch(`/applications/${application._id}`, { message, requestedBooth: boothId || null })
        onUpdated?.()
      } else {
        // Create new application
        await api.post(`/events/${event._id}/applications`, { message, requestedBooth: boothId || null })
        onApplied?.()
      }
      setSuccess(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not submit application')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleCancel() {
    if (!application) return
    setSubmitting(true)
    try {
      await api.delete(`/applications/${application._id}`)
      onCancelled?.()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not cancel application')
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return <p className="mt-3 text-sm font-medium text-[var(--color-status-approved)]">
      {application ? 'Application updated — the organizer will review it soon.' : 'Application submitted — the organizer will review it soon.'}
    </p>
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-3 border-t border-hairline pt-4">
      {booths.length > 0 && (
        <Select value={boothId} onChange={(e) => setBoothId(e.target.value)}>
          <option value="">No specific booth preference</option>
          {booths.map((b) => (
            <option key={b._id} value={b._id}>
              Booth {b.code} ({b.category}, {b.size})
            </option>
          ))}
        </Select>
      )}
      <Textarea rows={2} placeholder="Tell the organizer about your company (optional)" value={message} onChange={(e) => setMessage(e.target.value)} />
      {error && <p className="text-sm font-medium text-[var(--color-status-rejected)]">{error}</p>}
      <div className="flex gap-2">
        <Button size="sm" type="submit" loading={submitting}>
          {application ? 'Update Application' : 'Submit application'}
        </Button>
        {application && (
          <Button size="sm" variant="outline" type="button" onClick={handleCancel} loading={submitting}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}

export default function ExhibitorDiscover() {
  const [events, setEvents] = useState(null)
  const [applications, setApplications] = useState([])
  const [error, setError] = useState('')
  const [openId, setOpenId] = useState(null)
  const [tab, setTab] = useState('upcoming') // 'upcoming' | 'past'

  const now = Date.now()
  const isPastEvent = (e) => new Date(e.endDate || e.startDate).getTime() < now
  const upcoming = (events || []).filter((e) => !isPastEvent(e))
  const past = (events || []).filter(isPastEvent)
  const visibleEvents = tab === 'upcoming' ? upcoming : past

  async function load() {
    setError('')
    try {
      const [{ events: evs }, { applications: apps }] = await Promise.all([api.get('/events'), api.get('/applications/mine')])
      setEvents(evs)
      setApplications(apps || [])
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load events')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const getApplicationForEvent = (eventId) => {
    return applications.find((a) => String(a.event?._id) === String(eventId))
  }

  const handleApplied = () => {
    load()
    setOpenId(null)
  }

  const handleUpdated = () => {
    load()
    setOpenId(null)
  }

  const handleCancelled = () => {
    load()
    setOpenId(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Discover events</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Apply to exhibit at published events.</p>
        </div>
        <Button size="sm" variant="outline" onClick={load} loading={events === null}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {events === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {events && events.length === 0 && <EmptyState icon={Compass} title="No published events right now" />}

      {events && events.length > 0 && (
        <>
          {/* Upcoming / Past tabs */}
          <div className="flex gap-2">
            {[
              { key: 'upcoming', label: `Upcoming (${upcoming.length})`, icon: Clock },
              { key: 'past', label: `Past (${past.length})`, icon: History },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                  tab === t.key
                    ? 'bg-[#C88A48] text-[#070D14] shadow-[0_4px_12px_rgba(200,138,72,0.3)]'
                    : 'border border-white/10 bg-white/[0.04] text-white/60 hover:bg-white/10 hover:text-white'
                }`}
              >
                <t.icon className="h-3.5 w-3.5" /> {t.label}
              </button>
            ))}
          </div>

          {visibleEvents.length === 0 && (
            <EmptyState
              icon={tab === 'upcoming' ? Compass : History}
              title={tab === 'upcoming' ? 'No upcoming events' : 'No past events'}
              description={tab === 'upcoming' ? 'Check back soon for new exhibition opportunities.' : 'Events you exhibited at will appear here.'}
            />
          )}

          <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
          {visibleEvents.map((event) => {
            const isPast = isPastEvent(event)
            const application = getApplicationForEvent(event._id)
            const isOpen = openId === event._id
            const canEdit = application && (application.status === 'rejected' || application.status === 'pending')
            
            return (
              <Card key={event._id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <span className="inline-block rounded-full bg-[var(--color-surface-sand)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-ink-taupe)]">
                      {event.category}
                    </span>
                    <h3 className="mt-2 font-display text-lg font-semibold text-[var(--color-ink-charcoal)]">{event.title}</h3>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--color-ink-taupe)]">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4" strokeWidth={1.75} /> {formatDateRange(event.startDate, event.endDate)}
                      </span>
                      {event.venue && (
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4" strokeWidth={1.75} /> {event.venue}
                        </span>
                      )}
                    </div>
                    {application && (
                      <div className="mt-2 text-xs text-[var(--color-ink-taupe)]">
                        Status: <span className={`font-semibold ${
                          application.status === 'approved' ? 'text-[var(--color-status-approved)]' :
                          application.status === 'rejected' ? 'text-[var(--color-status-rejected)]' :
                          'text-[var(--color-status-pending)]'
                        }`}>{application.status}</span>
                        {application.requestedBooth?.code && (
                          <span className="ml-2">· Booth: {application.requestedBooth.code}</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {isPast ? (
                      <span className="rounded-full bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-white/40">
                        Event ended
                      </span>
                    ) : application ? (
                      <>
                        {canEdit && (
                          <Button size="sm" variant="outline" onClick={() => setOpenId(isOpen ? null : event._id)}>
                            <Edit2 className="h-3.5 w-3.5 mr-1" />
                            {isOpen ? 'Close' : 'Edit'}
                          </Button>
                        )}
                        {application.status === 'rejected' && (
                          <Button size="sm" variant="outline" onClick={() => setOpenId(isOpen ? null : event._id)}>
                            <RefreshCw className="h-3.5 w-3.5 mr-1" />
                            Resubmit
                          </Button>
                        )}
                        {application.status === 'pending' && (
                          <span className="rounded-full bg-[var(--color-status-pending-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--color-status-pending)]">
                            Pending review
                          </span>
                        )}
                        {application.status === 'approved' && (
                          <span className="rounded-full bg-[var(--color-status-approved-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--color-status-approved)]">
                            Approved
                          </span>
                        )}
                      </>
                    ) : (
                      <Button size="sm" variant={isOpen ? 'outline' : 'primary'} onClick={() => setOpenId(isOpen ? null : event._id)}>
                        {isOpen ? 'Close' : 'Apply'}
                      </Button>
                    )}
                  </div>
                </div>

                {isOpen && !isPast && (
                  <ApplyPanel
                    event={event}
                    application={application}
                    onApplied={handleApplied}
                    onUpdated={handleUpdated}
                    onCancelled={handleCancelled}
                  />
                )}
              </Card>
            )
          })}
          </motion.div>
          </AnimatePresence>
        </>
      )}
    </div>
  )
}

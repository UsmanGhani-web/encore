import { useEffect, useState } from 'react'
import { CalendarDays, MapPin, Compass } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDateRange } from '@/lib/format'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import { Select, Textarea } from '@/components/common/Field'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

function ApplyPanel({ event, onApplied }) {
  const [booths, setBooths] = useState([])
  const [boothId, setBoothId] = useState('')
  const [message, setMessage] = useState('')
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
      await api.post(`/events/${event._id}/applications`, { message, requestedBooth: boothId || null })
      setSuccess(true)
      onApplied?.()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not submit application')
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return <p className="mt-3 text-sm font-medium text-[var(--color-status-approved)]">Application submitted — the organizer will review it soon.</p>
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
      <Button size="sm" type="submit" loading={submitting}>
        Submit application
      </Button>
    </form>
  )
}

export default function ExhibitorDiscover() {
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')
  const [openId, setOpenId] = useState(null)
  const [appliedIds, setAppliedIds] = useState(new Set())

  async function load() {
    setError('')
    try {
      const [{ events: evs }, { applications }] = await Promise.all([api.get('/events'), api.get('/applications/mine')])
      setEvents(evs)
      setAppliedIds(new Set(applications.map((a) => a.event?._id)))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load events')
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Discover events</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Apply to exhibit at published events.</p>
      </div>

      {events === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {events && events.length === 0 && <EmptyState icon={Compass} title="No published events right now" />}

      {events && events.length > 0 && (
        <div className="space-y-4">
          {events.map((event) => (
            <Card key={event._id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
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
                </div>

                {appliedIds.has(event._id) ? (
                  <span className="rounded-full bg-[var(--color-status-approved-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--color-status-approved)]">
                    Already applied
                  </span>
                ) : (
                  <Button size="sm" variant={openId === event._id ? 'outline' : 'primary'} onClick={() => setOpenId(openId === event._id ? null : event._id)}>
                    {openId === event._id ? 'Close' : 'Apply'}
                  </Button>
                )}
              </div>

              {openId === event._id && !appliedIds.has(event._id) && (
                <ApplyPanel
                  event={event}
                  onApplied={() => {
                    setAppliedIds((s) => new Set([...s, event._id]))
                    setOpenId(null)
                  }}
                />
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, MapPin, Compass } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDateRange } from '@/lib/format'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

export default function AttendeeDiscover() {
  const [events, setEvents] = useState(null)
  const [registeredIds, setRegisteredIds] = useState(new Set())
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  async function load() {
    setError('')
    try {
      const [{ events: evs }, { registrations }] = await Promise.all([api.get('/events'), api.get('/registrations/mine')])
      setEvents(evs)
      setRegisteredIds(new Set(registrations.map((r) => r.event?._id)))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load events')
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function register(id) {
    setBusyId(id)
    try {
      await api.post(`/events/${id}/register`)
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not register')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Discover events</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Register for published events happening on Encore.</p>
      </div>

      {events === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {events && events.length === 0 && <EmptyState icon={Compass} title="No published events right now" />}

      {events && events.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {events.map((event) => (
            <Card key={event._id}>
              <span className="inline-block rounded-full bg-[var(--color-surface-sand)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-ink-taupe)]">
                {event.category}
              </span>
              <Link to={`/events/${event._id}`} target="_blank" rel="noreferrer">
                <h3 className="mt-2 font-display text-lg font-semibold text-[var(--color-ink-charcoal)] hover:underline">{event.title}</h3>
              </Link>
              <div className="mt-2 flex flex-col gap-1 text-sm text-[var(--color-ink-taupe)]">
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4" strokeWidth={1.75} /> {formatDateRange(event.startDate, event.endDate)}
                </span>
                {event.venue && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" strokeWidth={1.75} /> {event.venue}
                  </span>
                )}
              </div>

              <div className="mt-4">
                {registeredIds.has(event._id) ? (
                  <span className="rounded-full bg-[var(--color-status-approved-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--color-status-approved)]">
                    Registered
                  </span>
                ) : (
                  <Button size="sm" loading={busyId === event._id} onClick={() => register(event._id)}>
                    Register
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

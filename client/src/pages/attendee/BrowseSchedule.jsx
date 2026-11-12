import { useEffect, useState, useCallback } from 'react'
import { Bookmark, BookmarkCheck, Users, CalendarDays } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import EventPicker from '@/components/events/EventPicker'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

export default function AttendeeBrowseSchedule() {
  const [events, setEvents] = useState(null)
  const [eventId, setEventId] = useState('')
  const [sessions, setSessions] = useState(null)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    api.get('/events').then(({ events: data }) => {
      setEvents(data)
      if (data.length > 0) setEventId(data[0]._id)
    })
  }, [])

  const load = useCallback(async () => {
    if (!eventId) return
    setError('')
    setSessions(null)
    try {
      const { sessions: data } = await api.get(`/events/${eventId}/sessions`)
      setSessions(data.filter((s) => s.status === 'scheduled'))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load the schedule')
    }
  }, [eventId])

  useEffect(() => {
    load()
  }, [load])

  async function toggleRegister(session) {
    setBusyId(session._id)
    try {
      if (session.isRegistered) await api.delete(`/events/${eventId}/sessions/${session._id}/register`)
      else await api.post(`/events/${eventId}/sessions/${session._id}/register`)
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update registration')
    } finally {
      setBusyId(null)
    }
  }

  async function toggleBookmark(session) {
    setBusyId(`bm-${session._id}`)
    try {
      if (session.isBookmarked) await api.delete(`/events/${eventId}/sessions/${session._id}/bookmark`)
      else await api.post(`/events/${eventId}/sessions/${session._id}/bookmark`)
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update bookmark')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Browse schedule</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Register for sessions or save them for later.</p>
        </div>
        {events && events.length > 0 && <EventPicker events={events} value={eventId} onChange={setEventId} />}
      </div>

      {events === null && <LoadingState />}
      {events && events.length === 0 && <EmptyState icon={CalendarDays} title="No published events right now" />}

      {error && <ErrorState message={error} onRetry={load} />}
      {eventId && sessions === null && !error && <LoadingState />}
      {sessions && sessions.length === 0 && <EmptyState icon={CalendarDays} title="Schedule not published yet" />}

      {sessions && sessions.length > 0 && (
        <div className="space-y-3">
          {sessions.map((s) => (
            <Card key={s._id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-taupe)]">{formatDateTime(s.startTime)}</p>
                  <h3 className="mt-1 font-display text-base font-semibold text-[var(--color-ink-charcoal)]">{s.title}</h3>
                  <p className="mt-0.5 text-sm text-[var(--color-ink-taupe)]">
                    {s.speaker && `${s.speaker} · `}
                    {s.room}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--color-ink-taupe)]">
                    <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {s.registeredCount}/{s.capacity} registered
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleBookmark(s)}
                    disabled={busyId === `bm-${s._id}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-hairline text-[var(--color-ink-charcoal)] hover:bg-[var(--color-surface-sand)]"
                    aria-label={s.isBookmarked ? 'Remove bookmark' : 'Bookmark session'}
                  >
                    {s.isBookmarked ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  </button>
                  <Button
                    size="sm"
                    variant={s.isRegistered ? 'outline' : 'primary'}
                    loading={busyId === s._id}
                    disabled={!s.isRegistered && s.registeredCount >= s.capacity}
                    onClick={() => toggleRegister(s)}
                  >
                    {s.isRegistered ? 'Registered' : s.registeredCount >= s.capacity ? 'Full' : 'Register'}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

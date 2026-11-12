import { useEffect, useState, useCallback } from 'react'
import { Mic2 } from 'lucide-react'
import { useMyEvents } from '@/hooks/useMyEvents'
import { api, ApiError } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import EventPicker from '@/components/events/EventPicker'
import Card, { CardHeader } from '@/components/common/Card'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

export default function OrganizerSessionsSpeakers() {
  const { events } = useMyEvents()
  const [eventId, setEventId] = useState('')
  const [sessions, setSessions] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (events && events.length > 0 && !eventId) setEventId(events[0]._id)
  }, [events, eventId])

  const load = useCallback(async () => {
    if (!eventId) return
    setError('')
    setSessions(null)
    try {
      const { sessions: data } = await api.get(`/events/${eventId}/sessions`)
      setSessions(data.filter((s) => s.status === 'scheduled' && s.speaker))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load speakers')
    }
  }, [eventId])

  useEffect(() => {
    load()
  }, [load])

  const bySpeaker = new Map()
  for (const s of sessions ?? []) {
    if (!bySpeaker.has(s.speaker)) bySpeaker.set(s.speaker, [])
    bySpeaker.get(s.speaker).push(s)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Sessions & speakers</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Your schedule grouped by speaker.</p>
        </div>
        {events && events.length > 0 && <EventPicker events={events} value={eventId} onChange={setEventId} />}
      </div>

      {!events && <LoadingState />}
      {events && events.length === 0 && <EmptyState icon={Mic2} title="No events yet" />}

      {error && <ErrorState message={error} onRetry={load} />}
      {eventId && sessions === null && !error && <LoadingState />}
      {sessions && bySpeaker.size === 0 && (
        <EmptyState icon={Mic2} title="No speakers assigned yet" description="Add a speaker name when creating a session in Schedule Management." />
      )}

      {bySpeaker.size > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {Array.from(bySpeaker.entries()).map(([speaker, items]) => (
            <Card key={speaker}>
              <CardHeader title={speaker} subtitle={`${items.length} session${items.length > 1 ? 's' : ''}`} />
              <ul className="space-y-2">
                {items.map((s) => (
                  <li key={s._id} className="text-sm">
                    <span className="font-medium text-[var(--color-ink-charcoal)]">{s.title}</span>
                    <span className="text-[var(--color-ink-taupe)]"> · {formatDateTime(s.startTime)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

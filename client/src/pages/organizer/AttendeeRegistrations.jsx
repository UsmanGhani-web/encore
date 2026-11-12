import { useEffect, useState, useCallback } from 'react'
import { UserCheck } from 'lucide-react'
import { useMyEvents } from '@/hooks/useMyEvents'
import { api, ApiError } from '@/lib/api'
import { formatDate } from '@/lib/format'
import EventPicker from '@/components/events/EventPicker'
import Card from '@/components/common/Card'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

export default function OrganizerAttendeeRegistrations() {
  const { events } = useMyEvents()
  const [eventId, setEventId] = useState('')
  const [registrations, setRegistrations] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (events && events.length > 0 && !eventId) setEventId(events[0]._id)
  }, [events, eventId])

  const load = useCallback(async () => {
    if (!eventId) return
    setError('')
    setRegistrations(null)
    try {
      const { registrations: data } = await api.get(`/events/${eventId}/registrations`)
      setRegistrations(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load registrations')
    }
  }, [eventId])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Attendee registrations</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Everyone registered for this event.</p>
        </div>
        {events && events.length > 0 && <EventPicker events={events} value={eventId} onChange={setEventId} />}
      </div>

      {!events && <LoadingState />}
      {events && events.length === 0 && <EmptyState icon={UserCheck} title="No events yet" />}

      {error && <ErrorState message={error} onRetry={load} />}
      {eventId && registrations === null && !error && <LoadingState />}
      {registrations && registrations.length === 0 && <EmptyState icon={UserCheck} title="No registrations yet" />}

      {registrations && registrations.length > 0 && (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-taupe)]">
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Registered</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((r) => (
                  <tr key={r._id} className="border-t border-hairline">
                    <td className="px-6 py-3.5 font-medium text-[var(--color-ink-charcoal)]">{r.attendee?.name}</td>
                    <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{r.attendee?.email}</td>
                    <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{formatDate(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}

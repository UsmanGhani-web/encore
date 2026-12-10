import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Store } from 'lucide-react'
import { useMyEvents } from '@/hooks/useMyEvents'
import { api, ApiError } from '@/lib/api'
import EventPicker from '@/components/events/EventPicker'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

export default function OrganizerExhibitorManagement() {
  const { events } = useMyEvents()
  const [eventId, setEventId] = useState('')
  const [applications, setApplications] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (events && events.length > 0 && !eventId) setEventId(events[0]._id)
  }, [events, eventId])

  const load = useCallback(async () => {
    if (!eventId) return
    setError('')
    setApplications(null)
    try {
      if (eventId === '__all__') {
        const lists = await Promise.all(
          (events || []).map((e) =>
            api.get(`/events/${e._id}/applications`)
              .then((r) => (r.applications || []).map((a) => ({ ...a, _eventId: e._id, _eventTitle: e.title })))
              .catch(() => [])
          )
        )
        setApplications(lists.flat().filter((a) => a.status === 'approved'))
      } else {
        const { applications: data } = await api.get(`/events/${eventId}/applications`)
        setApplications(data.filter((a) => a.status === 'approved'))
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load exhibitors')
    }
  }, [eventId, events])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Exhibitor management</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Confirmed exhibitors for this event.</p>
        </div>
        {events && events.length > 0 && <EventPicker events={events} value={eventId} onChange={setEventId} includeAll />}
      </div>

      {!events && <LoadingState />}
      {events && events.length === 0 && <EmptyState icon={Store} title="No events yet" />}

      {error && <ErrorState message={error} onRetry={load} />}
      {eventId && applications === null && !error && <LoadingState />}
      {applications && applications.length === 0 && (
        <EmptyState icon={Store} title="No confirmed exhibitors yet" description="Approve applications to see exhibitors here." />
      )}

      {applications && applications.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {applications.map((app) => (
            <Card key={`${app._eventId || eventId}-${app._id}`}>
              <h3 className="font-display text-base font-semibold text-[var(--color-ink-charcoal)]">{app.companyName}</h3>
              <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">{app.exhibitor?.email}</p>
              {app._eventTitle && <p className="mt-1 text-xs text-[var(--color-ink-taupe)]/70">{app._eventTitle}</p>}
              {app.requestedBooth && <Badge tone="info" className="mt-2">Booth {app.requestedBooth.code}</Badge>}
              <Link to={`/organizer/messages?event=${app._eventId || eventId}&exhibitor=${app.exhibitor?._id}`}>
                <Button size="sm" variant="outline" className="mt-3">
                  Message
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

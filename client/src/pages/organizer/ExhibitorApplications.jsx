import { useEffect, useState, useCallback, useRef } from 'react'
import { useMyEvents } from '@/hooks/useMyEvents'
import { api, ApiError } from '@/lib/api'
import { formatDate } from '@/lib/format'
import EventPicker from '@/components/events/EventPicker'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import { Textarea } from '@/components/common/Field'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'
import { ClipboardList } from 'lucide-react'

export default function OrganizerApplications() {
  const { events } = useMyEvents()
  const [eventId, setEventId] = useState('')
  const [applications, setApplications] = useState(null)
  const [error, setError] = useState('')
  const [notesDraft, setNotesDraft] = useState({})
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async (initial = false) => {
    if (!events || events.length === 0) return
    setError('')
    // Only show the loading state on first load — polling refreshes keep
    // the existing list visible instead of flashing a spinner every 30s.
    if (initial) setApplications(null)
    try {
      // Load applications for ALL organizer events, then filter client-side.
      const results = await Promise.all(
        events.map((e) =>
          api.get(`/events/${e._id}/applications`).then((r) => r.applications || []).catch(() => [])
        )
      )
      const merged = results.flat().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      setApplications(merged)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load applications')
    }
  }, [events])

  const didInit = useRef(false)
  useEffect(() => {
    load(!didInit.current)
    didInit.current = true
  }, [load])

  const visibleApplications = eventId
    ? (applications || []).filter((a) => String(a.event?._id ?? a.event) === String(eventId))
    : (applications || [])

  async function review(id, status) {
    setBusyId(id)
    try {
      await api.patch(`/applications/${id}/status`, { status, reviewNotes: notesDraft[id] ?? '' })
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update application')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Exhibitor applications</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Review and respond to exhibitors applying to your events.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {events && events.length > 0 && (
            <>
              <EventPicker events={events} value={eventId} onChange={setEventId} />
              {eventId && (
                <Button size="sm" variant="outline" onClick={() => setEventId('')}>
                  All events
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {!events && <LoadingState />}
      {events && events.length === 0 && (
        <EmptyState icon={ClipboardList} title="No events yet" description="Create an event first — applications will show up here once exhibitors apply." />
      )}

      {applications === null && !error && events && events.length > 0 && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {applications && applications.length === 0 && (
        <EmptyState icon={ClipboardList} title="No applications yet" description="Exhibitors who apply to your events will appear here for review." />
      )}

      {applications && applications.length > 0 && visibleApplications.length === 0 && (
        <EmptyState icon={ClipboardList} title="No applications for this event" description="Pick another event or view all events." />
      )}

      {applications && visibleApplications.length > 0 && (
        <div className="space-y-4">
          {visibleApplications.map((app) => (
            <Card key={app._id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-semibold text-[var(--color-ink-charcoal)]">{app.companyName}</h3>
                  <p className="mt-0.5 text-sm text-[var(--color-ink-taupe)]">
                    {app.exhibitor?.email} · Applied {formatDate(app.createdAt)}
                    {app.requestedBooth && ` · Requested booth ${app.requestedBooth.code}`}
                  </p>
                  {app.message && <p className="mt-2 max-w-xl text-sm text-[var(--color-ink-charcoal)]/80">{app.message}</p>}
                </div>
                <Badge tone={app.status}>{app.status[0].toUpperCase() + app.status.slice(1)}</Badge>
              </div>

              {app.status === 'pending' && (
                <div className="mt-4 space-y-3 border-t border-hairline pt-4">
                  <Textarea
                    rows={2}
                    placeholder="Optional note to the exhibitor"
                    value={notesDraft[app._id] ?? ''}
                    onChange={(e) => setNotesDraft((d) => ({ ...d, [app._id]: e.target.value }))}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" loading={busyId === app._id} onClick={() => review(app._id, 'approved')}>
                      Approve
                    </Button>
                    <Button size="sm" variant="destructive" loading={busyId === app._id} onClick={() => review(app._id, 'rejected')}>
                      Reject
                    </Button>
                  </div>
                </div>
              )}
              {app.status !== 'pending' && app.reviewNotes && (
                <p className="mt-3 border-t border-hairline pt-3 text-sm text-[var(--color-ink-taupe)]">Note: {app.reviewNotes}</p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

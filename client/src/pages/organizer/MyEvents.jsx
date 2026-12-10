import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, CalendarDays, AlertTriangle, Pencil, ListOrdered } from 'lucide-react'
import { useMyEvents } from '@/hooks/useMyEvents'
import { api, ApiError } from '@/lib/api'
import { formatDateRange } from '@/lib/format'
import { useToast } from '@/components/common/Toaster'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import Badge from '@/components/common/Badge'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'
import EventEditDialog from '@/components/organizer/EventEditDialog'
import WaitlistManager from '@/components/organizer/WaitlistManager'

const statusTone = { draft: 'neutral', published: 'approved', cancelled: 'rejected', completed: 'info' }

export default function OrganizerMyEvents() {
  const toast = useToast()
  const { events, error, reload } = useMyEvents({ pollInterval: 30000, enablePolling: true })
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')
  const [confirmCancelEvent, setConfirmCancelEvent] = useState(null)
  const [editingEvent, setEditingEvent] = useState(null)
  const [waitlistEvent, setWaitlistEvent] = useState(null)

  async function setStatus(id, status) {
    setBusyId(id)
    setActionError('')
    try {
      await api.patch(`/events/${id}`, { status })
      if (status === 'cancelled') {
        toast?.success?.('Event cancelled. 100% full refunds and notifications have been dispatched to all registered attendees.', {
          title: 'Event Cancelled & Attendees Refunded',
        })
      } else {
        toast?.success?.(`Event marked as ${status}.`)
      }
      setConfirmCancelEvent(null)
      await reload()
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not update event'
      setActionError(msg)
      toast?.error?.(msg)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">My events</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Everything you're organizing on Encore. Updates in real-time.</p>
        </div>
        <Link to="/organizer/events/new">
          <Button>
            <Plus className="h-4 w-4" strokeWidth={2} /> Create event
          </Button>
        </Link>
      </div>

      {actionError && <p className="text-sm font-medium text-[var(--color-status-rejected)]">{actionError}</p>}

      {events === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {events && events.length === 0 && (
        <EmptyState icon={CalendarDays} title="No events yet" description="Create your first event to start accepting exhibitors and attendees." />
      )}

      {events && events.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {events.map((event) => (
            <Card key={event._id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Badge tone={statusTone[event.status]}>{event.status[0].toUpperCase() + event.status.slice(1)}</Badge>
                  <h3 className="mt-2 font-display text-lg font-semibold text-[var(--color-ink-charcoal)]">{event.title}</h3>
                  <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">{formatDateRange(event.startDate, event.endDate)}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {event.status === 'draft' && (
                  <Button size="sm" loading={busyId === event._id} onClick={() => setStatus(event._id, 'published')}>
                    Publish
                  </Button>
                )}
                {event.status === 'published' && (
                  <Link to={`/events/${event._id}`} target="_blank" rel="noreferrer">
                    <Button size="sm" variant="outline">
                      View public page
                    </Button>
                  </Link>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditingEvent(event)}
                >
                  <Pencil className="h-4 w-4" strokeWidth={2} /> Edit
                </Button>
                {(event.isInviteOnly || (event.waitlistEntries?.length > 0)) && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setWaitlistEvent(event)}
                  >
                    <ListOrdered className="h-4 w-4" strokeWidth={2} />
                    Waitlist{event.waitlistEntries?.length > 0 ? ` (${event.waitlistEntries.length})` : ''}
                  </Button>
                )}
                {event.status !== 'cancelled' && event.status !== 'completed' && (
                  <Button
                    size="sm"
                    variant="text"
                    loading={busyId === event._id}
                    onClick={() => setConfirmCancelEvent(event)}
                  >
                    Cancel event
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Confirmation modal for Organizer Event Cancellation */}
      {confirmCancelEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => !busyId && setConfirmCancelEvent(null)}
          />
          <div className="relative w-full max-w-md rounded-2xl border border-[var(--color-hairline)] bg-[var(--color-surface-raised)] p-6 shadow-2xl">
            <div className="flex items-center gap-3 border-b border-[var(--color-hairline)] pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[var(--color-ink-charcoal)]">Cancel Event?</h3>
                <p className="text-xs text-[var(--color-ink-taupe)]">{confirmCancelEvent.title}</p>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-[var(--color-ink-taupe)]">
              <p>Are you sure you want to cancel this event?</p>
              <div className="rounded-xl border border-[var(--color-hairline)] bg-[var(--color-surface-sunken)] p-3.5 space-y-2">
                <p className="font-bold text-[var(--color-ink-charcoal)]">Automated Refund & Notification Action:</p>
                <p className="text-[11px] text-[var(--color-status-approved)] font-semibold">
                  ✓ 100% full refunds will be automatically calculated and issued to all paid attendees.
                </p>
                <p className="text-[11px] text-[var(--color-ink-taupe)]">
                  ✓ Formal event cancellation notification emails will be dispatched to all registered attendees.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <Button
                variant="outline"
                size="sm"
                disabled={Boolean(busyId)}
                onClick={() => setConfirmCancelEvent(null)}
              >
                Never mind
              </Button>
              <Button
                variant="danger"
                size="sm"
                loading={busyId === confirmCancelEvent._id}
                onClick={() => setStatus(confirmCancelEvent._id, 'cancelled')}
              >
                Confirm Cancellation & Issue 100% Refunds
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Waitlist approve/decline manager */}
      {waitlistEvent && (
        <WaitlistManager event={waitlistEvent} onClose={() => setWaitlistEvent(null)} />
      )}

      {/* Event Edit Dialog */}
      {editingEvent && (
        <EventEditDialog
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onSave={async (updatedData, coverFile) => {
            setBusyId(editingEvent._id)
            try {
              await api.patch(`/events/${editingEvent._id}`, updatedData)
              if (coverFile) {
                try {
                  await api.upload(`/events/${editingEvent._id}/cover`, coverFile)
                } catch {
                  toast?.error?.('Event details saved, but the cover image could not be uploaded.')
                }
              }
              toast?.success?.('Event updated successfully')
              await reload()
              setEditingEvent(null)
            } catch (err) {
              const msg = err instanceof ApiError ? err.message : 'Could not update event'
              toast?.error?.(msg)
            } finally {
              setBusyId(null)
            }
          }}
        />
      )}
    </div>
  )
}

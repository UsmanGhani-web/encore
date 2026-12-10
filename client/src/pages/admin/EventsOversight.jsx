import { useEffect, useState } from 'react'
import { CalendarDays, RefreshCw } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDateRange } from '@/lib/format'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

const statusTone = { draft: 'neutral', published: 'approved', cancelled: 'rejected', completed: 'info' }

export default function AdminEvents() {
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')

  async function load() {
    setError('')
    try {
      const { events: data } = await api.get('/admin/events')
      setEvents(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load events')
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Event oversight</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Every event across all organizers, including suspended accounts.</p>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white/70 hover:bg-white/[0.08] transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {events === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {events && events.length === 0 && <EmptyState icon={CalendarDays} title="No events yet" />}

      {events && events.length > 0 && (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-taupe)] border-b border-hairline bg-[var(--color-surface-sunken)]/60">
                  <th className="px-6 py-3">Event</th>
                  <th className="px-6 py-3">Organizer</th>
                  <th className="px-6 py-3">Organizer Status</th>
                  <th className="px-6 py-3">Dates</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev) => {
                  const orgSuspended = ev.organizer?.accountStatus === 'suspended' || ev.organizer?.organizerStatus === 'suspended'
                  return (
                    <tr key={ev._id} className="border-t border-hairline hover:bg-[var(--color-bronze-100)]/20 transition-colors">
                      <td className="px-6 py-3.5 font-medium text-[var(--color-ink-charcoal)]">{ev.title}</td>
                      <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">
                        <div>
                          <p className="font-medium">{ev.organizer?.companyName ?? ev.organizer?.name ?? '—'}</p>
                          <p className="text-xs opacity-60">{ev.organizer?.email ?? ''}</p>
                        </div>
                      </td>
                      <td className="px-6 py-3.5">
                        {orgSuspended ? (
                          <Badge tone="rejected">Suspended</Badge>
                        ) : (
                          <Badge tone="approved">Active</Badge>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{formatDateRange(ev.startDate, ev.endDate)}</td>
                      <td className="px-6 py-3.5">
                        <div className="flex flex-col gap-1">
                          <Badge tone={statusTone[ev.status]}>{ev.status[0].toUpperCase() + ev.status.slice(1)}</Badge>
                          {orgSuspended && ev.status === 'published' && (
                            <span className="text-[10px] text-amber-400">Hidden from public</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}

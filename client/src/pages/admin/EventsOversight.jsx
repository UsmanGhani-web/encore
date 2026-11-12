import { useEffect, useState } from 'react'
import { CalendarDays } from 'lucide-react'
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
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Event oversight</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Every event across all organizers.</p>
      </div>

      {events === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {events && events.length === 0 && <EmptyState icon={CalendarDays} title="No events yet" />}

      {events && events.length > 0 && (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-taupe)]">
                  <th className="px-6 py-3">Event</th>
                  <th className="px-6 py-3">Organizer</th>
                  <th className="px-6 py-3">Dates</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev._id} className="border-t border-hairline">
                    <td className="px-6 py-3.5 font-medium text-[var(--color-ink-charcoal)]">{ev.title}</td>
                    <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{ev.organizer?.companyName ?? ev.organizer?.name}</td>
                    <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{formatDateRange(ev.startDate, ev.endDate)}</td>
                    <td className="px-6 py-3.5">
                      <Badge tone={statusTone[ev.status]}>{ev.status[0].toUpperCase() + ev.status.slice(1)}</Badge>
                    </td>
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

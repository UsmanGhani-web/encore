import { useEffect, useState } from 'react'
import { CalendarClock } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

export default function AdminScheduleOversight() {
  const [sessions, setSessions] = useState(null)
  const [error, setError] = useState('')

  async function load() {
    setError('')
    try {
      const { sessions: data } = await api.get('/admin/sessions')
      setSessions(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load sessions')
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Schedule oversight</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Every session scheduled across all events.</p>
      </div>

      {sessions === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {sessions && sessions.length === 0 && <EmptyState icon={CalendarClock} title="No sessions yet" />}

      {sessions && sessions.length > 0 && (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-taupe)]">
                  <th className="px-6 py-3">Session</th>
                  <th className="px-6 py-3">Event</th>
                  <th className="px-6 py-3">When</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s._id} className="border-t border-hairline">
                    <td className="px-6 py-3.5 font-medium text-[var(--color-ink-charcoal)]">{s.title}</td>
                    <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{s.event?.title}</td>
                    <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{formatDateTime(s.startTime)}</td>
                    <td className="px-6 py-3.5">
                      <Badge tone={s.status === 'scheduled' ? 'approved' : 'rejected'}>
                        {s.status === 'scheduled' ? 'Scheduled' : 'Cancelled'}
                      </Badge>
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

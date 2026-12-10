import { useEffect, useState } from 'react'
import { CalendarClock, RefreshCw } from 'lucide-react'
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Schedule oversight</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Every session scheduled across all events, with speaker and status info.</p>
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

      {sessions === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {sessions && sessions.length === 0 && <EmptyState icon={CalendarClock} title="No sessions yet" />}

      {sessions && sessions.length > 0 && (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-taupe)] border-b border-hairline bg-[var(--color-surface-sunken)]/60">
                  <th className="px-6 py-3">Session</th>
                  <th className="px-6 py-3">Speaker</th>
                  <th className="px-6 py-3">Event</th>
                  <th className="px-6 py-3">When</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => {
                  const now = new Date()
                  const startTime = s.startTime ? new Date(s.startTime) : null
                  const endTime = s.endTime ? new Date(s.endTime) : null
                  
                  // Determine live status
                  let liveStatus = s.status
                  if (s.status === 'scheduled' && startTime && endTime) {
                    if (now >= startTime && now <= endTime) {
                      liveStatus = 'live'
                    } else if (now > endTime) {
                      liveStatus = 'completed'
                    }
                  }
                  
                  const statusBadge = {
                    live: { tone: 'approved', label: '🔴 Live' },
                    completed: { tone: 'info', label: 'Completed' },
                    scheduled: { tone: 'approved', label: 'Scheduled' },
                    cancelled: { tone: 'rejected', label: 'Cancelled' },
                  }[liveStatus] || { tone: 'neutral', label: liveStatus }

                  return (
                    <tr key={s._id} className="border-t border-hairline hover:bg-[var(--color-bronze-100)]/20 transition-colors">
                      <td className="px-6 py-3.5">
                        <p className="font-medium text-[var(--color-ink-charcoal)]">{s.title}</p>
                        {s.location && <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">📍 {s.location}</p>}
                      </td>
                      <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">
                        {s.speakerName ? (
                          <div>
                            <p className="font-medium">{s.speakerName}</p>
                            {s.speakerTitle && <p className="text-xs opacity-60">{s.speakerTitle}</p>}
                          </div>
                        ) : '—'}
                      </td>
                      <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{s.event?.title ?? '—'}</td>
                      <td className="px-6 py-3.5 text-[var(--color-ink-taupe)] text-xs">{startTime ? formatDateTime(s.startTime) : '—'}</td>
                      <td className="px-6 py-3.5">
                        <Badge tone={statusBadge.tone}>{statusBadge.label}</Badge>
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

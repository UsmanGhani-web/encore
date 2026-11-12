import { useEffect, useState } from 'react'
import { ScrollText } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import Card from '@/components/common/Card'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

export default function AdminAuditLogs() {
  const [logs, setLogs] = useState(null)
  const [error, setError] = useState('')

  async function load() {
    setError('')
    try {
      const { logs: data } = await api.get('/admin/audit-logs')
      setLogs(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load audit logs')
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Audit logs</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">A record of sensitive administrative and organizer actions.</p>
      </div>

      {logs === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {logs && logs.length === 0 && <EmptyState icon={ScrollText} title="No activity logged yet" />}

      {logs && logs.length > 0 && (
        <Card padded={false}>
          <ul>
            {logs.map((log) => (
              <li key={log._id} className="flex items-start justify-between gap-4 border-t border-hairline px-5 py-4 first:border-t-0 sm:px-6">
                <div>
                  <p className="text-sm font-medium text-[var(--color-ink-charcoal)]">{log.action.replace(/\./g, ' · ')}</p>
                  <p className="text-xs text-[var(--color-ink-taupe)]">
                    {log.entityType} · {log.actor?.name ?? 'System'} ({log.actor?.role})
                  </p>
                </div>
                <span className="shrink-0 text-xs text-[var(--color-ink-taupe)]">{formatDateTime(log.createdAt)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}

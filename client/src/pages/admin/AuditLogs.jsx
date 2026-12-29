import { useEffect, useState } from 'react'
import { ScrollText, RefreshCw, AlertTriangle } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import { LoadingState, ErrorState, EmptyState, InlineSpinner } from '@/components/common/AsyncState'
import { useToast } from '@/components/common/Toaster'

export default function AdminAuditLogs() {
  const toast = useToast()
  const [logs, setLogs] = useState(null)
  const [error, setError] = useState('')
  const [isRefreshing, setIsRefreshing] = useState(false)

  async function load({ silent = false, force = false } = {}) {
    if (silent) {
      setIsRefreshing(true)
    } else {
      setError('')
    }
    try {
      const { logs: data } = await api.get(force ? '/admin/audit-logs?refresh=1' : '/admin/audit-logs')
      setLogs(data)
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not load audit logs'
      if (silent) {
        toast.error(msg, { title: 'Refresh Failed' })
      } else {
        setError(msg)
      }
    } finally {
      if (silent) setIsRefreshing(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">Audit logs</h2>
          <p className="mt-1 text-sm text-white/60">Administrative actions, system errors, and page crash reports.</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => load({ silent: Boolean(logs), force: true })}
          disabled={isRefreshing}
          className="gap-2"
        >
          {isRefreshing ? <InlineSpinner size="sm" /> : <RefreshCw className="h-3.5 w-3.5" />}
          {isRefreshing ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {logs === null && !error && <LoadingState />}
      {error && !logs && <ErrorState message={error} onRetry={load} />}
      {logs && logs.length === 0 && <EmptyState icon={ScrollText} title="No activity logged yet" />}

      {logs && logs.length > 0 && (
        <Card padded={false}>
          <ul>
            {logs.map((log) => {
              const isError = log.action === 'server.error' || log.action === 'client.error'
              const actorLabel = log.actor?.name
                ? `${log.actor.name}${log.actor.role ? ` (${log.actor.role})` : ''}`
                : 'System'
              const errorDetail = isError ? log.metadata?.message : null
              const errorTarget = isError ? log.metadata?.path || log.metadata?.url : null

              return (
                <li
                  key={log._id}
                  className="flex items-start justify-between gap-4 border-t border-white/[0.06] px-5 py-4 first:border-t-0 sm:px-6"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {isError && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-300">
                          <AlertTriangle className="h-3 w-3" />
                          Error
                        </span>
                      )}
                      <p className="text-sm font-medium text-white">{log.action.replace(/\./g, ' · ')}</p>
                    </div>
                    <p className="text-xs text-white/55">
                      {log.entityType} · {actorLabel}
                    </p>
                    {errorDetail && (
                      <p className="break-words text-xs text-red-300/90">
                        {errorTarget ? `[${errorTarget}] ` : ''}
                        {errorDetail}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-white/45">{formatDateTime(log.createdAt)}</span>
                </li>
              )
            })}
          </ul>
        </Card>
      )}
    </div>
  )
}

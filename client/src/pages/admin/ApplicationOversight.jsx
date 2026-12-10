import { useEffect, useState } from 'react'
import { ClipboardList, RefreshCw } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDate } from '@/lib/format'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

const appStatusTone = { pending: 'pending', approved: 'approved', rejected: 'rejected', cancelled: 'neutral' }

export default function AdminApplicationOversight() {
  const [applications, setApplications] = useState(null)
  const [error, setError] = useState('')

  async function load() {
    setError('')
    try {
      const { applications: data } = await api.get('/admin/applications')
      setApplications(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load applications')
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Application oversight</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Every exhibitor application across all events.</p>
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

      {applications === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {applications && applications.length === 0 && <EmptyState icon={ClipboardList} title="No applications yet" />}

      {applications && applications.length > 0 && (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-taupe)] border-b border-hairline bg-[var(--color-surface-sunken)]/60">
                  <th className="px-6 py-3">Company</th>
                  <th className="px-6 py-3">Exhibitor</th>
                  <th className="px-6 py-3">Event</th>
                  <th className="px-6 py-3">Submitted</th>
                  <th className="px-6 py-3">Payment</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((a) => {
                  const exhibitorSuspended = a.exhibitor?.accountStatus === 'suspended'
                  return (
                    <tr key={a._id} className="border-t border-hairline hover:bg-[var(--color-bronze-100)]/20 transition-colors">
                      <td className="px-6 py-3.5 font-medium text-[var(--color-ink-charcoal)]">{a.companyName}</td>
                      <td className="px-6 py-3.5">
                        <div>
                          <p className="text-[var(--color-ink-taupe)]">{a.exhibitor?.name ?? '—'}</p>
                          {exhibitorSuspended && (
                            <span className="inline-block mt-0.5 text-[10px] text-rose-400 font-medium">Account suspended</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{a.event?.title ?? '—'}</td>
                      <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{formatDate(a.createdAt)}</td>
                      <td className="px-6 py-3.5">
                        <span className={`text-xs font-medium capitalize ${
                          a.paymentStatus === 'paid' ? 'text-emerald-400' :
                          a.paymentStatus === 'pending' ? 'text-amber-400' : 'text-white/50'
                        }`}>{a.paymentStatus || 'unpaid'}</span>
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge tone={appStatusTone[a.status] || 'neutral'}>
                          {a.status[0].toUpperCase() + a.status.slice(1)}
                        </Badge>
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

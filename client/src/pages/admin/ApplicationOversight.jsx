import { useEffect, useState } from 'react'
import { ClipboardList } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDate } from '@/lib/format'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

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
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Application oversight</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Every exhibitor application across all events.</p>
      </div>

      {applications === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {applications && applications.length === 0 && <EmptyState icon={ClipboardList} title="No applications yet" />}

      {applications && applications.length > 0 && (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-taupe)]">
                  <th className="px-6 py-3">Company</th>
                  <th className="px-6 py-3">Event</th>
                  <th className="px-6 py-3">Submitted</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((a) => (
                  <tr key={a._id} className="border-t border-hairline">
                    <td className="px-6 py-3.5 font-medium text-[var(--color-ink-charcoal)]">{a.companyName}</td>
                    <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{a.event?.title}</td>
                    <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{formatDate(a.createdAt)}</td>
                    <td className="px-6 py-3.5">
                      <Badge tone={a.status}>{a.status[0].toUpperCase() + a.status.slice(1)}</Badge>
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

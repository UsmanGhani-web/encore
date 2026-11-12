import { useEffect, useState } from 'react'
import { MapPinned } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

const statusTone = { available: 'approved', pending: 'pending', assigned: 'info' }

export default function AdminBoothOversight() {
  const [booths, setBooths] = useState(null)
  const [error, setError] = useState('')

  async function load() {
    setError('')
    try {
      const { booths: data } = await api.get('/admin/booths')
      setBooths(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load booths')
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Booth oversight</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Every booth across all events.</p>
      </div>

      {booths === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {booths && booths.length === 0 && <EmptyState icon={MapPinned} title="No booths yet" />}

      {booths && booths.length > 0 && (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-taupe)]">
                  <th className="px-6 py-3">Booth</th>
                  <th className="px-6 py-3">Event</th>
                  <th className="px-6 py-3">Assigned to</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {booths.map((b) => (
                  <tr key={b._id} className="border-t border-hairline">
                    <td className="px-6 py-3.5 font-medium text-[var(--color-ink-charcoal)]">{b.code}</td>
                    <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{b.event?.title}</td>
                    <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">
                      {b.assignedExhibitor?.companyName ?? b.assignedExhibitor?.name ?? '—'}
                    </td>
                    <td className="px-6 py-3.5">
                      <Badge tone={statusTone[b.status]}>{b.status[0].toUpperCase() + b.status.slice(1)}</Badge>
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

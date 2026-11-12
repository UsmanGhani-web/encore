import { useEffect, useState } from 'react'
import { Store } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import Card from '@/components/common/Card'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

export default function AdminExhibitorDirectory() {
  const [exhibitors, setExhibitors] = useState(null)
  const [error, setError] = useState('')

  async function load() {
    setError('')
    try {
      const { exhibitors: data } = await api.get('/exhibitors')
      setExhibitors(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load exhibitors')
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Exhibitor directory</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Every exhibitor company registered on the platform.</p>
      </div>

      {exhibitors === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {exhibitors && exhibitors.length === 0 && <EmptyState icon={Store} title="No exhibitors yet" />}

      {exhibitors && exhibitors.length > 0 && (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-taupe)]">
                  <th className="px-6 py-3">Company</th>
                  <th className="px-6 py-3">Contact</th>
                  <th className="px-6 py-3">Categories</th>
                </tr>
              </thead>
              <tbody>
                {exhibitors.map((ex) => (
                  <tr key={ex._id} className="border-t border-hairline">
                    <td className="px-6 py-3.5 font-medium text-[var(--color-ink-charcoal)]">{ex.companyName}</td>
                    <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{ex.user?.email}</td>
                    <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{(ex.categories ?? []).join(', ') || '—'}</td>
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

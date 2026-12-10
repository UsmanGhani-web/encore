import { useEffect, useState } from 'react'
import { Store, RefreshCw } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

export default function AdminExhibitorDirectory() {
  const [exhibitors, setExhibitors] = useState(null)
  const [error, setError] = useState('')

  async function load() {
    setError('')
    try {
      // Fetch ALL users who are exhibitors directly for admin overview
      const { users } = await api.get('/admin/users?role=exhibitor')
      // Also fetch exhibitor profiles for company info
      const { exhibitors: profiles } = await api.get('/exhibitors').catch(() => ({ exhibitors: [] }))
      
      // Merge: for each exhibitor user, find their profile
      const merged = (users || []).map((u) => {
        const profile = profiles.find((p) => p.user?._id === u._id || p.user === u._id)
        return { ...u, profile }
      })
      setExhibitors(merged)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load exhibitors')
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Exhibitor directory</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">
            Every exhibitor company registered on the platform, including account status.
          </p>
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

      {exhibitors === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {exhibitors && exhibitors.length === 0 && <EmptyState icon={Store} title="No exhibitors yet" />}

      {exhibitors && exhibitors.length > 0 && (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-taupe)] border-b border-hairline bg-[var(--color-surface-sunken)]/60">
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Company</th>
                  <th className="px-6 py-3">Categories</th>
                  <th className="px-6 py-3">Account Status</th>
                  <th className="px-6 py-3">Joined</th>
                </tr>
              </thead>
              <tbody>
                {exhibitors.map((ex) => (
                  <tr key={ex._id} className="border-t border-hairline hover:bg-[var(--color-bronze-100)]/20 transition-colors">
                    <td className="px-6 py-3.5 font-medium text-[var(--color-ink-charcoal)]">{ex.name || '—'}</td>
                    <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{ex.email}</td>
                    <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">{ex.profile?.companyName || '—'}</td>
                    <td className="px-6 py-3.5 text-[var(--color-ink-taupe)]">
                      {(ex.profile?.categories ?? []).join(', ') || '—'}
                    </td>
                    <td className="px-6 py-3.5">
                      <Badge tone={ex.accountStatus === 'active' ? 'approved' : 'rejected'}>
                        {ex.accountStatus === 'active' ? 'Active' : 'Suspended'}
                      </Badge>
                    </td>
                    <td className="px-6 py-3.5 text-[var(--color-ink-taupe)] text-xs">
                      {ex.createdAt ? new Date(ex.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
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

import { useEffect, useState } from 'react'
import { Store } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import Card from '@/components/common/Card'
import { Input } from '@/components/common/Field'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

export default function AttendeeExhibitors() {
  const [exhibitors, setExhibitors] = useState(null)
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')

  async function load(q) {
    setError('')
    try {
      const { exhibitors: data } = await api.get(`/exhibitors${q ? `?q=${encodeURIComponent(q)}` : ''}`)
      setExhibitors(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load exhibitors')
    }
  }

  useEffect(() => {
    load('')
  }, [])

  function onSearch(e) {
    e.preventDefault()
    load(query)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Explore exhibitors</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Search companies exhibiting across Encore events.</p>
      </div>

      <form onSubmit={onSearch} className="max-w-sm">
        <Input placeholder="Search by name or category" value={query} onChange={(e) => setQuery(e.target.value)} />
      </form>

      {exhibitors === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={() => load(query)} />}
      {exhibitors && exhibitors.length === 0 && <EmptyState icon={Store} title="No exhibitors found" />}

      {exhibitors && exhibitors.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exhibitors.map((ex) => (
            <Card key={ex._id}>
              <h3 className="font-display text-base font-semibold text-[var(--color-ink-charcoal)]">{ex.companyName}</h3>
              {ex.categories?.length > 0 && <p className="mt-1 text-xs text-[var(--color-ink-taupe)]">{ex.categories.join(', ')}</p>}
              {ex.description && <p className="mt-2 line-clamp-3 text-sm text-[var(--color-ink-charcoal)]/80">{ex.description}</p>}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

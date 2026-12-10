import { useEffect, useState } from 'react'
import { LifeBuoy, Trash2, Search, Filter, CheckCircle2, AlertCircle } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { timeAgo } from '@/lib/format'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import { Select, Textarea, Input } from '@/components/common/Field'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

const statusTone = { open: 'pending', in_progress: 'info', resolved: 'approved' }

export default function AdminFeedback() {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [drafts, setDrafts] = useState({})
  const [busyId, setBusyId] = useState(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [successToast, setSuccessToast] = useState('')

  async function load() {
    setError('')
    try {
      const { feedback } = await api.get('/feedback')
      setItems(feedback)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load requests')
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function respond(id) {
    setBusyId(id)
    try {
      const draft = drafts[id] ?? {}
      await api.patch(`/feedback/${id}`, { status: draft.status ?? 'in_progress', response: draft.response ?? '' })
      setSuccessToast('Response saved and user notified successfully')
      setTimeout(() => setSuccessToast(''), 2000)
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update request')
    } finally {
      setBusyId(null)
    }
  }

  async function deleteItem(id) {
    if (!window.confirm('Are you sure you want to delete this feedback inquiry?')) return
    setBusyId(id)
    try {
      await api.delete(`/feedback/${id}`)
      setItems((prev) => prev.filter((item) => item._id !== id))
      setSuccessToast('Feedback inquiry removed')
      setTimeout(() => setSuccessToast(''), 2000)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete request')
    } finally {
      setBusyId(null)
    }
  }

  const filteredItems = (items || []).filter((f) => {
    if (statusFilter !== 'all' && f.status !== statusFilter) return false
    if (categoryFilter !== 'all' && f.category !== categoryFilter) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      const matchSub = (f.subject || '').toLowerCase().includes(q)
      const matchMsg = (f.message || '').toLowerCase().includes(q)
      const matchUser = (f.submittedBy?.name || f.name || '').toLowerCase().includes(q)
      if (!matchSub && !matchMsg && !matchUser) return false
    }
    return true
  })

  const openCount = (items || []).filter((f) => f.status === 'open').length
  const progressCount = (items || []).filter((f) => f.status === 'in_progress').length
  const resolvedCount = (items || []).filter((f) => f.status === 'resolved').length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Feedback & Support</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Inquiries submitted across attendees, exhibitors, and organizers.</p>
        </div>
      </div>

      {successToast && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-sm text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Overview Stat Badges */}
      {items && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-hairline bg-[var(--color-surface-sunken)]/50 p-4">
            <p className="text-xs text-[var(--color-ink-taupe)]">Total Inquiries</p>
            <p className="text-xl font-bold text-[var(--color-ink-charcoal)]">{items.length}</p>
          </div>
          <div className="rounded-xl border border-hairline bg-[var(--color-surface-sunken)]/50 p-4">
            <p className="text-xs text-[var(--color-ink-taupe)]">Open</p>
            <p className="text-xl font-bold text-amber-400">{openCount}</p>
          </div>
          <div className="rounded-xl border border-hairline bg-[var(--color-surface-sunken)]/50 p-4">
            <p className="text-xs text-[var(--color-ink-taupe)]">In Progress</p>
            <p className="text-xl font-bold text-sky-400">{progressCount}</p>
          </div>
          <div className="rounded-xl border border-hairline bg-[var(--color-surface-sunken)]/50 p-4">
            <p className="text-xs text-[var(--color-ink-taupe)]">Resolved</p>
            <p className="text-xl font-bold text-emerald-400">{resolvedCount}</p>
          </div>
        </div>
      )}

      {/* Filters & Search */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-taupe)]" />
          <Input
            className="pl-9"
            placeholder="Search subject, message, or sender..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select className="w-36" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="resolved">Resolved</option>
        </Select>
        <Select className="w-40" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="all">All categories</option>
          <option value="general">General</option>
          <option value="bug">Bug report</option>
          <option value="billing">Billing</option>
          <option value="feature-request">Feature request</option>
        </Select>
      </div>

      {items === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {items && filteredItems.length === 0 && <EmptyState icon={LifeBuoy} title="No matching requests found" />}

      {items && filteredItems.length > 0 && (
        <div className="space-y-4">
          {filteredItems.map((f) => (
            <Card key={f._id}>
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium uppercase tracking-wider text-[#DF9638] bg-[#DF9638]/10 px-2 py-0.5 rounded">
                      {f.category || 'general'}
                    </span>
                    <p className="text-sm font-semibold text-[var(--color-ink-charcoal)]">{f.subject}</p>
                  </div>
                  <p className="text-xs text-[var(--color-ink-taupe)]">
                    {f.submittedBy?.name || f.name || 'Anonymous'} ({f.submittedBy?.role || 'Guest'}) · {f.submittedBy?.email || f.email} · {timeAgo(f.createdAt)}
                  </p>
                  <p className="mt-2 text-sm text-[var(--color-ink-charcoal)]/85 whitespace-pre-wrap">{f.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge tone={statusTone[f.status]}>{f.status.replace('_', ' ')}</Badge>
                  <button
                    onClick={() => deleteItem(f._id)}
                    title="Delete inquiry"
                    className="p-1.5 text-[var(--color-ink-taupe)] opacity-60 hover:opacity-100 hover:text-rose-400 transition-opacity"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3 border-t border-hairline pt-4">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="text-xs text-[var(--color-ink-taupe)] font-medium">Update Status:</label>
                  <Select
                    className="w-40"
                    value={drafts[f._id]?.status ?? f.status}
                    onChange={(e) => setDrafts((d) => ({ ...d, [f._id]: { ...d[f._id], status: e.target.value } }))}
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In progress</option>
                    <option value="resolved">Resolved</option>
                  </Select>
                </div>
                <Textarea
                  rows={2}
                  placeholder="Official response sent directly to the requester..."
                  defaultValue={f.response}
                  onChange={(e) => setDrafts((d) => ({ ...d, [f._id]: { ...d[f._id], response: e.target.value } }))}
                />
                <Button size="sm" loading={busyId === f._id} onClick={() => respond(f._id)}>
                  Save & Notify Requester
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

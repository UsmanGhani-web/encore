import { useEffect, useState } from 'react'
import { LifeBuoy } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { timeAgo } from '@/lib/format'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import { Select, Textarea } from '@/components/common/Field'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

const statusTone = { open: 'pending', in_progress: 'info', resolved: 'approved' }

export default function AdminFeedback() {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [drafts, setDrafts] = useState({})
  const [busyId, setBusyId] = useState(null)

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
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update request')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Feedback & support</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Requests submitted by organizers, exhibitors and attendees.</p>
      </div>

      {items === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {items && items.length === 0 && <EmptyState icon={LifeBuoy} title="No requests yet" />}

      {items && items.length > 0 && (
        <div className="space-y-4">
          {items.map((f) => (
            <Card key={f._id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[var(--color-ink-charcoal)]">{f.subject}</p>
                  <p className="mt-0.5 text-xs text-[var(--color-ink-taupe)]">
                    {f.submittedBy?.name} ({f.submittedBy?.role}) · {timeAgo(f.createdAt)}
                  </p>
                  <p className="mt-2 text-sm text-[var(--color-ink-charcoal)]/85">{f.message}</p>
                </div>
                <Badge tone={statusTone[f.status]}>{f.status.replace('_', ' ')}</Badge>
              </div>

              <div className="mt-4 space-y-3 border-t border-hairline pt-4">
                <div className="flex flex-wrap items-center gap-3">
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
                  placeholder="Response to the requester"
                  defaultValue={f.response}
                  onChange={(e) => setDrafts((d) => ({ ...d, [f._id]: { ...d[f._id], response: e.target.value } }))}
                />
                <Button size="sm" loading={busyId === f._id} onClick={() => respond(f._id)}>
                  Save response
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

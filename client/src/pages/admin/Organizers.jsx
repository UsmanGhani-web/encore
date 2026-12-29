import { useEffect, useState } from 'react'
import { Building2 } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDate } from '@/lib/format'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'
import { useToast } from '@/components/common/Toaster'

const statusTone = { pending: 'pending', approved: 'approved', suspended: 'rejected' }

export default function AdminOrganizers() {
  const toast = useToast()
  const [organizers, setOrganizers] = useState(null)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  async function load() {
    setError('')
    try {
      const { users } = await api.get('/admin/users?role=organizer')
      setOrganizers(users)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load organizers')
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function setStatus(id, organizerStatus) {
    setBusyId(id)
    try {
      await api.patch(`/admin/users/${id}/organizer-status`, { organizerStatus })
      toast.success(`Organizer ${organizerStatus} successfully.`, {
        title: organizerStatus === 'approved' ? 'Organizer Approved' : 'Organizer Updated',
      })
      await load()
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not update organizer'
      toast.error(msg, { title: 'Update Failed' })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Organizer management</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Approve organizers before they can publish events.</p>
      </div>

      {organizers === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {organizers && organizers.length === 0 && <EmptyState icon={Building2} title="No organizer accounts yet" />}

      {organizers && organizers.length > 0 && (
        <div className="space-y-3">
          {organizers.map((org) => (
            <Card key={org._id}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-semibold text-[var(--color-ink-charcoal)]">{org.name}</h3>
                  <p className="mt-0.5 text-sm text-[var(--color-ink-taupe)]">
                    {org.email} · Joined {formatDate(org.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge tone={statusTone[org.organizerStatus]}>
                    {org.organizerStatus[0].toUpperCase() + org.organizerStatus.slice(1)}
                  </Badge>
                  {org.organizerStatus !== 'approved' && (
                    <Button size="sm" loading={busyId === org._id} onClick={() => setStatus(org._id, 'approved')}>
                      Approve
                    </Button>
                  )}
                  {org.organizerStatus !== 'suspended' && (
                    <Button size="sm" variant="text" loading={busyId === org._id} onClick={() => setStatus(org._id, 'suspended')}>
                      Suspend
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Users as UsersIcon } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDate } from '@/lib/format'
import PageHeader from '@/components/common/PageHeader'
import Table from '@/components/common/Table'
import FilterBar from '@/components/common/FilterBar'
import Pagination from '@/components/common/Pagination'
import Avatar from '@/components/common/Avatar'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import Tooltip from '@/components/common/Tooltip'
import { ErrorState, EmptyState } from '@/components/common/AsyncState'
import { useToast } from '@/components/common/Toaster'

const PAGE_SIZE = 10
const roleOptions = [
  { value: '', label: 'All roles' },
  { value: 'organizer', label: 'Organizers' },
  { value: 'exhibitor', label: 'Exhibitors' },
  { value: 'attendee', label: 'Attendees' },
]

export default function AdminUsers() {
  const toast = useToast()
  const [users, setUsers] = useState(null)
  const [role, setRole] = useState('')
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [page, setPage] = useState(1)

  async function load() {
    setError('')
    try {
      const res = await api.get(`/admin/users${role ? `?role=${role}` : ''}`)
      setUsers(res?.users || [])
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load users')
      setUsers([])
    }
  }

  useEffect(() => {
    load()
    setPage(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role])

  async function toggleStatus(user) {
    if (!user?._id) return
    setBusyId(user._id)
    const next = user.accountStatus === 'active' ? 'suspended' : 'active'
    try {
      await api.patch(`/admin/users/${user._id}/status`, { accountStatus: next })
      toast.success(`${user.name || 'User'} is now ${next}.`)
      await load()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not update user')
    } finally {
      setBusyId(null)
    }
  }

  const filtered = (users ?? []).filter(
    (u) =>
      !query ||
      (u?.name && u.name.toLowerCase().includes(query.toLowerCase())) ||
      (u?.email && u.email.toLowerCase().includes(query.toLowerCase())) ||
      (u?.role && u.role.toLowerCase().includes(query.toLowerCase())),
  )

  const activeCount = (role ? 1 : 0) + (query ? 1 : 0)
  const start = (page - 1) * PAGE_SIZE
  const paged = filtered.slice(start, start + PAGE_SIZE)

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (u) => (
        <div className="flex items-center gap-3">
          <Avatar name={u?.name || u?.email || 'User'} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-semibold text-[var(--color-ink-charcoal)]">{u?.name || 'Unnamed User'}</p>
            <p className="truncate text-xs text-[var(--color-ink-taupe)] sm:hidden">{u?.email || '-'}</p>
          </div>
        </div>
      ),
    },
    { key: 'email', header: 'Email', render: (u) => u?.email || '-', cellClass: 'text-[var(--color-ink-taupe)] hidden sm:table-cell' },
    { key: 'role', header: 'Role', render: (u) => <span className="capitalize text-[var(--color-ink-taupe)]">{u?.role || 'user'}</span> },
    { key: 'createdAt', header: 'Joined', render: (u) => <span className="text-[var(--color-ink-taupe)]">{u?.createdAt ? formatDate(u.createdAt) : '-'}</span> },
    {
      key: 'accountStatus',
      header: 'Status',
      render: (u) => (
        <Badge tone={u?.accountStatus === 'active' ? 'approved' : 'rejected'}>
          {u?.accountStatus === 'active' ? 'Active' : 'Suspended'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (u) => (
        <Tooltip label={u?.accountStatus === 'active' ? 'Suspend this account' : 'Restore this account'}>
          <Button
            size="sm"
            variant={u?.accountStatus === 'active' ? 'destructive' : 'primary'}
            loading={busyId === u?._id}
            onClick={() => toggleStatus(u)}
          >
            {u?.accountStatus === 'active' ? 'Suspend' : 'Reactivate'}
          </Button>
        </Tooltip>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="User management"
        subtitle="Every account on the platform."
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Users' }]}
      />

      <FilterBar
        search={{ value: query, onChange: setQuery, placeholder: 'Search by name or email…' }}
        filters={[{ value: role, onChange: setRole, options: roleOptions, label: 'Filter by role' }]}
        activeCount={activeCount}
        onClear={() => {
          setRole('')
          setQuery('')
        }}
      />

      {error && <ErrorState message={error} onRetry={load} />}
      {!error && (
        <Table
          columns={columns}
          rows={paged}
          loading={users === null}
          empty={
            filtered.length === 0 ? (
              <EmptyState
                icon={UsersIcon}
                title={activeCount > 0 ? 'No users match your filters' : 'No users found'}
                description={activeCount > 0 ? 'Try adjusting your search or clearing filters.' : undefined}
              />
            ) : null
          }
        />
      )}

      {!error && filtered.length > 0 && (
        <Pagination page={page} totalItems={filtered.length} limit={PAGE_SIZE} onChange={setPage} />
      )}
    </div>
  )
}


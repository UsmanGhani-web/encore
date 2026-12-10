import { useEffect, useState } from 'react'
import { Users as UsersIcon, RefreshCw, ShieldAlert, CheckCircle, XCircle, MessageSquare } from 'lucide-react'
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
  const [activeTab, setActiveTab] = useState('users') // 'users' | 'inquiries'

  // Users state
  const [users, setUsers] = useState(null)
  const [role, setRole] = useState('')
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [page, setPage] = useState(1)
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Inquiries state
  const [inquiries, setInquiries] = useState([])
  const [loadingInquiries, setLoadingInquiries] = useState(false)
  const [resolvingId, setResolvingId] = useState(null)
  const [resolveModal, setResolveModal] = useState(null) // { inquiry, decision: 'reinstate' | 'ban', reasoning: '' }

  async function loadUsers() {
    setError('')
    setIsRefreshing(true)
    try {
      const res = await api.get(`/admin/users${role ? `?role=${role}` : ''}`)
      setUsers(res?.users || [])
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load users')
      setUsers([])
    } finally {
      setIsRefreshing(false)
    }
  }

  async function loadInquiries() {
    setLoadingInquiries(true)
    try {
      const res = await api.get('/admin/inquiries')
      setInquiries(res?.inquiries || [])
    } catch {
      setInquiries([])
    } finally {
      setLoadingInquiries(false)
    }
  }

  useEffect(() => {
    loadUsers()
    loadInquiries()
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
      await loadUsers()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not update user')
    } finally {
      setBusyId(null)
    }
  }

  async function handleResolveInquiry() {
    if (!resolveModal) return
    const { inquiry, decision, reasoning } = resolveModal
    setResolvingId(inquiry._id)
    try {
      await api.patch(`/admin/inquiries/${inquiry._id}/resolve`, {
        decision,
        reasoning: reasoning || (decision === 'reinstate' ? 'Account verified and reinstated by compliance.' : 'Terms of service violation confirmed.'),
      })
      toast.success(`Appeal ${decision === 'reinstate' ? 'reinstated' : 'banned'}. Notice email dispatched.`)
      setResolveModal(null)
      await loadInquiries()
      await loadUsers()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to resolve inquiry')
    } finally {
      setResolvingId(null)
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

  const pendingInquiriesCount = inquiries.filter((i) => i.status === 'pending').length

  const userColumns = [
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
    {
      key: 'role',
      header: 'Role',
      render: (u) => (
        <span className="capitalize text-[var(--color-ink-taupe)]">
          {u?.role || 'user'}
          {u?.role === 'organizer' && u?.organizerStatus && (
            <span className="ml-1 text-[11px] opacity-75">({u.organizerStatus})</span>
          )}
        </span>
      ),
    },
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
      cellClass: 'w-36 min-w-[120px] text-right whitespace-nowrap',
      render: (u) => (
        <Tooltip label={u?.accountStatus === 'active' ? 'Suspend this account' : 'Restore this account'}>
          <Button
            size="sm"
            variant={u?.accountStatus === 'active' ? 'destructive' : 'primary'}
            loading={busyId === u?._id}
            onClick={() => toggleStatus(u)}
            className="whitespace-nowrap px-4"
          >
            {u?.accountStatus === 'active' ? 'Suspend' : 'Reactivate'}
          </Button>
        </Tooltip>
      ),
    },
  ]

  const inquiryColumns = [
    {
      key: 'user',
      header: 'Account',
      render: (i) => (
        <div>
          <p className="font-semibold text-white">{i.name}</p>
          <p className="text-xs text-white/50">{i.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (i) => <span className="capitalize text-white/70">{i.role}</span>,
    },
    {
      key: 'appealReason',
      header: 'Appeal Reasoning',
      render: (i) => (
        <div className="max-w-md">
          <p className="text-xs text-white/80 line-clamp-2" title={i.appealReason}>
            {i.appealReason}
          </p>
          {i.adminNotes && (
            <p className="mt-1 text-[11px] text-[#DF9638]">
              <strong>Admin Decision Note:</strong> {i.adminNotes}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (i) => {
        const tone = i.status === 'reinstated' ? 'approved' : i.status === 'banned' ? 'rejected' : 'pending'
        return <Badge tone={tone}>{i.status.toUpperCase()}</Badge>
      },
    },
    {
      key: 'createdAt',
      header: 'Submitted',
      render: (i) => <span className="text-xs text-white/50">{formatDate(i.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Review',
      align: 'right',
      cellClass: 'w-60 min-w-[240px] text-right whitespace-nowrap',
      render: (i) => {
        if (i.status !== 'pending') {
          return <span className="text-xs text-white/40">Reviewed</span>
        }
        return (
          <div className="flex items-center justify-end gap-2 flex-nowrap whitespace-nowrap">
            <Button
              size="sm"
              variant="primary"
              onClick={() => setResolveModal({ inquiry: i, decision: 'reinstate', reasoning: 'Review approved. Reinstating account privileges.' })}
              className="whitespace-nowrap px-3.5"
            >
              Reinstate
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => setResolveModal({ inquiry: i, decision: 'ban', reasoning: 'Violation confirmed. Permanent suspension applied.' })}
              className="whitespace-nowrap px-3.5"
            >
              Confirm Ban
            </Button>
          </div>
        )
      },
    },
  ]

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="User management"
          subtitle="Every account on the platform, live real-time oversight, and suspension inquiries."
          breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Users' }]}
        />
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            loading={isRefreshing}
            onClick={() => {
              loadUsers()
              loadInquiries()
            }}
            className="flex items-center gap-1.5"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh Data</span>
          </Button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-white/[0.08] pb-1">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
            activeTab === 'users'
              ? 'bg-[#DF9638]/15 text-[#DF9638] border border-[#DF9638]/30 shadow-sm'
              : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          <UsersIcon className="h-4 w-4" />
          <span>All Platform Users ({users?.length ?? 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('inquiries')}
          className={`relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
            activeTab === 'inquiries'
              ? 'bg-[#DF9638]/15 text-[#DF9638] border border-[#DF9638]/30 shadow-sm'
              : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          <ShieldAlert className="h-4 w-4" />
          <span>Suspension Appeals</span>
          {pendingInquiriesCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-[#070D14]">
              {pendingInquiriesCount}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'users' && (
        <div className="space-y-4">
          <FilterBar
            search={{ value: query, onChange: setQuery, placeholder: 'Search by name or email…' }}
            filters={[{ value: role, onChange: (val) => setRole(typeof val === 'object' ? val.target?.value ?? val : val), options: roleOptions, label: 'Filter by role' }]}
            activeCount={activeCount}
            onClear={() => {
              setRole('')
              setQuery('')
            }}
          />

          {error && <ErrorState message={error} onRetry={loadUsers} />}
          {!error && (
            <Table
              columns={userColumns}
              rows={paged}
              loading={users === null}
              empty={
                <EmptyState
                  icon={UsersIcon}
                  title={activeCount > 0 ? 'No users match your filters' : 'No users found'}
                  description={activeCount > 0 ? 'Try adjusting your search or clearing filters.' : undefined}
                />
              }
            />
          )}

          {!error && filtered.length > 0 && (
            <Pagination page={page} totalItems={filtered.length} limit={PAGE_SIZE} onChange={setPage} />
          )}
        </div>
      )}

      {activeTab === 'inquiries' && (
        <div className="space-y-4">
          <Table
            columns={inquiryColumns}
            rows={inquiries}
            loading={loadingInquiries}
            empty={
              <EmptyState
                icon={ShieldAlert}
                title="No Suspension Appeals"
                description="There are currently no active inquiries or suspension review appeals pending."
              />
            }
          />
        </div>
      )}

      {/* Review & Resolution Modal */}
      {resolveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0E1A26] p-6 shadow-2xl">
            <h3 className="font-serif text-lg font-bold text-[#E5DAC8]">
              {resolveModal.decision === 'reinstate' ? 'Reinstate User Account' : 'Confirm Permanent Ban'}
            </h3>
            <p className="mt-1 text-xs text-white/60">
              Account: <strong className="text-white">{resolveModal.inquiry.name}</strong> ({resolveModal.inquiry.email})
            </p>

            <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-3.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/40">User Appeal Statement</span>
              <p className="mt-1 text-xs text-white/80">{resolveModal.inquiry.appealReason}</p>
            </div>

            <div className="mt-4 space-y-1.5">
              <label className="text-xs font-semibold text-white/80">
                Official Compliance Reasoning (Sent via email to user)
              </label>
              <textarea
                rows={3}
                value={resolveModal.reasoning}
                onChange={(e) => setResolveModal((m) => ({ ...m, reasoning: e.target.value }))}
                className="w-full rounded-xl border border-white/10 bg-black/40 p-3 text-xs text-white placeholder:text-white/30 focus:border-[#DF9638] focus:outline-none"
                placeholder="Provide official reasoning..."
              />
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <Button size="sm" variant="ghost" onClick={() => setResolveModal(null)}>
                Cancel
              </Button>
              <Button
                size="sm"
                variant={resolveModal.decision === 'reinstate' ? 'primary' : 'destructive'}
                loading={resolvingId === resolveModal.inquiry._id}
                onClick={handleResolveInquiry}
              >
                {resolveModal.decision === 'reinstate' ? 'Confirm Reinstatement' : 'Confirm Ban'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

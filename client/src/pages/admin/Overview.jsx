import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Users, Building2, CalendarDays, ShieldAlert, ScrollText, ArrowRight, CheckCircle2, Check, X, ShieldCheck } from 'lucide-react'
import { api } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'
import PageHeader from '@/components/common/PageHeader'
import Card, { CardHeader } from '@/components/common/Card'
import StatCard from '@/components/common/StatCard'
import Avatar from '@/components/common/Avatar'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import { LoadingState, EmptyState, InlineSpinner } from '@/components/common/AsyncState'
import { useToast } from '@/components/common/Toaster'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.23, 1, 0.32, 1] },
  },
}

export default function AdminOverview() {
  const { user } = useAuth()
  const toast = useToast()
  const [stats, setStats] = useState(null)
  const [logs, setLogs] = useState(null)
  const [pendingOrganizers, setPendingOrganizers] = useState(null)
  const [allOrganizers, setAllOrganizers] = useState([])
  const [updatingOrgId, setUpdatingOrgId] = useState(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [orgTab, setOrgTab] = useState('pending') // 'pending' | 'active'

  const loadOverview = useCallback(async ({ silent = false } = {}) => {
    if (silent) setIsRefreshing(true)
    try {
      const [statsRes, logsRes, pendingRes, allOrgsRes] = await Promise.all([
        api.get('/admin/stats').catch(() => ({})),
        api.get('/admin/audit-logs').catch(() => ({ logs: [] })),
        api.get('/admin/pending-organizers').catch(() => ({ organizers: [] })),
        api.get('/admin/users?role=organizer').catch(() => ({ users: [] })),
      ])
      setStats(statsRes)
      setLogs(logsRes.logs || [])
      setPendingOrganizers(pendingRes.organizers || [])
      setAllOrganizers(allOrgsRes.users || [])
    } catch (err) {
      toast.error(err?.message || 'Failed to refresh overview data', { title: 'Sync Error' })
    } finally {
      if (silent) setIsRefreshing(false)
    }
  }, [toast])

  useEffect(() => {
    loadOverview()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleOrganizerStatus = async (id, status, orgName = 'Organizer') => {
    setUpdatingOrgId(id)
    try {
      await api.patch(`/admin/users/${id}/organizer-status`, { organizerStatus: status })
      toast.success(`${orgName} ${status === 'approved' ? 'approved' : 'rejected'} successfully.`, {
        title: status === 'approved' ? 'Organizer Approved' : 'Organizer Rejected',
      })
      // Refresh in background keeping existing data mounted (no skeleton flash)
      await loadOverview({ silent: true })
    } catch (err) {
      toast.error(err?.message || 'Failed to update organizer status', { title: 'Update Failed' })
    } finally {
      setUpdatingOrgId(null)
    }
  }

  if (user?.role !== 'admin') {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <ShieldAlert className="h-12 w-12 text-rose-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
          <p className="text-white/60">This panel is only accessible to administrators.</p>
        </div>
      </div>
    )
  }

  const activeOrganizersList = allOrganizers.filter((o) => o.organizerStatus === 'approved')

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.div variants={itemVariants}>
        <PageHeader
          title="Platform overview"
          subtitle="System-wide status across users, organizers and events."
          actions={
            <div className="flex items-center gap-3">
              {isRefreshing && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5DAC8]/70">
                  <span className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-[#DF9638]/30 border-t-[#DF9638]" aria-hidden="true" />
                  Syncing
                </span>
              )}
              <Link to="/admin/users">
                <Button variant="primary">Manage users</Button>
              </Link>
            </div>
          }
        />
      </motion.div>

      {!stats ? (
        <LoadingState />
      ) : (
        <motion.div variants={itemVariants} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Platform users" value={stats.totalUsers} icon={Users} />
          <StatCard
            label="Active organizers"
            value={stats.organizers}
            delta={stats.pendingOrganizers > 0 ? `${stats.pendingOrganizers} pending approval` : 'All approved'}
            deltaTone={stats.pendingOrganizers > 0 ? 'pending' : 'approved'}
            icon={Building2}
          />
          <StatCard label="Published events" value={stats.publishedEvents} delta={`${stats.allEvents} total`} deltaTone="neutral" icon={CalendarDays} />
          <StatCard
            label="Pending approvals"
            value={stats.pendingOrganizers}
            delta={stats.pendingOrganizers > 0 ? 'Needs attention' : 'Clear'}
            deltaTone={stats.pendingOrganizers > 0 ? 'rejected' : 'approved'}
            icon={ShieldAlert}
          />
        </motion.div>
      )}

      {/* Content-adaptive responsive grid — items-start enables natural expansion per section */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        {/* Recent Activity Card */}
        <Card className="lg:col-span-2 h-auto">
          <CardHeader
            title="Recent activity"
            subtitle="Most recent administrative and system actions"
            action={
              <Link to="/admin/audit-logs">
                <Button variant="text" size="sm">
                  View all <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </Link>
            }
          />
          {logs === null ? (
            <InlineSpinner label="Loading activity..." />
          ) : logs.length === 0 ? (
            <EmptyState icon={ScrollText} title="No activity yet" />
          ) : (
            <ul className="divide-y divide-[var(--color-hairline)] overflow-hidden">
              {logs.slice(0, 8).map((entry) => (
                <li key={entry._id} className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-start gap-3">
                    <Avatar name={entry.actor?.name ?? 'System'} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--color-ink-charcoal)]">
                        {entry.action.replace(/\./g, ' — ')}
                      </p>
                      <p className="text-xs text-[var(--color-ink-taupe)]">
                        {entry.actor?.name ?? 'System'}
                        {entry.metadata?.name ? ` · Target: ${entry.metadata.name}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-[var(--color-ink-taupe)]">{formatDateTime(entry.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Organizer Approvals Card */}
        <Card className="h-auto">
          <CardHeader
            title="Organizer approvals"
            subtitle={
              pendingOrganizers?.length
                ? `${pendingOrganizers.length} awaiting platform review`
                : 'All organizer accounts reviewed'
            }
            action={
              <Link to="/admin/organizers">
                <Button variant="text" size="sm">
                  Manage
                </Button>
              </Link>
            }
          />

          {/* Segmented Tab: Pending vs Active Organizers */}
          <div className="mb-3 flex rounded-xl border border-white/10 bg-white/[0.03] p-1">
            <button
              type="button"
              onClick={() => setOrgTab('pending')}
              className={`flex-1 rounded-lg py-1 text-xs font-semibold transition-all ${
                orgTab === 'pending'
                  ? 'bg-gradient-to-r from-[#DF9638] to-[#E5DAC8] text-[#070D14] shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Pending ({pendingOrganizers?.length ?? 0})
            </button>
            <button
              type="button"
              onClick={() => setOrgTab('active')}
              className={`flex-1 rounded-lg py-1 text-xs font-semibold transition-all ${
                orgTab === 'active'
                  ? 'bg-gradient-to-r from-[#DF9638] to-[#E5DAC8] text-[#070D14] shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Active ({activeOrganizersList.length})
            </button>
          </div>

          {orgTab === 'pending' ? (
            pendingOrganizers === null ? (
              <InlineSpinner label="Loading approvals..." />
            ) : pendingOrganizers.length === 0 ? (
              <div className="space-y-3">
                <EmptyState title="No pending approvals" description="All organizer accounts have been reviewed." />
                {activeOrganizersList.length > 0 && (
                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-xs">
                    <p className="font-semibold text-white/70 mb-2 flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Recently Approved Organizers</span>
                    </p>
                    <div className="space-y-2">
                      {activeOrganizersList.slice(0, 3).map((org) => (
                        <div key={org._id} className="flex items-center justify-between py-1 border-t border-white/5 first:border-t-0">
                          <span className="font-medium text-white truncate max-w-[140px]">{org.name}</span>
                          <Badge tone="approved">Approved</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <ul className="space-y-3">
                {pendingOrganizers.map((org) => (
                  <li key={org._id} className="flex flex-col gap-2 rounded-xl border border-hairline bg-[var(--color-surface-sunken)]/50 p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar name={org.name} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--color-ink-charcoal)]">{org.name}</p>
                        <p className="truncate text-xs text-[var(--color-ink-taupe)]">{org.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 self-end sm:self-center">
                      <Button
                        size="xs"
                        variant="primary"
                        loading={updatingOrgId === org._id}
                        onClick={() => handleOrganizerStatus(org._id, 'approved', org.name)}
                      >
                        <Check className="h-3 w-3 mr-0.5" /> Approve
                      </Button>
                      <Button
                        size="xs"
                        variant="outline"
                        className="text-rose-400 hover:text-rose-300"
                        disabled={updatingOrgId === org._id}
                        onClick={() => handleOrganizerStatus(org._id, 'suspended', org.name)}
                      >
                        <X className="h-3 w-3 mr-0.5" /> Reject
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )
          ) : (
            /* Active Organizers Tab */
            activeOrganizersList.length === 0 ? (
              <EmptyState title="No active organizers" description="Approve an organizer to see them listed here." />
            ) : (
              <ul className="space-y-2 divide-y divide-white/5">
                {activeOrganizersList.slice(0, 6).map((org) => (
                  <li key={org._id} className="flex items-center justify-between py-2 first:pt-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={org.name} size="xs" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{org.name}</p>
                        <p className="text-[10px] text-white/50 truncate">{org.email}</p>
                      </div>
                    </div>
                    <Badge tone="approved">Active</Badge>
                  </li>
                ))}
              </ul>
            )
          )}
        </Card>
      </motion.div>
    </motion.div>
  )
}

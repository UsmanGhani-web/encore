import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Users, Building2, CalendarDays, ShieldAlert, ScrollText, ArrowRight } from 'lucide-react'
import { api } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import PageHeader from '@/components/common/PageHeader'
import Card, { CardHeader } from '@/components/common/Card'
import StatCard from '@/components/common/StatCard'
import Avatar from '@/components/common/Avatar'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import { LoadingState, EmptyState } from '@/components/common/AsyncState'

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
  const [stats, setStats] = useState(null)
  const [logs, setLogs] = useState(null)
  const [pendingOrganizers, setPendingOrganizers] = useState(null)

  useEffect(() => {
    let active = true
    const loadOverview = async () => {
      const [statsResult, logsResult, usersResult] = await Promise.allSettled([
        api.get('/admin/stats'),
        api.get('/admin/audit-logs'),
        api.get('/admin/users?role=organizer'),
      ])
      if (!active) return
      if (statsResult.status === 'fulfilled') setStats(statsResult.value)
      if (logsResult.status === 'fulfilled') setLogs(logsResult.value.logs.slice(0, 6))
      if (usersResult.status === 'fulfilled') {
        setPendingOrganizers(usersResult.value.users.filter((user) => user.organizerStatus === 'pending'))
      }
    }
    loadOverview()
    return () => { active = false }
  }, [])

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
            <Link to="/admin/users">
              <Button variant="primary">Manage users</Button>
            </Link>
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

      <motion.div variants={itemVariants} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Recent activity"
            subtitle="Most recent administrative actions"
            action={
              <Link to="/admin/audit-logs">
                <Button variant="text" size="sm">
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            }
          />
          {logs === null ? (
            <LoadingState />
          ) : logs.length === 0 ? (
            <EmptyState icon={ScrollText} title="No activity yet" />
          ) : (
            <ul className="divide-y divide-[var(--color-hairline)]">
              {logs.map((entry) => (
                <li key={entry._id} className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-start gap-3">
                    <Avatar name={entry.actor?.name ?? 'System'} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--color-ink-charcoal)]">
                        {entry.action.replace(/\./g, ' — ')}
                      </p>
                      <p className="text-xs text-[var(--color-ink-taupe)]">{entry.actor?.name ?? 'System'}</p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-[var(--color-ink-taupe)]">{formatDateTime(entry.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Organizer approvals"
            subtitle="Awaiting platform review"
            action={
              <Link to="/admin/organizers">
                <Button variant="text" size="sm">
                  Manage
                </Button>
              </Link>
            }
          />
          {pendingOrganizers === null ? (
            <LoadingState />
          ) : pendingOrganizers.length === 0 ? (
            <EmptyState title="No pending approvals" description="All organizer accounts have been reviewed." />
          ) : (
            <ul className="space-y-3">
              {pendingOrganizers.map((org) => (
                <li key={org._id} className="flex items-center justify-between gap-3 rounded-xl border border-hairline bg-[var(--color-surface-sunken)]/50 p-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={org.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--color-ink-charcoal)]">{org.name}</p>
                      <p className="truncate text-xs text-[var(--color-ink-taupe)]">{org.email}</p>
                    </div>
                  </div>
                  <Badge tone="pending">Pending</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </motion.div>

    </motion.div>
  )
}

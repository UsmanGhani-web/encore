import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { api } from '@/lib/api'
import Card, { CardHeader } from '@/components/common/Card'
import StatCard from '@/components/common/StatCard'
import { LoadingState } from '@/components/common/AsyncState'
import { Users, CalendarDays, ClipboardList, MapPinned, RefreshCw } from 'lucide-react'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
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

const COLORS = {
  approved: '#10B981',
  pending: '#DF9638',
  rejected: '#EF4444',
  available: '#10B981',
  assigned: '#0E4B5E',
  neutral: '#8E9FA9',
}

function StatusBarChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.08)" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'rgba(255, 255, 255, 0.6)' }} axisLine={{ stroke: 'rgba(255, 255, 255, 0.1)' }} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'rgba(255, 255, 255, 0.6)' }} axisLine={false} tickLine={false} />
        <Tooltip
          cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }}
          contentStyle={{ backgroundColor: '#0E1A26', borderRadius: 12, border: '1px solid rgba(255, 255, 255, 0.1)', color: '#FFFFFF', fontSize: 13 }}
          itemStyle={{ color: '#FFFFFF' }}
        />
        <Bar
          dataKey="value"
          radius={[6, 6, 0, 0]}
          maxBarSize={48}
          isAnimationActive={true}
          animationDuration={1100}
          animationEasing="ease-out"
        >
          {data.map((d) => (
            <Cell key={d.label} fill={d.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export default function AdminAnalytics() {
  const [stats, setStats] = useState(null)
  const [applications, setApplications] = useState(null)
  const [booths, setBooths] = useState(null)
  const [events, setEvents] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [refreshing, setRefreshing] = useState(false)

  async function fetchAll() {
    setRefreshing(true)
    const [statsRes, appRes, boothRes, eventRes] = await Promise.all([
      api.get('/admin/stats').catch(() => null),
      api.get('/admin/applications').catch(() => ({ applications: [] })),
      api.get('/admin/booths').catch(() => ({ booths: [] })),
      api.get('/admin/events').catch(() => ({ events: [] })),
    ])
    if (statsRes) setStats(statsRes)
    setApplications(appRes.applications || [])
    setBooths(boothRes.booths || [])
    setEvents(eventRes.events || [])
    setLastUpdated(new Date())
    setRefreshing(false)
  }

  useEffect(() => {
    fetchAll()
    // Auto-refresh every 60 seconds for live status
    const interval = setInterval(fetchAll, 60_000)
    return () => clearInterval(interval)
  }, [])

  if (!stats || !applications || !booths || !events) return <LoadingState />

  const applicationData = ['pending', 'approved', 'rejected'].map((status) => ({
    label: status[0].toUpperCase() + status.slice(1),
    value: applications.filter((a) => a.status === status).length,
    color: COLORS[status],
  }))

  const boothData = ['available', 'pending', 'assigned'].map((status) => ({
    label: status[0].toUpperCase() + status.slice(1),
    value: booths.filter((b) => b.status === status).length,
    color: status === 'pending' ? COLORS.pending : COLORS[status],
  }))

  const eventData = ['draft', 'published', 'cancelled', 'completed'].map((status) => ({
    label: status[0].toUpperCase() + status.slice(1),
    value: events.filter((e) => e.status === status).length,
    color: status === 'published' ? COLORS.approved : status === 'cancelled' ? COLORS.rejected : COLORS.neutral,
  }))

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Reports & analytics</h2>
          <div className="mt-1 flex items-center gap-2 text-sm text-[var(--color-ink-taupe)]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>Platform-wide metrics, calculated from live data.</span>
            {lastUpdated && <span className="text-[var(--color-ink-muted)]">· Live at {lastUpdated.toLocaleTimeString()}</span>}
          </div>
        </div>
        <motion.button
          type="button"
          onClick={fetchAll}
          disabled={refreshing}
          whileTap={{ scale: 0.96 }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white/70 hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh Now</span>
        </motion.button>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total users" value={stats.totalUsers} icon={Users} />
        <StatCard label="Events" value={stats.allEvents} delta={`${stats.publishedEvents} published`} deltaTone="neutral" icon={CalendarDays} />
        <StatCard label="Applications" value={applications.length} icon={ClipboardList} />
        <StatCard label="Booths" value={booths.length} icon={MapPinned} />
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader title="Applications by status" />
          <StatusBarChart data={applicationData} />
        </Card>
        <Card>
          <CardHeader title="Booths by status" />
          <StatusBarChart data={boothData} />
        </Card>
        <Card>
          <CardHeader title="Events by status" />
          <StatusBarChart data={eventData} />
        </Card>
      </motion.div>
    </motion.div>
  )
}

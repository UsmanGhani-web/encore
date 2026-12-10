import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useMyEvents } from '@/hooks/useMyEvents'
import { api } from '@/lib/api'
import EventPicker from '@/components/events/EventPicker'
import Card, { CardHeader } from '@/components/common/Card'
import StatCard from '@/components/common/StatCard'
import { LoadingState, EmptyState, ErrorState } from '@/components/common/AsyncState'
import { Users2, ClipboardList, MapPinned, BarChart3, RefreshCw } from 'lucide-react'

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

function StatusBarChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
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

export default function OrganizerAnalytics() {
  const { events } = useMyEvents()
  const [eventId, setEventId] = useState('')
  const [stats, setStats] = useState(null)
  const [statsError, setStatsError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (events && events.length > 0 && !eventId) setEventId(events[0]._id)
  }, [events, eventId])

  useEffect(() => {
    if (!eventId) return
    let cancelled = false
    setStats(null)
    setStatsError('')
    api.get(`/events/${eventId}/stats`)
      .then((data) => { if (!cancelled) setStats(data) })
      .catch((err) => { if (!cancelled) setStatsError(err?.message || 'Could not load analytics') })
    return () => { cancelled = true }
  }, [eventId, reloadKey])

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.div variants={itemVariants} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Analytics & reports</h2>
          <div className="mt-1 flex items-center gap-2 text-sm text-[var(--color-ink-taupe)]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>Live metrics for a single event.</span>
          </div>
        </div>
        {events && events.length > 0 && <EventPicker events={events} value={eventId} onChange={setEventId} />}
      </motion.div>

      {!events && <LoadingState />}
      {events && events.length === 0 && <EmptyState icon={BarChart3} title="No events yet" />}
      {eventId && !stats && !statsError && <LoadingState />}
      {statsError && <ErrorState message={statsError} onRetry={() => setReloadKey((k) => k + 1)} />}

      {stats && (
        <>
          <motion.div variants={itemVariants} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Attendee registrations" value={stats.registrations} icon={Users2} />
            <StatCard label="Exhibitor applications" value={stats.applications.total} icon={ClipboardList} />
            <StatCard label="Booths" value={stats.booths.total} delta={`${stats.booths.byStatus.assigned} assigned`} deltaTone="neutral" icon={MapPinned} />
          </motion.div>

          <motion.div variants={itemVariants} className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Card>
              <CardHeader title="Applications by status" />
              <StatusBarChart
                data={[
                  { label: 'Pending', value: stats.applications.byStatus.pending, color: '#DF9638' },
                  { label: 'Approved', value: stats.applications.byStatus.approved, color: '#10B981' },
                  { label: 'Rejected', value: stats.applications.byStatus.rejected, color: '#EF4444' },
                ]}
              />
            </Card>
            <Card>
              <CardHeader title="Booths by status" />
              <StatusBarChart
                data={[
                  { label: 'Available', value: stats.booths.byStatus.available, color: '#10B981' },
                  { label: 'Pending', value: stats.booths.byStatus.pending, color: '#DF9638' },
                  { label: 'Assigned', value: stats.booths.byStatus.assigned, color: '#0E4B5E' },
                ]}
              />
            </Card>
          </motion.div>
        </>
      )}
    </motion.div>
  )
}

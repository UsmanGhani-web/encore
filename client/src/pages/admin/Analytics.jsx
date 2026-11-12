import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { api } from '@/lib/api'
import Card, { CardHeader } from '@/components/common/Card'
import StatCard from '@/components/common/StatCard'
import { LoadingState } from '@/components/common/AsyncState'
import { Users, CalendarDays, ClipboardList, MapPinned } from 'lucide-react'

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
        <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={48}>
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

  useEffect(() => {
    api.get('/admin/stats').then(setStats)
    api.get('/admin/applications').then((d) => setApplications(d.applications))
    api.get('/admin/booths').then((d) => setBooths(d.booths))
    api.get('/admin/events').then((d) => setEvents(d.events))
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
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Reports & analytics</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Platform-wide metrics, calculated from live data.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total users" value={stats.totalUsers} icon={Users} />
        <StatCard label="Events" value={stats.allEvents} delta={`${stats.publishedEvents} published`} deltaTone="neutral" icon={CalendarDays} />
        <StatCard label="Applications" value={applications.length} icon={ClipboardList} />
        <StatCard label="Booths" value={booths.length} icon={MapPinned} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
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
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  CalendarDays, Store, MapPinned, Users2, Plus, Sparkles, 
  ArrowRight, Radio, ShieldAlert, CheckCircle2, Megaphone, 
  Layers, UserCheck, BarChart3, Ticket
} from 'lucide-react'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { formatDateTime } from '@/lib/format'
import { useMyEvents } from '@/hooks/useMyEvents'
import Card, { CardHeader } from '@/components/common/Card'
import StatCard from '@/components/common/StatCard'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import { LoadingState } from '@/components/common/AsyncState'

export default function OrganizerOverview() {
  const { user } = useAuth()
  const { events } = useMyEvents()
  
  // Role-based access check
  if (user?.role !== 'organizer' && user?.role !== 'admin') {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <ShieldAlert className="h-12 w-12 text-rose-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
          <p className="text-white/60">This panel is only accessible to organizers and administrators.</p>
        </div>
      </div>
    )
  }
  const [aggregate, setAggregate] = useState(null)
  const [applications, setApplications] = useState([])
  const [sessions, setSessions] = useState([])

  useEffect(() => {
    if (!events) return
    if (events.length === 0) {
      setAggregate({ activeEvents: 0, applications: 0, boothsAssigned: 0, boothsTotal: 0, registrations: 0 })
      return
    }

    let cancelled = false
    ;(async () => {
      const statsList = await Promise.all(events.map((ev) => api.get(`/events/${ev._id}/stats`).catch(() => null)))
      if (cancelled) return

      const agg = statsList.reduce(
        (acc, s) => {
          if (!s) return acc
          acc.applications += s.applications.total
          acc.boothsAssigned += s.booths.byStatus.assigned
          acc.boothsTotal += s.booths.total
          acc.registrations += s.registrations
          return acc
        },
        { applications: 0, boothsAssigned: 0, boothsTotal: 0, registrations: 0 },
      )
      setAggregate({ activeEvents: events.filter((e) => e.status === 'published').length, ...agg })

      const latestEvent = events[0]
      const [{ applications: apps }, { sessions: sess }] = await Promise.all([
        api.get(`/events/${latestEvent._id}/applications`).catch(() => ({ applications: [] })),
        api.get(`/events/${latestEvent._id}/sessions`).catch(() => ({ sessions: [] })),
      ])
      if (cancelled) return
      setApplications(apps.slice(0, 5))
      setSessions(sess.filter((s) => s.status === 'scheduled').slice(0, 4))
    })()

    return () => {
      cancelled = true
    }
  }, [events])

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
      className="space-y-5 sm:space-y-6 lg:space-y-8"
    >
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-r from-[#0B1522] via-[#0E1E2E] to-[#08111A] p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 h-64 w-64 rounded-full bg-[#0E4B5E]/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DF9638]/40 bg-[#DF9638]/10 px-3 py-1 text-[11px] font-semibold text-[#DF9638] mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Organizer Command Suite</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Welcome back, {user?.name?.split(' ')[0]}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-white/60">
              Manage your summits, configure interactive 3D floor plans, review enterprise booth applications, and broadcast live announcements.
            </p>
          </div>

          <div className="flex flex-row items-center gap-3 shrink-0">
            <Link to="/organizer/events/new" className="inline-flex shrink-0">
              <Button variant="primary" size="md" className="whitespace-nowrap">
                <Plus className="h-4 w-4 mr-1.5" /> Create Event
              </Button>
            </Link>
            <Link to="/organizer/pass-design" className="inline-flex shrink-0">
              <Button variant="outline" size="md" className="whitespace-nowrap">
                <Ticket className="h-4 w-4" strokeWidth={2} /> Design Pass
              </Button>
            </Link>
            <Link to="/organizer/events" className="inline-flex shrink-0">
              <Button variant="outline" size="md" className="whitespace-nowrap">
                All Events
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {user?.organizerStatus !== 'approved' && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#DF9638]/30 bg-[#DF9638]/10 p-5 text-sm text-[#DF9638]">
          <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-white">Organizer Verification Pending</p>
            <p className="mt-0.5 text-xs text-[#DF9638]/90">
              Your organizer credentials are currently under administrative review. You can draft events and configure floor plans right now; public publishing unlocks immediately upon verification.
            </p>
          </div>
        </div>
      )}

      {/* KPI Stats */}
      {!aggregate && <LoadingState />}

      {aggregate && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard 
            label="Active Summits" 
            value={aggregate.activeEvents} 
            delta={`${events?.length ?? 0} total events`} 
            deltaTone="neutral" 
            icon={CalendarDays} 
          />
          <StatCard 
            label="Exhibitor Applications" 
            value={aggregate.applications} 
            delta={aggregate.applications > 0 ? "Pending review" : "Awaiting submissions"} 
            deltaTone={aggregate.applications > 0 ? "pending" : "neutral"} 
            icon={Store} 
          />
          <StatCard
            label="Booths Allocated"
            value={aggregate.boothsTotal > 0 ? `${Math.round((aggregate.boothsAssigned / aggregate.boothsTotal) * 100)}%` : '0%'}
            delta={`${aggregate.boothsAssigned} of ${aggregate.boothsTotal} booths reserved`}
            deltaTone="accent"
            icon={MapPinned}
          />
          <StatCard 
            label="Registered Delegates" 
            value={aggregate.registrations} 
            delta={aggregate.registrations > 0 ? "Live attendees" : "Registration open"} 
            deltaTone="approved" 
            icon={Users2} 
          />
        </div>
      )}

      {/* Quick Launch Control Strip */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-wider text-white/40 mb-3">
          Event Operations
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Link
            to="/organizer/events/new"
            className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-4 transition-[border-color,background-color] hover:border-[#E5DAC8]/40 hover:bg-[#112232]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-[#E5DAC8] group-hover:scale-105 transition-transform">
              <Plus className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <h3 className="font-display text-sm font-semibold text-white">Create Event</h3>
              <p className="mt-0.5 text-xs text-white/50">Draft dates & venue</p>
            </div>
          </Link>

          <Link
            to="/organizer/booths"
            className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-4 transition-[border-color,background-color] hover:border-[#E5DAC8]/40 hover:bg-[#112232]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-cyan-400 group-hover:scale-105 transition-transform">
              <Layers className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <h3 className="font-display text-sm font-semibold text-white">Floorplan & Booths</h3>
              <p className="mt-0.5 text-xs text-white/50">Configure grid & pricing</p>
            </div>
          </Link>

          <Link
            to="/organizer/applications"
            className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-4 transition-[border-color,background-color] hover:border-[#E5DAC8]/40 hover:bg-[#112232]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-[#DF9638] group-hover:scale-105 transition-transform">
              <UserCheck className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <h3 className="font-display text-sm font-semibold text-white">Exhibitors</h3>
              <p className="mt-0.5 text-xs text-white/50">Review booth applications</p>
            </div>
          </Link>

          <Link
            to="/organizer/announcements"
            className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-4 transition-[border-color,background-color] hover:border-[#E5DAC8]/40 hover:bg-[#112232]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-emerald-400 group-hover:scale-105 transition-transform">
              <Megaphone className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <h3 className="font-display text-sm font-semibold text-white">Broadcast Alert</h3>
              <p className="mt-0.5 text-xs text-white/50">Push notifications</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Main Operational Tables */}
      {events && events.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2" padded={false}>
            <div className="p-5 sm:p-6">
              <CardHeader
                title="Recent Exhibitor Applications"
                subtitle={`For ${events[0].title}`}
                action={
                  <Link to="/organizer/applications">
                    <Button variant="text" size="sm">
                      View all <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </Link>
                }
              />
            </div>
            {applications.length === 0 ? (
              <div className="border-t border-white/[0.08] p-6 text-center">
                <p className="text-sm text-white/60">No pending exhibitor applications for this event yet.</p>
                <p className="mt-1 text-xs text-white/40">Exhibitor applications will appear here when companies apply for booth spaces.</p>
              </div>
            ) : (
              <div className="overflow-x-auto border-t border-white/[0.08]">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.06] bg-white/[0.02] text-left text-xs font-semibold uppercase tracking-wider text-white/50">
                      <th className="px-6 py-3.5">Company</th>
                      <th className="px-6 py-3.5">Status</th>
                      <th className="px-6 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {applications.map((app) => (
                      <tr key={app._id} className="transition-colors hover:bg-white/[0.02]">
                        <td className="px-6 py-4 font-medium text-white">{app.companyName}</td>
                        <td className="px-6 py-4">
                          <Badge tone={app.status}>{app.status[0].toUpperCase() + app.status.slice(1)}</Badge>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link to="/organizer/applications">
                            <Button variant="outline" size="sm">Review</Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card>
            <CardHeader title="Upcoming Keynotes" subtitle={`For ${events[0].title}`} />
            {sessions.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-sm text-white/60">No sessions scheduled yet.</p>
                <Link to="/organizer/schedule" className="mt-3 inline-block">
                  <Button variant="outline" size="sm">Add First Session</Button>
                </Link>
              </div>
            ) : (
              <ul className="mt-4 space-y-4">
                {sessions.map((session) => (
                  <li key={session._id} className="flex gap-3 border-b border-white/[0.06] pb-3 last:border-b-0 last:pb-0">
                    <span className="w-24 shrink-0 text-xs font-semibold text-[#E5DAC8]">{formatDateTime(session.startTime)}</span>
                    <div className="border-l border-white/[0.1] pl-3">
                      <p className="text-sm font-medium text-white">{session.title}</p>
                      <p className="text-xs text-white/50">{session.room}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      ) : (
        /* Empty State Guidance for Organizers without Events */
        <Card>
          <div className="text-center py-8 max-w-xl mx-auto">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5DAC8]/10 text-[#E5DAC8] mx-auto mb-4 border border-[#E5DAC8]/20">
              <CalendarDays className="h-7 w-7" />
            </div>
            <h3 className="font-display text-xl font-bold text-white">
              Launch Your First Exhibition or Summit
            </h3>
            <p className="mt-2 text-sm text-white/60 leading-relaxed">
              Encore provides turnkey tools to host world-class exhibitions. Define your summit dates, customize your architectural dome halls, and start accepting exhibitor booth bookings immediately.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link to="/organizer/events/new" className="w-full sm:w-auto">
                <Button variant="primary" size="md" className="w-full sm:w-auto">
                  <Plus className="h-4 w-4 mr-1.5" /> Create Your First Event
                </Button>
              </Link>
              <Link to="/venue" className="w-full sm:w-auto">
                <Button variant="outline" size="md" className="w-full sm:w-auto">
                  View Venue Specifications
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      )}

    </motion.div>
  )
}

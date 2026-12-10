import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  CalendarClock, Bookmark, Ticket, Bell, Sparkles, MapPin, 
  Compass, ArrowRight, QrCode, CheckCircle2, Shield, Calendar, 
  Clock, ExternalLink, Zap, ShieldAlert, Award
} from 'lucide-react'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useNotifications } from '@/hooks/useNotifications'
import { useAttendeeSchedule } from '@/hooks/useAttendeeSchedule'
import { formatDateTime, formatDateRange } from '@/lib/format'
import Card, { CardHeader } from '@/components/common/Card'
import StatCard from '@/components/common/StatCard'
import Button from '@/components/common/Button'

function AttendeeOverviewSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-44 rounded-3xl bg-white/[0.04] border border-white/[0.08]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-white/[0.03] border border-white/[0.06]" />
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-white/[0.03] border border-white/[0.06]" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="h-64 rounded-2xl bg-white/[0.03] border border-white/[0.06]" />
          <div className="h-64 rounded-2xl bg-white/[0.03] border border-white/[0.06]" />
        </div>
        <div className="h-96 rounded-3xl bg-white/[0.03] border border-white/[0.06]" />
      </div>
    </div>
  )
}

const fallbackRecommended = [
  {
    _id: 'rec-1',
    title: 'Autonomous Robotics & AI Keynote',
    speaker: 'Dr. Elena Rostova',
    stage: 'Obsidian Main Stage · Hall A',
    time: 'Tomorrow, 10:00 AM - 11:30 AM',
    tag: 'Keynote',
    seatsLeft: 34,
  },
  {
    _id: 'rec-2',
    title: 'Zero-Emission Aviation & Clean Propulsions',
    speaker: 'Marcus Vance & Sarah Lin',
    stage: 'Aura Pavilion · Stage 2',
    time: 'Tomorrow, 01:15 PM - 02:45 PM',
    tag: 'Deep Dive',
    seatsLeft: 18,
  },
  {
    _id: 'rec-3',
    title: 'Next-Gen Quantum Cryptography in Banking',
    speaker: 'Prof. Henrik Lindqvist',
    stage: 'Zenith Arena · Level 3',
    time: 'Friday, 11:00 AM - 12:30 PM',
    tag: 'Masterclass',
    seatsLeft: 12,
  },
]

export default function AttendeeOverview() {
  const { user } = useAuth()
  
  if (user?.role !== 'attendee' && user?.role !== 'user' && user?.role !== 'admin') {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <ShieldAlert className="h-12 w-12 text-rose-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
          <p className="text-white/60">This panel is only accessible to attendees and administrators.</p>
        </div>
      </div>
    )
  }
  const { unreadCount } = useNotifications()
  const { registeredSessions, bookmarkedSessions } = useAttendeeSchedule()
  const [registrations, setRegistrations] = useState(null)
  const [exhibitorCount, setExhibitorCount] = useState(null)

  const refreshOverview = useCallback(async () => {
    try {
      const [registrationData, exhibitorData] = await Promise.all([
        api.get('/registrations/mine'),
        api.get('/exhibitors').catch(() => null),
      ])
      setRegistrations(registrationData.registrations)
      if (exhibitorData) setExhibitorCount(exhibitorData.exhibitors.length)
    } catch {
      setRegistrations((current) => current ?? [])
    }
  }, [])

  useEffect(() => {
    refreshOverview()
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') refreshOverview()
    }
    const timer = window.setInterval(refreshWhenVisible, 30000)
    window.addEventListener('focus', refreshOverview)
    document.addEventListener('visibilitychange', refreshWhenVisible)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', refreshOverview)
      document.removeEventListener('visibilitychange', refreshWhenVisible)
    }
  }, [refreshOverview])

  const upcomingSessions = (registeredSessions ?? [])
    .slice()
    .sort((a, b) => {
      const aTime = new Date(a.startTime).getTime() || 0
      const bTime = new Date(b.startTime).getTime() || 0
      const now = Date.now()
      const aFuture = aTime >= now
      const bFuture = bTime >= now
      if (aFuture && !bFuture) return -1
      if (!aFuture && bFuture) return 1
      return aTime - bTime
    })
    .slice(0, 5)

  const upcomingEventCount = (registrations ?? []).filter((registration) =>
    registration.status === 'registered'
  ).length

  if (registrations === null) {
    return <AttendeeOverviewSkeleton />
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
      className="space-y-5 sm:space-y-6 lg:space-y-8"
    >
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-r from-[#0B1522] via-[#0E1E2E] to-[#08111A] p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 h-64 w-64 rounded-full bg-[#0E4B5E]/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DF9638]/40 bg-[#DF9638]/10 px-3 py-1 text-[11px] font-semibold text-[#DF9638] mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              <span>VIP Delegate Portal · Active Experience</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Welcome back, {user?.name?.split(' ')[0] ?? 'Delegate'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-white/60">
              Your personalized itinerary, registered keynote sessions, and live venue access badge for Encore exhibitions worldwide.
            </p>
          </div>

          <div className="flex flex-row items-center gap-3 shrink-0">
            <Link to="/attendee/browse-schedule" className="inline-flex shrink-0">
              <Button variant="primary" size="md" className="whitespace-nowrap">
                Browse Full Schedule
              </Button>
            </Link>
            <Link to="/attendee/discover" className="inline-flex shrink-0">
              <Button variant="outline" size="md" className="whitespace-nowrap">
                Discover Summits
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          label="Upcoming Events" 
          value={upcomingEventCount} 
          delta={upcomingEventCount > 0 ? "Active Passes" : "No upcoming passes"}
          deltaTone={upcomingEventCount > 0 ? "approved" : "neutral"}
          icon={Ticket} 
        />
        <StatCard 
          label="Registered Sessions" 
          value={registeredSessions?.length || 0} 
          delta={`${upcomingSessions.length} upcoming`}
          deltaTone="accent"
          icon={CalendarClock} 
        />
        <StatCard 
          label="Saved Keynotes" 
          value={bookmarkedSessions?.length || 0} 
          delta="In personal wishlist"
          deltaTone="neutral"
          icon={Bookmark} 
        />
        <StatCard 
          label="Notifications & Alerts" 
          value={unreadCount} 
          delta={unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'} 
          deltaTone={unreadCount > 0 ? 'pending' : 'neutral'} 
          icon={Bell} 
        />
      </div>

      {/* Quick Action Navigation Grid */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-wider text-white/40 mb-3">
          Quick Access Portals
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Link
            to="/attendee/discover"
            className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-4 transition-[border-color,background-color] hover:border-[#E5DAC8]/40 hover:bg-[#112232]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-[#E5DAC8] group-hover:scale-105 transition-transform">
              <Compass className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <h3 className="font-display text-sm font-semibold text-white">Find Events</h3>
              <p className="mt-0.5 text-xs text-white/50">Explore global exhibitions</p>
            </div>
          </Link>

          <Link
            to="/attendee/browse-schedule"
            className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-4 transition-[border-color,background-color] hover:border-[#E5DAC8]/40 hover:bg-[#112232]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-[#DF9638] group-hover:scale-105 transition-transform">
              <Calendar className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <h3 className="font-display text-sm font-semibold text-white">Session Matrix</h3>
              <p className="mt-0.5 text-xs text-white/50">Workshops & keynotes</p>
            </div>
          </Link>

          <Link
            to="/attendee/venue"
            className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-4 transition-[border-color,background-color] hover:border-[#E5DAC8]/40 hover:bg-[#112232]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-cyan-400 group-hover:scale-105 transition-transform">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <h3 className="font-display text-sm font-semibold text-white">3D Floor Map</h3>
              <p className="mt-0.5 text-xs text-white/50">Halls, booths & navigation</p>
            </div>
          </Link>

          <Link
            to="/attendee/exhibitors"
            className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-4 transition-[border-color,background-color] hover:border-[#E5DAC8]/40 hover:bg-[#112232]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-emerald-400 group-hover:scale-105 transition-transform">
              <Zap className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <h3 className="font-display text-sm font-semibold text-white">
                {exhibitorCount === null ? 'Loading…' : `${exhibitorCount} Exhibitors`}
              </h3>
              <p className="mt-0.5 text-xs text-white/50">Meet enterprise brands</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Main Content 2-Column Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column (2 Cols) */}
        <div className="space-y-6 lg:col-span-2">
          {/* Active Event Passes */}
          {registrations.length > 0 && (
            <Card padded={false}>
              <div className="p-5 sm:p-6">
                <CardHeader 
                  title="My Event Passes" 
                  subtitle="Confirmed registrations and verified digital entrance credentials" 
                  action={
                    <Link to="/attendee/registrations">
                      <Button variant="text" size="sm">
                        View all passes <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </Link>
                  }
                />
              </div>

              <div className="border-t border-white/[0.08] divide-y divide-white/[0.06]">
                {registrations.map((reg) => (
                  <div key={reg._id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#DF9638]/20 to-[#E5DAC8]/10 text-[#DF9638] border border-[#DF9638]/30">
                        <Award className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-400 uppercase">
                            {reg.tier || 'Confirmed Pass'}
                          </span>
                          <span className="text-xs text-white/40">{reg.event?.startDate ? formatDateRange(reg.event.startDate, reg.event.endDate) : 'Confirmed'}</span>
                        </div>
                        <h4 className="mt-1 text-sm font-semibold text-white truncate">{reg.event?.title || 'Encore Summit Pass'}</h4>
                        <p className="text-xs text-white/50 truncate flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3 text-[#E5DAC8]" />
                          <span>{reg.event?.venue || 'Executive Center'}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <Link to={`/badge/${reg._id}`}>
                        <Button variant="outline" size="sm">
                          <QrCode className="h-3.5 w-3.5 mr-1 text-[#DF9638]" /> View Pass
                        </Button>
                      </Link>
                      {reg.event?._id && (
                        <Link to={`/events/${reg.event._id}`}>
                          <Button variant="text" size="sm">
                            Event <ArrowRight className="h-3.5 w-3.5 ml-1" />
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Registered / Scheduled Sessions */}
          <Card padded={false}>
            <div className="p-5 sm:p-6">
              <CardHeader 
                title="My Registered Sessions" 
                subtitle="Your reserved seats across keynote auditoriums" 
                action={
                  <Link to="/attendee/browse-schedule">
                    <Button variant="text" size="sm">
                      View full matrix <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </Link>
                }
              />
            </div>

            {upcomingSessions.length > 0 ? (
              <ul className="divide-y divide-white/[0.06] border-t border-white/[0.08]">
                {upcomingSessions.map((session) => (
                  <li key={session._id} className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between transition-colors hover:bg-white/[0.02]">
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-white">
                        <Clock className="h-5 w-5 text-[#E5DAC8]" />
                      </div>
                      <div>
                        <h4 className="font-display text-sm font-semibold text-white">{session.title}</h4>
                        <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-white/50">
                          <span>{formatDateTime(session.startTime)}</span>
                          <span>·</span>
                          <span className="text-[#DF9638]">{session.room ?? 'Main Auditorium'}</span>
                          {session.event?.title && (
                            <>
                              <span>·</span>
                              <span className="text-white/70">{session.event.title}</span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 text-[10px] font-semibold text-emerald-400">
                        Reserved
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="border-t border-white/[0.08] p-6">
                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 text-center">
                  <CalendarClock className="mx-auto h-8 w-8 text-white/30" />
                  <h4 className="mt-2 text-sm font-semibold text-white">No Upcoming Sessions Reserved Yet</h4>
                  <p className="mt-1 text-xs text-white/50 max-w-sm mx-auto">
                    Reserve seats for keynote presentations, panels, and live workshops before they reach full room capacity.
                  </p>
                  <Link to="/attendee/browse-schedule" className="mt-4 inline-block">
                    <Button variant="outline" size="sm">
                      Explore Upcoming Sessions
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </Card>

          {/* Curated Recommendations */}
          <Card padded={false}>
            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-semibold text-white">Curated Masterclasses & Keynotes</h3>
                  <p className="text-xs text-white/50">Hand-picked by event directors based on trending technology tracks</p>
                </div>
                <span className="rounded-full bg-[#DF9638]/10 border border-[#DF9638]/30 px-2.5 py-0.5 text-[10px] font-semibold text-[#DF9638]">
                  Recommended
                </span>
              </div>
            </div>

            <div className="border-t border-white/[0.08] divide-y divide-white/[0.06]">
              {fallbackRecommended.map((item) => (
                <div key={item._id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:bg-white/[0.02]">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-white/10 px-2 py-0.5 text-[9px] font-semibold text-[#E5DAC8] uppercase">
                        {item.tag}
                      </span>
                      <span className="text-xs text-white/40">{item.time}</span>
                    </div>
                    <h4 className="mt-1 text-sm font-semibold text-white">{item.title}</h4>
                    <p className="mt-0.5 text-xs text-white/50">
                      Speaker: <span className="text-white/80">{item.speaker}</span> · {item.stage}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-emerald-400 font-medium">
                      {item.seatsLeft} seats left
                    </span>
                    <Link to="/attendee/browse-schedule">
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column (1 Col) - Digital Pass & Venue Info */}
        <div className="space-y-6">
          {/* Digital Badge Pass */}
          <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-[#122334] via-[#0E1A26] to-[#070D14] p-6 shadow-2xl">
            {/* Holographic light bar */}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-cyan-400 via-[#E5DAC8] to-[#DF9638]" />
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest text-[#E5DAC8] uppercase">
                ENCORE VIP ACCESS
              </span>
              <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold text-emerald-400">
                <CheckCircle2 className="h-3 w-3" /> VERIFIED
              </span>
            </div>

            <div className="mt-6 flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/[0.06] border border-white/10 text-white shadow-inner">
                <QrCode className="h-9 w-9 text-[#E5DAC8]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-white/50 uppercase tracking-wider">Badge Holder</p>
                <h4 className="truncate font-display text-base font-bold text-white">
                  {user?.name ?? 'Encore Attendee'}
                </h4>
                <p className="truncate text-xs text-[#DF9638] font-medium">
                  {user?.email}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl border border-white/[0.06] bg-black/30 p-3 text-xs">
              <div>
                <p className="text-[10px] text-white/40 uppercase">Access Level</p>
                <p className="font-semibold text-white">All-Access Pass</p>
              </div>
              <div>
                <p className="text-[10px] text-white/40 uppercase">Fast-Track Lane</p>
                <p className="font-semibold text-emerald-400">Gate 3 · Priority</p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between pt-2 text-[11px] text-white/40 border-t border-white/[0.06]">
              <span>ID: ENC-{user?.id?.slice(-6)?.toUpperCase() ?? '779210'}</span>
              <span>NFC Enabled</span>
            </div>

            <Link
              to={`/badge/${registrations?.[0]?._id || user?._id || 'guest'}`}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E5DAC8] to-[#DF9638] py-2.5 text-xs font-bold text-[#070D14] shadow-md transition-[transform,filter] hover:brightness-110 active:scale-[0.98]"
            >
              <QrCode className="h-4 w-4" />
              <span>Open & Print Official Badge</span>
            </Link>
          </div>

          {/* Venue & Logistics Help Card */}
          <Card>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-[#E5DAC8]">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-white">Concierge & Transit</h3>
                <p className="text-xs text-white/50">The Obsidian Dome Campus</p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 text-xs text-white/70">
              <div className="flex items-start justify-between rounded-xl bg-white/[0.02] p-2.5 border border-white/[0.04]">
                <span className="text-white/40">Metro Station</span>
                <span className="font-medium text-white">Apex Terminal Line (Exit B)</span>
              </div>
              <div className="flex items-start justify-between rounded-xl bg-white/[0.02] p-2.5 border border-white/[0.04]">
                <span className="text-white/40">High-Speed Wi-Fi</span>
                <span className="font-mono text-[#E5DAC8]">Encore-Executive (Pass: 2026)</span>
              </div>
              <div className="flex items-start justify-between rounded-xl bg-white/[0.02] p-2.5 border border-white/[0.04]">
                <span className="text-white/40">Direct Concierge</span>
                <span className="text-white">+1 (800) 482-9910</span>
              </div>
            </div>

            <Link to="/venue" className="mt-4 block">
              <Button variant="outline" size="sm" className="w-full justify-center">
                Explore Venue Guide <ExternalLink className="h-3 w-3 ml-1.5" />
              </Button>
            </Link>
          </Card>
        </div>
      </div>

    </motion.div>
  )
}

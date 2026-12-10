import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  ClipboardList, MapPinned, MessageSquare, FileCheck2, 
  Sparkles, Plus, Store, CheckCircle2, Clock, ShieldCheck, 
  ArrowRight, Layers, FileText, Building2, ShieldAlert
} from 'lucide-react'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useNotifications } from '@/hooks/useNotifications'
import Card, { CardHeader } from '@/components/common/Card'
import StatCard from '@/components/common/StatCard'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import { LoadingState } from '@/components/common/AsyncState'

export default function ExhibitorOverview() {
  const { user } = useAuth()
  
  if (user?.role !== 'exhibitor' && user?.role !== 'admin') {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <ShieldAlert className="h-12 w-12 text-rose-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
          <p className="text-white/60">This panel is only accessible to exhibitors and administrators.</p>
        </div>
      </div>
    )
  }
  const { unreadCount } = useNotifications()
  const [applications, setApplications] = useState(null)
  const [boothCount, setBoothCount] = useState(0)
  const [profileComplete, setProfileComplete] = useState(0)

  useEffect(() => {
    if (!user) return
    const userId = user.id || user._id
    ;(async () => {
      try {
        const [{ applications: apps }, { booths }, { profile }] = await Promise.all([
          api.get('/applications/mine').catch(() => ({ applications: [] })),
          userId ? api.get(`/exhibitors/${userId}`).catch(() => ({ booths: [] })) : Promise.resolve({ booths: [] }),
          api.get('/exhibitors/me').catch(() => ({ profile: {} })),
        ])
        setApplications(apps || [])
        setBoothCount(booths?.length || 0)

        const fields = [
          profile?.companyName, 
          profile?.description, 
          profile?.categories?.length, 
          profile?.website, 
          profile?.contactEmail
        ]
        setProfileComplete(Math.round((fields.filter(Boolean).length / fields.length) * 100))
      } catch (err) {
        setApplications([])
        setBoothCount(0)
        setProfileComplete(40)
      }
    })()
  }, [user])

  const pending = applications?.filter((a) => a.status === 'pending').length ?? 0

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
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5DAC8]/40 bg-[#E5DAC8]/10 px-3 py-1 text-[11px] font-semibold text-[#E5DAC8] mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Enterprise Exhibitor Portal</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Welcome, {user?.companyName ?? user?.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-white/60">
              Manage your exhibition booth placements, track organizer reviews, upload compliance documents, and showcase products to thousands of registered summit delegates.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <Link to="/exhibitor/discover" className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="md"
                className="w-full sm:w-48 h-11 justify-center whitespace-nowrap shadow-lg font-semibold text-xs tracking-wide"
              >
                <Plus className="h-4 w-4 mr-1.5 shrink-0" /> Apply for Booth
              </Button>
            </Link>

            <Link to="/exhibitor/profile" className="w-full sm:w-auto">
              <Button
                variant="outline"
                size="md"
                className="w-full sm:w-48 h-11 justify-center whitespace-nowrap border-white/15 bg-white/[0.04] hover:bg-white/10 hover:text-white font-semibold text-xs tracking-wide"
              >
                Edit Company Profile
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      {applications === null ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard 
            label="Active Applications" 
            value={applications.length} 
            delta={pending > 0 ? `${pending} awaiting organizer review` : 'All processed'} 
            deltaTone={pending > 0 ? 'pending' : 'approved'} 
            icon={ClipboardList} 
          />
          <StatCard 
            label="Confirmed Booths" 
            value={boothCount} 
            delta={boothCount > 0 ? "Ready on floorplan" : "No allocated booth"}
            deltaTone={boothCount > 0 ? "approved" : "neutral"}
            icon={MapPinned} 
          />
          <StatCard 
            label="Unread Messages" 
            value={unreadCount} 
            delta={unreadCount > 0 ? `${unreadCount} new notifications` : 'Up to date'}
            deltaTone={unreadCount > 0 ? 'accent' : 'neutral'}
            icon={MessageSquare} 
          />
          <StatCard 
            label="Profile Completeness" 
            value={`${profileComplete}%`} 
            delta={profileComplete >= 80 ? "Publicly listed" : "Complete bio for visibility"}
            deltaTone={profileComplete >= 80 ? "approved" : "pending"}
            icon={FileCheck2} 
          />
        </div>
      )}

      {/* Recent Activity & Deadlines */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader title="Recent Applications" subtitle="Latest booth submissions" />
          <div className="space-y-3">
            {applications?.slice(0, 3).map((app) => (
              <div key={app._id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <div>
                  <p className="text-sm font-semibold text-white">{app.event?.title || 'Event'}</p>
                  <p className="text-xs text-white/50">{app.createdAt ? new Date(app.createdAt).toLocaleDateString() : 'Recently'}</p>
                </div>
                <Badge variant={app.status === 'approved' ? 'success' : app.status === 'pending' ? 'warning' : 'neutral'}>
                  {app.status || 'pending'}
                </Badge>
              </div>
            ))}
            {!applications?.length && (
              <p className="text-sm text-white/50">No applications yet. <Link to="/exhibitor/discover" className="text-[#E5DAC8] underline">Apply for a booth</Link></p>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Quick Actions" subtitle="Common tasks" />
          <div className="space-y-3">
            <Link to="/exhibitor/discover" className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 hover:bg-white/[0.04] transition">
              <div className="flex items-center gap-3">
                <Store className="h-5 w-5 text-[#E5DAC8]" />
                <span className="text-sm font-medium text-white">Discover Events</span>
              </div>
              <ArrowRight className="h-4 w-4 text-white/50" />
            </Link>
            <Link to="/exhibitor/booths" className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 hover:bg-white/[0.04] transition">
              <div className="flex items-center gap-3">
                <MapPinned className="h-5 w-5 text-[#E5DAC8]" />
                <span className="text-sm font-medium text-white">My Booths</span>
              </div>
              <ArrowRight className="h-4 w-4 text-white/50" />
            </Link>
            <Link to="/exhibitor/profile" className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 hover:bg-white/[0.04] transition">
              <div className="flex items-center gap-3">
                <FileCheck2 className="h-5 w-5 text-[#E5DAC8]" />
                <span className="text-sm font-medium text-white">Company Profile</span>
              </div>
              <ArrowRight className="h-4 w-4 text-white/50" />
            </Link>
          </div>
        </Card>
      </div>

      {/* Quick Launch Control Strip */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-wider text-white/40 mb-3">
          Exhibitor Workflows
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Link
            to="/exhibitor/discover"
            className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-4 transition-[border-color,background-color] hover:border-[#E5DAC8]/40 hover:bg-[#112232]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-[#E5DAC8] group-hover:scale-105 transition-transform">
              <Store className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <h3 className="font-display text-sm font-semibold text-white">Find Summits</h3>
              <p className="mt-0.5 text-xs text-white/50">Browse global events</p>
            </div>
          </Link>

          <Link
            to="/exhibitor/booths"
            className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-4 transition-[border-color,background-color] hover:border-[#E5DAC8]/40 hover:bg-[#112232]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-cyan-400 group-hover:scale-105 transition-transform">
              <Layers className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <h3 className="font-display text-sm font-semibold text-white">My Booths</h3>
              <p className="mt-0.5 text-xs text-white/50">Floor layout & power specs</p>
            </div>
          </Link>

          <Link
            to="/exhibitor/documents"
            className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-4 transition-[border-color,background-color] hover:border-[#E5DAC8]/40 hover:bg-[#112232]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-[#DF9638] group-hover:scale-105 transition-transform">
              <FileText className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <h3 className="font-display text-sm font-semibold text-white">Documents</h3>
              <p className="mt-0.5 text-xs text-white/50">Insurance & permits</p>
            </div>
          </Link>

          <Link
            to="/exhibitor/profile"
            className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-4 transition-[border-color,background-color] hover:border-[#E5DAC8]/40 hover:bg-[#112232]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-emerald-400 group-hover:scale-105 transition-transform">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <h3 className="font-display text-sm font-semibold text-white">Brand Directory</h3>
              <p className="mt-0.5 text-xs text-white/50">Public profile & logos</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Applications Table (2 Cols) */}
        <div className="lg:col-span-2">
          <Card padded={false}>
            <div className="p-5 sm:p-6">
              <CardHeader 
                title="My Booth Applications" 
                subtitle="Status across summits you've registered to exhibit at" 
                action={
                  <Link to="/exhibitor/discover">
                    <Button variant="text" size="sm">
                      New Application <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </Link>
                }
              />
            </div>
            {applications && applications.length === 0 ? (
              <div className="border-t border-white/[0.08] p-8 text-center">
                <Store className="mx-auto h-8 w-8 text-white/30" />
                <h4 className="mt-2 text-sm font-semibold text-white">No Active Applications</h4>
                <p className="mt-1 text-xs text-white/50 max-w-sm mx-auto">
                  You haven&apos;t applied to exhibit at any events yet. Explore upcoming summits to choose your ideal booth location.
                </p>
                <Link to="/exhibitor/discover" className="mt-4 inline-block">
                  <Button variant="primary" size="sm">
                    Browse Exhibitions
                  </Button>
                </Link>
              </div>
            ) : (
              applications && (
                <>
                <div className="hidden overflow-x-auto border-t border-white/[0.08] md:block">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.06] bg-white/[0.02] text-left text-xs font-semibold uppercase tracking-wider text-white/50">
                        <th className="px-6 py-3.5">Event</th>
                        <th className="px-6 py-3.5">Booth Code</th>
                        <th className="px-6 py-3.5">Status</th>
                        <th className="px-6 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {applications.map((app) => (
                        <tr key={app._id} className="transition-colors hover:bg-white/[0.02]">
                          <td className="px-6 py-4 font-medium text-white">{app.event?.title ?? 'Encore Exhibition'}</td>
                          <td className="px-6 py-4 font-mono text-xs text-[#E5DAC8]">{app.requestedBooth?.code ?? 'Auto-Allocated'}</td>
                          <td className="px-6 py-4">
                            <Badge tone={app.status}>{app.status[0].toUpperCase() + app.status.slice(1)}</Badge>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <Link to="/exhibitor/booths">
                              <Button variant="outline" size="sm">View</Button>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="divide-y divide-white/[0.06] border-t border-white/[0.08] md:hidden">
                  {applications?.map((app) => (
                    <article key={app._id} className="space-y-3 p-4">
                      <div className="flex min-w-0 items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="break-words text-sm font-semibold text-white">{app.event?.title ?? 'Encore Exhibition'}</p>
                          <p className="mt-1 text-xs text-white/55">Booth: <span className="font-mono text-[#E5DAC8]">{app.requestedBooth?.code ?? 'Auto-Allocated'}</span></p>
                        </div>
                        <Badge tone={app.status}>{app.status[0].toUpperCase() + app.status.slice(1)}</Badge>
                      </div>
                      <Link to="/exhibitor/booths" className="inline-flex">
                        <Button variant="outline" size="sm">View booth</Button>
                      </Link>
                    </article>
                  ))}
                </div>
                </>
              )
            )}
          </Card>
        </div>

        {/* Right Column: Readiness Checklist & Guidance */}
        <div className="space-y-6">
          <Card>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-[#E5DAC8]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-white">Exhibitor Checklist</h3>
                <p className="text-xs text-white/50">Prerequisites before move-in day</p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-start gap-3 rounded-xl border border-white/[0.04] bg-white/[0.02] p-3 text-xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Company Bio & Logo</p>
                  <p className="text-white/50">Required for official delegate handbook</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-white/[0.04] bg-white/[0.02] p-3 text-xs">
                <Clock className="h-4 w-4 text-[#DF9638] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Liability Certificate</p>
                  <p className="text-white/50">Submit proof of coverage (due 14 days prior)</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-white/[0.04] bg-white/[0.02] p-3 text-xs">
                <Clock className="h-4 w-4 text-[#DF9638] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">AV & High-Speed Power</p>
                  <p className="text-white/50">Select single-phase or three-phase power</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-white/[0.04] bg-white/[0.02] p-3 text-xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Staff Badges (4 Allocated)</p>
                  <p className="text-white/50">Register booth team credentials</p>
                </div>
              </div>
            </div>

            <Link to="/exhibitor/documents" className="mt-4 block">
              <Button variant="outline" size="sm" className="w-full justify-center">
                Upload Compliance Docs
              </Button>
            </Link>
          </Card>
        </div>
      </div>

    </motion.div>
  )
}

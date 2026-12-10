import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarDays, MapPin, Compass, Clock, CheckCircle2, Lock, ArrowRight } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDateRange } from '@/lib/format'
import { useToast } from '@/components/common/Toaster'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

export default function AttendeeDiscover() {
  const navigate = useNavigate()
  const toast = useToast()
  const [events, setEvents] = useState(null)
  const [registeredIds, setRegisteredIds] = useState(new Set())
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('upcoming') // 'upcoming' | 'past'

  async function load() {
    setError('')
    try {
      const [{ events: evs }, { registrations }] = await Promise.all([
        api.get('/events'),
        api.get('/registrations/mine'),
      ])
      setEvents(evs || [])
      setRegisteredIds(new Set((registrations || []).map((r) => r.event?._id)))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load events')
    }
  }

  useEffect(() => {
    load()
  }, [])

  function handleRegister(event) {
    if (event.isInviteOnly) {
      toast?.info?.('This is an invite-only event. Visit the event page to request access via the waitlist.', {
        title: 'Invitation Required',
      })
      navigate(`/events/${event._id}`)
      return
    }
    // Route through the event detail page — it enforces pricing, badge info,
    // and the payment flow. Direct registration here would bypass payment.
    navigate(`/events/${event._id}`)
  }

  const now = new Date().getTime()

  const isEventPast = (ev) => {
    const end = ev.endDate ? new Date(ev.endDate).getTime() : (ev.startDate ? new Date(ev.startDate).getTime() : 0)
    return end > 0 && end < now
  }

  const upcomingEvents = (events || []).filter((e) => !isEventPast(e))
  const pastEvents = (events || []).filter((e) => isEventPast(e))

  const currentList = activeTab === 'upcoming' ? upcomingEvents : pastEvents

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">Discover events</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Explore upcoming summits, exhibitions, and past conferences.</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#0E1A26] p-1.5 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab('upcoming')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              activeTab === 'upcoming'
                ? 'bg-[#DF9638] text-[#070D14] shadow-md shadow-[#DF9638]/20'
                : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            <span>Upcoming ({upcomingEvents.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('past')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              activeTab === 'past'
                ? 'bg-[#DF9638] text-[#070D14] shadow-md shadow-[#DF9638]/20'
                : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Past Events ({pastEvents.length})</span>
          </button>
        </div>
      </div>

      {events === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}

      {events && currentList.length === 0 && (
        <EmptyState
          icon={Compass}
          title={activeTab === 'upcoming' ? 'No upcoming events right now' : 'No past events found'}
          description={activeTab === 'upcoming' ? 'Check back soon for upcoming platform gatherings and summits.' : 'Past event archives will appear here once events conclude.'}
        />
      )}

      {events && currentList.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {currentList.map((event) => {
            const isPast = isEventPast(event)
            const isRegistered = registeredIds.has(event._id)

            return (
              <Card key={event._id} className="relative overflow-hidden transition-all hover:border-[var(--color-bronze-500)]/40">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-block rounded-full bg-[var(--color-surface-sand)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-ink-taupe)]">
                    {event.category || 'General'}
                  </span>
                  {isPast ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold text-white/50">
                      <Clock className="h-3 w-3" /> Concluded
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400">
                      Open
                    </span>
                  )}
                </div>

                <Link to={`/events/${event._id}`} target="_blank" rel="noreferrer">
                  <h3 className="mt-2.5 font-display text-lg font-semibold text-[var(--color-ink-charcoal)] hover:text-[#DF9638] transition-colors">
                    {event.title}
                  </h3>
                </Link>

                <div className="mt-2 flex flex-col gap-1 text-sm text-[var(--color-ink-taupe)]">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4 shrink-0 text-[#DF9638]" strokeWidth={1.75} />
                    {formatDateRange(event.startDate, event.endDate)}
                  </span>
                  {event.venue && (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 shrink-0 text-white/40" strokeWidth={1.75} />
                      {event.venue}
                    </span>
                  )}
                </div>

                <div className="mt-5 border-t border-white/[0.06] pt-4">
                  {isRegistered ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-status-approved-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--color-status-approved)]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Registered
                    </span>
                  ) : event.isInviteOnly ? (
                    <Link
                      to={`/events/${event._id}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#DF9638]/30 bg-[#DF9638]/10 px-3.5 py-1.5 text-xs font-semibold text-[#DF9638] transition hover:bg-[#DF9638]/20"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      Invite Only — View Event
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  ) : isPast ? (
                    <span className="text-xs text-white/40 italic">
                      Registrations closed
                    </span>
                  ) : (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => handleRegister(event)}
                    >
                      Register
                    </Button>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

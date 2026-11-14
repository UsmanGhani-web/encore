import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ShieldCheck, Compass, Store, CalendarClock, MapPin, ArrowRight, Sparkles, Users, CalendarDays,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { roleMeta } from '@/config/navigation'
import { api } from '@/lib/api'
import { formatDateRange } from '@/lib/format'
import { LogoFull } from '@/components/common/Logo'
import Button from '@/components/common/Button'
import Badge from '@/components/common/Badge'
import PublicHeader from '@/components/navigation/PublicHeader'
import PublicFooter from '@/components/navigation/PublicFooter'

const pillars = [
  { icon: CalendarClock, role: 'Organizers', title: 'Run the whole show', text: 'Publish events, curate exhibitors, design booths and drive schedules from a single command surface.' },
  { icon: Store, role: 'Exhibitors', title: 'Win the floor', text: 'Apply to events, claim premium booths and track approvals the moment they happen.' },
  { icon: Compass, role: 'Attendees', title: 'Never miss a moment', text: 'Discover events, register for sessions and build a personal schedule that travels with you.' },
  { icon: ShieldCheck, role: 'Admins', title: 'Oversee everything', text: 'Govern organizers, events and every audit trail across the platform with total visibility.' },
]

const stats = [
  { icon: Users, value: '4 roles', label: 'One connected platform' },
  { icon: CalendarDays, value: 'End to end', label: 'Discovery to debrief' },
  { icon: Sparkles, value: 'Real time', label: 'Approvals & updates' },
]

export default function Landing() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [events, setEvents] = useState(null)

  useEffect(() => {
    if (!loading && user) navigate(roleMeta[user.role].base, { replace: true })
  }, [loading, user, navigate])

  useEffect(() => {
    api
      .get('/events')
      .then(({ events: data }) => setEvents(data.slice(0, 3)))
      .catch(() => setEvents([]))
  }, [])

  return (
    <div className="min-h-screen bg-[var(--color-surface-inverse)] text-[var(--color-ink-inverse)]">
      <PublicHeader />

      {/* ============ HERO — cinematic dark ============ */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(900px 420px at 15% 0%, rgba(193,151,119,0.22), transparent 60%), radial-gradient(700px 380px at 90% 20%, rgba(170,181,186,0.16), transparent 55%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--color-surface-inverse)] to-transparent"
        />

        <div className="relative mx-auto max-w-6xl px-5 pt-20 pb-24 text-center sm:px-8 sm:pt-28 sm:pb-32">
          <div className="mb-8 flex animate-fade-in-up justify-center">
            <LogoFull tone="light" className="h-32 w-auto sm:h-40" />
          </div>

          <h2 className="animate-fade-in-up font-display text-sm font-black tracking-[0.24em] text-[var(--color-bronze-400)] uppercase mt-1">
            Events · Exhibitions · Beyond
          </h2>

          <h1 className="animate-fade-in-up mx-auto mt-5 max-w-3xl font-display text-4xl leading-[1.05] font-semibold text-balance text-[var(--color-ink-inverse)] sm:text-6xl">
            Where events find their{' '}
            <span className="text-[var(--color-bronze-400)]">audience</span>
          </h1>

          <p className="animate-fade-in-up mx-auto mt-6 max-w-xl text-md text-[var(--color-ink-inverse)]/70 sm:text-lg">
            One platform for organizers, exhibitors and attendees — from first discovery
            to the final standing ovation.
          </p>

          <div className="animate-fade-in-up mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button variant="brand" size="lg" onClick={() => navigate('/register')}>
              Create an account
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate('/events')}
              className="border-[var(--color-hairline-inverse)] text-[var(--color-ink-inverse)] hover:bg-[var(--color-ink-inverse)]/10"
            >
              Browse events
            </Button>
          </div>

          <dl className="mx-auto mt-16 grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col items-center gap-1.5">
                <s.icon className="h-5 w-5 text-[var(--color-bronze-400)]" strokeWidth={1.5} />
                <dt className="font-display text-lg font-semibold text-[var(--color-ink-inverse)]">{s.value}</dt>
                <dd className="text-xs text-[var(--color-ink-inverse)]/55">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ============ PILLARS ============ */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="accent" className="mb-4">
            Built for every role
          </Badge>
          <h2 className="font-display text-3xl font-semibold text-[var(--color-ink-inverse)] sm:text-4xl">
            A workspace for each side of the stage
          </h2>
          <p className="mt-4 text-[var(--color-ink-inverse)]/60">
            Encore gives every participant exactly the tools they need — and nothing they don't.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p, i) => (
            <div
              key={p.title}
              className="animate-fade-in-up rounded-2xl border border-[var(--color-hairline-inverse)] bg-[var(--color-surface-inverse-raised)] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-bronze-500)]/50"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-bronze-500)]/15 text-[var(--color-bronze-400)]">
                <p.icon className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <p className="mt-4 text-micro font-semibold tracking-[0.14em] text-[var(--color-bronze-400)] uppercase">
                {p.role}
              </p>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-[var(--color-ink-inverse)]">{p.title}</h3>
              <p className="mt-2 text-sm text-[var(--color-ink-inverse)]/60">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============ FEATURED EVENTS ============ */}
      {events && events.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <Badge tone="accent" className="mb-3">
                Now booking
              </Badge>
              <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-inverse)] sm:text-3xl">
                Happening soon
              </h2>
            </div>
            <Link
              to="/events"
              className="flex items-center gap-1.5 text-sm font-semibold text-[var(--color-bronze-400)] transition-colors hover:text-[var(--color-bronze-300)]"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {events.map((event) => (
              <Link
                key={event._id}
                to={`/events/${event._id}`}
                className="group flex flex-col rounded-2xl border border-[var(--color-hairline-inverse)] bg-[var(--color-surface-inverse-raised)] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-bronze-500)]/50"
              >
                <span className="inline-flex w-fit rounded-full bg-[var(--color-bronze-500)]/15 px-2.5 py-1 text-micro font-semibold tracking-wide text-[var(--color-bronze-400)] uppercase">
                  {event.category}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-[var(--color-ink-inverse)]">
                  {event.title}
                </h3>
                <div className="mt-auto pt-4 text-sm text-[var(--color-ink-inverse)]/60">
                  <div className="flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4" strokeWidth={1.75} />
                    {formatDateRange(event.startDate, event.endDate)}
                  </div>
                  {event.venue && (
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" strokeWidth={1.75} />
                      {event.venue}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ============ CTA ============ */}
      <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[var(--color-bronze-500)]/30 bg-gradient-to-br from-[var(--color-bronze-500)]/15 to-transparent px-6 py-16 text-center sm:px-16">
          <h2 className="font-display text-3xl font-semibold text-[var(--color-ink-inverse)] sm:text-4xl">
            Ready for your encore?
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[var(--color-ink-inverse)]/70">
            Join the platform bringing organizers, exhibitors and attendees together.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button variant="brand" size="lg" onClick={() => navigate('/register')}>
              Get started free
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate('/about')}
              className="border-[var(--color-hairline-inverse)] text-[var(--color-ink-inverse)] hover:bg-[var(--color-ink-inverse)]/10"
            >
              Learn more
            </Button>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}


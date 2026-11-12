import { Link } from 'react-router-dom'
import { CalendarDays, MapPin } from 'lucide-react'
import clsx from 'clsx'
import { formatDateRange } from '@/lib/format'
import Reveal from './Reveal'

/** FeaturedEvents — staggered cards with category chips. */
export default function FeaturedEvents({ events = [], className }) {
  if (!events || events.length === 0) {
    return (
      <section className={clsx('py-16 text-center', className)}>
        <p className="text-sm text-[var(--color-ink-taupe)]">No published events yet.</p>
      </section>
    )
  }

  return (
    <section className={clsx('py-16 sm:py-20', className)}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-micro font-semibold tracking-[0.2em] text-[var(--color-bronze-700)] uppercase">
              Upcoming
            </p>
            <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)] sm:text-3xl">
              Events coming soon
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-bronze-700)] transition-colors hover:text-[var(--color-bronze-500)]"
          >
            View all <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event, i) => (
            <Reveal key={event._id} delay={i * 0.07} duration={0.5} viewport={0.12}>
              <Link
                to={`/events/${event._id}`}
                className="group flex flex-col rounded-2xl border border-[var(--color-hairline)] bg-[var(--color-surface-pure)] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-bronze-500)]/40 hover:shadow-raised"
              >
                <span className="inline-flex w-fit rounded-full bg-[var(--color-bronze-500)]/10 px-2.5 py-1 text-micro font-semibold tracking-wide text-[var(--color-bronze-700)] uppercase">
                  {event.category}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-[var(--color-ink-charcoal)]">
                  {event.title}
                </h3>
                <div className="mt-auto pt-4 flex items-center gap-3 text-sm text-[var(--color-ink-charcoal)]/60">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    {formatDateRange(event.startDate, event.endDate)}
                  </span>
                  {event.venue && (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      {event.venue}
                    </span>
                  )}
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

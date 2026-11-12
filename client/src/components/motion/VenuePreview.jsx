import { Navigation } from 'lucide-react'
import clsx from 'clsx'
import Reveal from './Reveal'

/** VenuePreview — venue floor-plan entry thumbnail with key details. */
export default function VenuePreview({ venue, location, capacity, scheduleLabel, className }) {
  return (
    <Reveal className={clsx('py-16 sm:py-20', className)}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-10 text-center">
          <p className="mb-2 text-micro font-semibold tracking-[0.2em] text-[var(--color-bronze-700)] uppercase">
            Venue
          </p>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)] sm:text-3xl">
            Immersive venue preview
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-[var(--color-ink-charcoal)]/65">
            Get the full picture before you book. Floor plans, room layouts and session zones.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[var(--color-hairline)] bg-[var(--color-surface-raised)] shadow-lg">
          <div className="grid grid-cols-1 gap-5 p-5 sm:p-8 lg:grid-cols-5">
            {/* Floor plan placeholder */}
            <div className="bg-[var(--color-surface-sunken)] relative aspect-[4/3] flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center">
                <svg
                  aria-hidden="true"
                  width="220"
                  height="160"
                  viewBox="0 0 220 160"
                  className="w-full max-w-[240px] text-[var(--color-bronze-500)]"
                >
                  <rect x="20" y="20" width="180" height="120" rx="6" className="fill-[var(--color-surface-inverse)] stroke-[var(--color-bronze-500)]" strokeWidth={2} />
                  {[50, 100, 150].map((x) => (
                    <g key={x}>
                      <rect x={x} y="20" width="20" height="80" rx="2" className="fill-[var(--color-ink-900)]"/>
                      <rect x={x - 10} y="40" width="40" height="12" rx="2" className="fill-[var(--color-bronze-500)]" />
                    </g>
                  ))}
                  {[40, 85, 130, 160].map((y) => (
                    <g key={y}>
                      <rect x="20" y={y} width="180" height="20" rx="2" className="fill-[var(--color-ink-900)]" />
                      <rect x="40" y={y - 8} width="12" height="36" rx="2" className="fill-[var(--color-bronze-500)]" />
                    </g>
                  ))}
                  <circle cx="50" cy="40" r="8" className="fill-[var(--color-bronze-500)]" />
                  <circle cx="150" cy="130" r="10" className="fill-[var(--color-bronze-500)]" />
                  <rect x="120" y="60" width="32" height="32" rx="4" className="fill-[var(--color-bronze-500)] stroke-[var(--color-bronze-700)]" strokeWidth={2} />
                </svg>
              </div>
            </div>

            <div className="lg:col-span-3 flex flex-col justify-center">
              <div className="grid grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <p className="text-micro font-semibold tracking-wide text-[var(--color-bronze-700)] uppercase">
                    Venue
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-[var(--color-ink-charcoal)]">
                    {venue}
                  </h3>
                </div>
                <div>
                  <p className="text-micro font-semibold tracking-wide text-[var(--color-bronze-700)] uppercase">
                    Location
                  </p>
                  <p className="mt-1 text-sm text-[var(--color-ink-charcoal)]/65">{location}</p>
                </div>
                <div>
                  <p className="text-micro font-semibold tracking-wide text-[var(--color-bronze-700)] uppercase">
                    Capacity
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-[var(--color-ink-charcoal)]">
                    {capacity}
                  </p>
                </div>
                <div>
                  <p className="text-micro font-semibold tracking-wide text-[var(--color-bronze-700)] uppercase">
                    Schedule
                  </p>
                  <p className="mt-1 text-sm text-[var(--color-ink-charcoal)]/65">{scheduleLabel}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

       <div className="mt-6 text-center">
          <a
            href="#floor-plan"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-bronze-500)]/30 px-6 py-3 text-sm font-semibold text-[var(--color-bronze-700)] transition-all hover:bg-[var(--color-bronze-500)]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
          >
            <Navigation className="h-4 w-4" aria-hidden="true" />
            Explore the full floor plan
          </a>
        </div>
      </div>
    </Reveal>
    )
  }
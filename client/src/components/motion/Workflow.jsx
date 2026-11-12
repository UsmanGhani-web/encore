import { ClipboardList, MapPin, Store, Users } from 'lucide-react'
import clsx from 'clsx'
import Reveal from './Reveal'

const steps = [
  {
    icon: ClipboardList,
    step: '01',
    title: 'Plan your event',
    text: 'Set dates, venue, budget and goals. Our workflow keeps every decision in one place.',
  },
  {
    icon: MapPin,
    step: '02',
    title: 'Curate exhibitors',
    text: 'Review applications, shortlist candidates and manage the floor from the dashboard.',
  },
  {
    icon: Store,
    step: '03',
    title: 'Build booths',
    text: 'Claim premium booths, assign zones and design the layout that draws the crowd.',
  },
  {
    icon: Users,
    step: '04',
    title: 'Run the schedule',
    text: 'Publish sessions, drive registrations and track attendance in real time.',
  },
]

/** Workflow — four-step event-planning workflow. */
export default function Workflow({ className }) {
  return (
    <section className={clsx('py-16 sm:py-20 bg-[var(--color-surface-ivory)]', className)}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-10 text-center">
          <p className="mb-2 text-micro font-semibold tracking-[0.2em] text-[var(--color-bronze-700)] uppercase">
            Event planning
          </p>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)] sm:text-3xl">
            From concept to completion
          </h2>
        </div>

        <div className="relative">
          {/* Connecting line */}
          < div aria-hidden="true" className="absolute top-8 left-0 right-0 h-0.5 -z-0 bg-[var(--color-bronze-500)]/30" />
          <div className="flex flex-col gap-6 md:flex-row md:items-start">
            {steps.map(({ icon: Icon, step, title, text }, i) => (
              <Reveal key={step} delay={i * 0.1} duration={0.5} viewport={0.15}>
                <div className="flex gap-4 flex-col items-start text-center md:flex-row md:items-center md:text-left">
                  <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-bronze-500)]/10 text-[var(--color-bronze-700)]">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-3xl font-display font-bold text-[var(--color-bronze-500)]">
                      {step}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[var(--color-ink-charcoal)]">
                      {title}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--color-ink-charcoal)]/65">{text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

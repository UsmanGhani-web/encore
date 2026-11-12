import { CalendarClock, Store, Compass, ShieldCheck } from 'lucide-react'
import clsx from 'clsx'
import Reveal from './Reveal'

const pillars = [
  { icon: CalendarClock, role: 'Organizers', title: 'Run the whole show', text: 'Publish events, curate exhibitors, design booths and drive schedules from a single command surface.' },
  { icon: Store, role: 'Exhibitors', title: 'Win the floor', text: 'Apply to events, claim premium booths and track approvals the moment they happen.' },
  { icon: Compass, role: 'Attendees', title: 'Never miss a moment', text: 'Discover events, register for sessions and build a personal schedule that travels with you.' },
  { icon: ShieldCheck, role: 'Admins', title: 'Oversee everything', text: 'Govern organizers, events and every audit trail across the platform with total visibility.' },
]

/** WhyChooseUs — four-pillar section with staggered reveal. */
export default function WhyChooseUs({ className }) {
  return (
    <section className={clsx('py-16 sm:py-20 bg-[var(--color-surface-ivory)]', className)}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-10 text-center">
          <p className="mb-2 text-micro font-semibold tracking-[0.2em] text-[var(--color-bronze-700)] uppercase">
            The Encore difference
          </p>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)] sm:text-3xl">
            Built for the people who make things happen
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {pillars.map(({ icon: Icon, role, title, text }, i) => (
            <Reveal key={role} delay={i * 0.08} duration={0.5} viewport={0.15}>
              <div className="flex gap-4 rounded-2xl border border-[var(--color-hairline)] bg-[var(--color-surface-pure)] p-5 sm:p-6 transition-all duration-200 hover:border-[var(--color-bronze-500)]/30 hover:shadow-raised">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-bronze-500)]/10 text-[var(--color-bronze-700)]">
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-micro font-semibold tracking-wide text-[var(--color-bronze-700)] uppercase">
                    {role}
                  </p>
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
    </section>
  )
}

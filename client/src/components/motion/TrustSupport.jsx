import { Award, Clock, ShieldCheck, MessageSquare } from 'lucide-react'
import clsx from 'clsx'
import Reveal from './Reveal'

const stats = [
  { icon: ShieldCheck, value: '99.9%', label: 'Platform uptime' },
  { icon: Clock, value: '<24h', label: 'Response times' },
  { icon: Award, value: '120+', label: 'Events hosted' },
  { icon: MessageSquare, value: '24/7', label: 'Support' },
]

/** TrustSupport — trust badges and support links. */
export default function TrustSupport({ className }) {
  return (
    <section className={clsx('py-16 sm:py-20 bg-[var(--color-surface-ivory)]', className)}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <div className="mb-6 text-center lg:text-left">
              <p className="mb-2 text-micro font-semibold tracking-[0.2em] text-[var(--color-bronze-700)] uppercase">
                Trusted by organisers
              </p>
              <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)] sm:text-3xl">
                Reliability that keeps the show on the road
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {stats.map(({ icon: Icon, value, label }, i) => (
                <Reveal key={label} delay={i * 0.07} duration={0.45} viewport={0.2}>
                  <div className="flex items-center gap-3 rounded-xl border border-[var(--color-hairline)] bg-[var(--color-surface-pure)] p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-bronze-500)]/10 text-[var(--color-bronze-700)]">
                      <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-display text-xl font-bold text-[var(--color-ink-charcoal)]">{value}</p>
                      <p className="text-xs text-[var(--color-ink-charcoal)]/55">{label}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <Reveal delay={0.2} duration={0.5} viewport={0.2}>
              <div className="rounded-2xl border border-[var(--color-hairline)] bg-[var(--color-surface-pure)] p-6 sm:p-8">
                <p className="text-micro font-semibold tracking-wide text-[var(--color-bronze-700)] uppercase">
                  Support
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[var(--color-ink-charcoal)]">
                  We're ready when you need us
                </h3>
                <p className="mt-2 text-sm text-[var(--color-ink-charcoal)]/65">
                  From event planning to post-show debrief, our support team and documentation help
                  you every step of the way.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href="/contact"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--color-ink-charcoal)] px-5 text-sm font-semibold text-[var(--color-ink-inverse)] transition-colors hover:bg-[var(--color-ink-700)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
                  >
                    Contact support
                  </a>
                  <a
                    href="/help"
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--color-hairline-strong)] px-5 text-sm font-semibold text-[var(--color-ink-charcoal)] transition-colors hover:bg-[var(--color-surface-sand)]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
                  >
                    Help centre
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}

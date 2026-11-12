import { Link } from 'react-router-dom'
import clsx from 'clsx'
import Reveal from './Reveal'

/** FeaturedExhibitors — marquee-free, card-based director's cut of exhibitors. */
export default function FeaturedExhibitors({ exhibitors = [], className }) {
  return (
    <section className={clsx('py-16 sm:py-20 bg-[var(--color-surface-ivory)]', className)}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-10 text-center">
          <p className="mb-2 text-micro font-semibold tracking-[0.2em] text-[var(--color-bronze-700)] uppercase">
            Exhibitors
          </p>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)] sm:text-3xl">
            Meet the floor
          </h2>
          <p className="mx-auto mt-2 max-w-md text-[var(--color-ink-charcoal)]/65">
            Featured exhibitors trusted by event organisers and attendees alike.
          </p>
        </div>

        {!exhibitors || exhibitors.length === 0 ? (
          <div className="rounded-2xl border border-hairline bg-[var(--color-surface-pure)] p-8 text-center">
            <p className="text-sm text-[var(--color-ink-taupe)]">
              No exhibitors configured yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {exhibitors.map((exhibitor, i) => (
              <Reveal key={exhibitor._id ?? exhibitor.name} delay={i * 0.06} duration={0.45} viewport={0.15}>
                <Link
                  to={`/exhibitors/${exhibitor._id}`}
                  className="group flex flex-col rounded-2xl border border-[var(--color-hairline)] bg-[var(--color-surface-pure)] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-bronze-500)]/40 hover:shadow-raised"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-bronze-500)]/10 text-[var(--color-bronze-700)] transition-colors group-hover:bg-[var(--color-bronze-500)]/20">
                    <span className="text-lg font-display font-bold">
                      {exhibitor.name?.slice(0, 2)?.toUpperCase() || 'EX'}
                    </span>
                  </span>
                  <h3 className="mt-3 font-display text-base font-semibold text-[var(--color-ink-charcoal)]">
                    {exhibitor.name}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--color-ink-charcoal)]/55">{exhibitor.industry || 'Exhibitor'}</p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-micro font-semibold text-[var(--color-bronze-700)] transition-colors group-hover:text-[var(--color-bronze-500)]">
                    View profile <span aria-hidden="true">→</span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

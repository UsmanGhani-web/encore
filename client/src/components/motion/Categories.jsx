import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import clsx from 'clsx'
import Reveal from './Reveal'

/** Categories — browse-by-category grid. */
export default function Categories({ categories = [], className }) {
  return (
    <section className={clsx('py-16 sm:py-20 bg-[var(--color-surface-ivory)]', className)}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-10 text-center">
          <p className="mb-2 text-micro font-semibold tracking-[0.2em] text-[var(--color-bronze-700)] uppercase">
            Discover
          </p>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)] sm:text-3xl">
            Browse by category
          </h2>
        </div>

        {!categories || categories.length === 0 ? (
          <div className="rounded-2xl border border-hairline bg-[var(--color-surface-pure)] p-8 text-center">
            <p className="text-sm text-[var(--color-ink-taupe)]">
              No categories configured. Check back soon.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((cat, i) => (
              <Reveal
                key={cat._id ?? cat.name}
                delay={i * 0.06}
                duration={0.45}
                viewport={0.15}
              >
                <Link
                  to={`/events?category=${encodeURIComponent(cat.name)}`}
                  className="group flex flex-col items-center gap-3 rounded-2xl border border-[var(--color-hairline)] bg-[var(--color-surface-pure)] p-5 text-center transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-bronze-500)]/40 hover:shadow-raised"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-bronze-500)]/10 text-[var(--color-bronze-700)] transition-colors group-hover:bg-[var(--color-bronze-500)]/20">
                    <Compass className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="font-display text-base font-semibold text-[var(--color-ink-charcoal)]">
                    {cat.name}
                  </span>
                  <span className="text-micro text-[var(--color-ink-charcoal)]/50">
                    {cat.eventsCount || '0'} events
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

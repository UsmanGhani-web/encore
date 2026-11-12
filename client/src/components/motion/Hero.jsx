import { motion } from 'framer-motion'
import clsx from 'clsx'
import { ArrowRight } from 'lucide-react'

/**
 * Hero — left-aligned editorial hero (Velocity art direction).
 * Two columns: content LEFT (eyebrow → headline → subhead → CTAs → stats),
 * composed visual RIGHT (floating programme chips). Optional imageSrc replaces the visual.
 * Reduced-motion: single-direction reveal, no parallax.
 */
export default function Hero({
  eyebrow,
  headline,
  subhead,
  primaryLabel,
  primaryTo,
  secondaryLabel,
  secondaryTo,
  imageSrc,
  imageAlt,
  stats = [],
  children,
  className,
}) {
  return (
    <section className={clsx('relative overflow-hidden bg-[var(--color-surface-ivory)]', className)}>
      {/* Decorative champagne field — weighted right so left content stays crisp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(900px 520px at 88% 8%, rgba(18,78,98,0.18), transparent 62%), radial-gradient(700px 420px at 6% -10%, rgba(170,181,186,0.40), transparent 60%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-[var(--color-surface-ivory)] to-transparent"
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-start gap-12 px-5 pt-14 pb-16 sm:px-8 sm:pt-20 lg:grid-cols-12 lg:gap-10 lg:pt-24 lg:pb-24">
        {/* ── Content — LEFT ── */}
        <div className="lg:col-span-7 lg:pr-6">
          {eyebrow && (
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--color-hairline-strong)]/70 bg-[var(--color-white)]/70 px-3.5 py-1.5 text-micro font-semibold tracking-[0.18em] text-[var(--color-bronze-700)] uppercase backdrop-blur-sm">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--color-bronze-500)]" />
              {eyebrow}
            </p>
          )}

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="font-display mt-6 text-4xl leading-[1.08] font-bold tracking-tight text-[var(--color-ink-900)] sm:text-5xl lg:text-[3.5rem]"
          >
            {headline}
          </motion.h1>

          {subhead && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-xl text-lg leading-relaxed text-[var(--color-ink-taupe)] sm:text-xl"
            >
              {subhead}
            </motion.p>
          )}

          {/* CTAs — pill, professional */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            {primaryLabel && (
              <motion.a
                href={primaryTo}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.25 }}
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-[var(--color-teal-blue)] px-7 text-sm font-semibold text-[var(--color-ink-inverse)] shadow-[0_16px_32px_-16px_rgba(18,78,98,0.55)] transition-all duration-150 hover:bg-[var(--color-deep-teal)] hover:shadow-[0_20px_40px_-16px_rgba(5,72,93,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
              >
                {primaryLabel}
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" strokeWidth={2} aria-hidden="true" />
              </motion.a>
            )}
            {secondaryLabel && (
              <motion.a
                href={secondaryTo}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.35 }}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-[var(--color-hairline-strong)] bg-[var(--color-white)]/80 px-7 text-sm font-semibold text-[var(--color-ink-900)] backdrop-blur-sm transition-all duration-150 hover:border-[var(--color-bronze)] hover:bg-[var(--color-white)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
              >
                {secondaryLabel}
              </motion.a>
            )}
          </div>

          {/* Stats strip */}
          {stats.length > 0 && (
            <motion.dl
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-[var(--color-hairline)] pt-6"
            >
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="text-micro font-semibold tracking-[0.14em] text-[var(--color-ink-muted)] uppercase">{s.label}</dt>
                  <dd className="font-display mt-1 text-2xl font-semibold text-[var(--color-ink-900)]">{s.value}</dd>
                </div>
              ))}
            </motion.dl>
          )}

          {children}
        </div>

        {/* ── Visual — RIGHT ── */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden={imageSrc ? undefined : 'true'}
          className="relative lg:col-span-5 lg:pt-4"
        >
          {imageSrc ? (
            <div className="overflow-hidden rounded-[2rem] border border-[var(--color-hairline)] shadow-[0_32px_64px_-28px_rgba(26,25,19,0.35)]">
              <img src={imageSrc} alt={imageAlt} className="aspect-[4/5] w-full object-cover" loading="eager" />
            </div>
          ) : (
            <div className="relative mx-auto aspect-[5/4] w-full max-w-md">
              {/* Offset outline frame */}
              <div className="absolute -inset-3 rounded-[2.5rem] border border-[var(--color-bronze-500)]/40" />
              {/* Base panel — mini programme window */}
              <div className="absolute inset-0 rounded-[2rem] border border-[var(--color-hairline)] bg-[var(--color-white)] shadow-[0_32px_64px_-28px_rgba(26,25,19,0.3)]">
                <div className="flex items-center gap-1.5 border-b border-[var(--color-hairline)] px-5 py-4">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-bronze-500)]/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-cool-grey-100)]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-cool-grey-100)]" />
                  <span className="ml-auto text-[10px] font-semibold tracking-[0.16em] text-[var(--color-ink-muted)] uppercase">
                    encore.live
                  </span>
                </div>

                <div className="space-y-3 p-5">
                  {[
                    { tag: 'Conference', name: 'DevWorld 2026', meta: 'Hall A · 24–26 Mar' },
                    { tag: 'Trade show', name: 'DesignX Expo', meta: 'Hall C · 08–10 Apr' },
                    { tag: 'Seminar', name: 'Future of Retail', meta: 'Auditorium · 21 Apr' },
                  ].map((row, i) => (
                    <div
                      key={row.name}
                      className={clsx(
                        'flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border px-4 py-3',
                        i === 0
                          ? 'border-[var(--color-surface-inverse)] bg-[var(--color-surface-inverse)]'
                          : 'border-[var(--color-hairline)] bg-[var(--color-surface-base)]',
                      )}
                    >
                      <span
                        className={clsx(
                          'rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase',
                          i === 0
                            ? 'bg-[var(--color-bronze-500)]/20 text-[var(--color-bronze-400)]'
                            : 'bg-[var(--color-bronze-100)] text-[var(--color-bronze-700)]',
                        )}
                      >
                        {row.tag}
                      </span>
                      <span className={clsx('text-sm font-semibold', i === 0 ? 'text-[var(--color-ink-inverse)]' : 'text-[var(--color-ink-900)]')}>
                        {row.name}
                      </span>
                      <span className={clsx('ml-auto text-xs', i === 0 ? 'text-[var(--color-ink-inverse)]/60' : 'text-[var(--color-ink-muted)]')}>
                        {row.meta}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Floating confirmation chip */}
              <div className="absolute -right-3 -bottom-5 flex items-center gap-2.5 rounded-full border border-[var(--color-hairline)] bg-[var(--color-white)] px-4 py-2.5 shadow-[0_18px_36px_-16px_rgba(26,25,19,0.3)] sm:-right-7">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-status-approved-bg)]">
                  <span className="h-2 w-2 rounded-full bg-[var(--color-status-approved)]" />
                </span>
                <span className="text-xs font-semibold text-[var(--color-ink-900)]">Registration confirmed</span>
              </div>

              {/* Floating badge chip */}
              <div className="absolute -top-5 -left-3 rounded-full border border-[var(--color-hairline)] bg-[var(--color-white)] px-3.5 py-1.5 text-[11px] font-bold tracking-[0.12em] text-[var(--color-bronze-700)] uppercase shadow-[0_14px_28px_-14px_rgba(26,25,19,0.3)] sm:-left-7">
                Live programme
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  )
}

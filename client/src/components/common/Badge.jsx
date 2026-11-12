import clsx from 'clsx'

/**
 * Badge — status indicator. Always token-driven, dot + label.
 * Tones map 1:1 to semantic status colors. Sizes: sm / md.
 */
const tones = {
  approved: 'text-[var(--color-status-approved)] bg-[var(--color-status-approved-bg)]',
  pending: 'text-[var(--color-status-pending)] bg-[var(--color-status-pending-bg)]',
  rejected: 'text-[var(--color-status-rejected)] bg-[var(--color-status-rejected-bg)]',
  info: 'text-[var(--color-status-info)] bg-[var(--color-status-info-bg)]',
  neutral: 'text-[var(--color-status-neutral)] bg-[var(--color-status-neutral-bg)]',
  accent: 'text-[var(--color-bronze-700)] bg-[var(--color-bronze-100)]',
}

const sizes = {
  sm: 'px-2 py-0.5 text-micro',
  md: 'px-2.5 py-1 text-2xs',
}

export default function Badge({ tone = 'neutral', size = 'md', dot = true, className, children }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap',
        tones[tone] ?? tones.neutral,
        sizes[size],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  )
}


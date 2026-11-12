import clsx from 'clsx'

/**
 * Card — surface container.
 * Variants:
 *   default   Raised white surface (operational)
 *   sunken    Flat, tinted well (grouping, table shells)
 *   inverse   Dark cinematic surface (marketing)
 *   interactive  Adds hover lift for clickable cards
 */
const variants = {
  default: 'bg-[var(--color-surface-pure)] border-[var(--color-hairline)] shadow-[0_4px_24px_-8px_rgba(0,0,0,0.5)] text-white',
  sunken: 'bg-[var(--color-surface-sunken)] border-[var(--color-hairline)] text-white',
  inverse: 'bg-[var(--color-surface-raised)] border-[var(--color-hairline)] text-white',
  interactive:
    'bg-[var(--color-surface-pure)] border-[var(--color-hairline)] shadow-[0_4px_24px_-8px_rgba(0,0,0,0.5)] hover:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.7)] hover:border-[var(--color-hairline-strong)] hover:bg-[var(--color-surface-raised)] transition-all duration-200 cursor-pointer text-white',
}

export default function Card({
  className,
  padded = true,
  variant = 'default',
  as: Tag = 'div',
  children,
  ...props
}) {
  return (
    <Tag
      className={clsx(
        'rounded-2xl border',
        variants[variant],
        padded && 'p-5 sm:p-6',
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  )
}

export function CardHeader({ title, subtitle, action, className, titleId }) {
  return (
    <div className={clsx('mb-4 flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        <h3
          id={titleId}
          className="font-display text-base font-semibold text-[var(--color-ink-charcoal)] sm:text-lg"
        >
          {title}
        </h3>
        {subtitle && <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

export function CardFooter({ className, children }) {
  return (
    <div
      className={clsx(
        'mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4',
        className,
      )}
    >
      {children}
    </div>
  )
}


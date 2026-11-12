import clsx from 'clsx'

/**
 * Tabs — controlled segmented control.
 * items: [{ value, label, count }]. Renders an accessible tablist.
 */
export default function Tabs({ items = [], value, onChange, className, size = 'md' }) {
  const h = size === 'sm' ? 'h-8 text-xs px-3' : 'h-9 text-sm px-3.5'
  return (
    <div
      role="tablist"
      className={clsx(
        'inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl bg-[var(--color-surface-sunken)] p-1 scrollbar-none',
        className,
      )}
    >
      {items.map((item) => {
        const active = item.value === value
        return (
          <button
            key={item.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange?.(item.value)}
            className={clsx(
              'inline-flex shrink-0 items-center gap-1.5 rounded-lg font-semibold whitespace-nowrap transition-all duration-[120ms]',
              'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-focus-ring)]',
              h,
              active
                ? 'bg-[var(--color-surface-raised)] text-[var(--color-ink-charcoal)] shadow-hairline'
                : 'text-[var(--color-ink-taupe)] hover:text-[var(--color-ink-charcoal)]',
            )}
          >
            {item.label}
            {item.count !== undefined && (
              <span
                className={clsx(
                  'rounded-full px-1.5 text-micro',
                  active ? 'bg-[var(--color-bronze-100)] text-[var(--color-bronze-700)]' : 'bg-[var(--color-surface-sand)] text-[var(--color-ink-taupe)]',
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

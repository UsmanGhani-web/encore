import { Search, X } from 'lucide-react'
import clsx from 'clsx'
import { Select } from '@/components/common/Field'

/**
 * FilterBar — the standard search + filter toolbar for list/operational pages.
 * search: { value, onChange, placeholder }
 * filters: [{ value, onChange, options, label, width }]
 * children: extra controls. activeCount + onClear drive the reset affordance.
 */
export default function FilterBar({ search, filters = [], children, activeCount = 0, onClear, className }) {
  return (
    <div
      className={clsx(
        'flex flex-col gap-3 rounded-2xl border border-hairline bg-[var(--color-surface-raised)] p-3 sm:flex-row sm:items-center sm:flex-wrap',
        className,
      )}
    >
      {search && (
        <div className="relative min-w-0 flex-1 sm:min-w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]" />
          <input
            type="search"
            value={search.value}
            onChange={(e) => search.onChange(e.target.value)}
            placeholder={search.placeholder ?? 'Search…'}
            aria-label={search.placeholder ?? 'Search'}
            className="h-9 w-full rounded-lg border border-hairline bg-[var(--color-surface-raised)] pr-3 pl-9 text-sm text-[var(--color-ink-charcoal)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-bronze-500)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/50"
          />
        </div>
      )}

      {filters.map((f, i) => (
        <Select
          key={i}
          value={f.value}
          onChange={(e) => f.onChange(e.target.value)}
          aria-label={f.label}
          className={clsx('h-9 rounded-lg text-sm [&>option]:bg-[#0E1A26] [&>option]:text-[#E5DAC8] [&>option]:py-2', f.width ?? 'w-full sm:w-auto sm:min-w-[150px]')}
        >
          {f.options.map((o) => (
            <option key={o.value} value={o.value} className="bg-[#0E1A26] text-[#E5DAC8]">
              {o.label}
            </option>
          ))}
        </Select>
      ))}

      {children}

      {activeCount > 0 && onClear && (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-[var(--color-ink-taupe)] transition-colors hover:bg-[var(--color-surface-sand)] hover:text-[var(--color-ink-charcoal)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] sm:ml-auto"
        >
          <X className="h-3.5 w-3.5" />
          Clear{activeCount > 1 ? ` (${activeCount})` : ''}
        </button>
      )}
    </div>
  )
}

import { useState, useRef, useEffect } from 'react'
import { Search, X, ChevronDown, Check } from 'lucide-react'
import clsx from 'clsx'

function LuxuryDropdown({ value, onChange, options, label, width }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectedOption = options.find((o) => o.value === value) || options[0]

  return (
    <div ref={ref} className={clsx('relative', width ?? 'w-full sm:w-auto sm:min-w-[160px]')}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={label}
        aria-expanded={open}
        className="flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-hairline bg-[var(--color-surface-raised)] px-3 text-sm text-[var(--color-ink-charcoal)] transition-all hover:border-[var(--color-bronze-500)]/60 focus:border-[var(--color-bronze-500)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/50"
      >
        <span className="truncate font-medium">{selectedOption?.label || label}</span>
        <ChevronDown className={clsx('h-4 w-4 shrink-0 text-[var(--color-ink-muted)] transition-transform duration-200', open && 'rotate-180 text-[var(--color-bronze-500)]')} />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-1.5 max-h-64 w-full min-w-[160px] overflow-auto rounded-xl border border-white/10 bg-[#0E1A26] p-1.5 shadow-2xl shadow-black/80 backdrop-blur-xl">
          {options.map((opt) => {
            const isSelected = String(opt.value) === String(value)
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value)
                  setOpen(false)
                }}
                className={clsx(
                  'flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs font-medium transition-all',
                  isSelected
                    ? 'bg-[#DF9638]/20 text-[#DF9638] font-semibold'
                    : 'text-[#E5DAC8] hover:bg-white/[0.08] hover:text-white',
                )}
              >
                <span>{opt.label}</span>
                {isSelected && <Check className="h-3.5 w-3.5 text-[#DF9638]" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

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
        <LuxuryDropdown
          key={i}
          value={f.value}
          onChange={(val) => f.onChange(val)}
          options={f.options}
          label={f.label}
          width={f.width}
        />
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

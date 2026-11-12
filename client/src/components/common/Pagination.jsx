import clsx from 'clsx'
import { ChevronLeft, ChevronRight } from 'lucide-react'

/**
 * Pagination — page controls. Reads total/limit/page, reports onChange(page).
 * Renders a compact window of page numbers with ellipsis; prev/next always.
 */
function buildPages(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = new Set([1, 2, total - 1, total, current - 1, current, current + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const out = []
  let prev = 0
  for (const p of sorted) {
    if (p - prev > 1) out.push('…')
    out.push(p)
    prev = p
  }
  return out
}

export default function Pagination({ page = 1, totalItems = 0, limit = 10, onChange, className }) {
  const totalPages = Math.max(1, Math.ceil(totalItems / limit))
  if (totalPages <= 1) return null
  const from = (page - 1) * limit + 1
  const to = Math.min(page * limit, totalItems)

  const btn =
    'inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-semibold transition-colors ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]'

  return (
    <div className={clsx('flex flex-wrap items-center justify-between gap-3', className)}>
      <p className="text-xs text-[var(--color-ink-taupe)]">
        Showing <span className="font-semibold text-[var(--color-ink-charcoal)]">{from}–{to}</span> of{' '}
        <span className="font-semibold text-[var(--color-ink-charcoal)]">{totalItems}</span>
      </p>
      <nav className="flex items-center gap-1" aria-label="Pagination">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onChange?.(page - 1)}
          aria-label="Previous page"
          className={clsx(btn, 'text-[var(--color-ink-charcoal)] hover:bg-[var(--color-surface-sand)] disabled:opacity-40 disabled:hover:bg-transparent')}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {buildPages(page, totalPages).map((p, i) =>
          p === '…' ? (
            <span key={`gap-${i}`} className="px-1 text-[var(--color-ink-muted)]">…</span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onChange?.(p)}
              aria-current={p === page ? 'page' : undefined}
              className={clsx(
                btn,
                p === page
                  ? 'bg-[var(--color-ink-charcoal)] text-[var(--color-ink-inverse)]'
                  : 'text-[var(--color-ink-charcoal)] hover:bg-[var(--color-surface-sand)]',
              )}
            >
              {p}
            </button>
          ),
        )}
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onChange?.(page + 1)}
          aria-label="Next page"
          className={clsx(btn, 'text-[var(--color-ink-charcoal)] hover:bg-[var(--color-surface-sand)] disabled:opacity-40 disabled:hover:bg-transparent')}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  )
}

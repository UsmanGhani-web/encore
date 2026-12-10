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
    <div className={clsx('flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0E1A26] px-4 py-2.5 pr-28 sm:pr-36 shadow-lg', className)}>
      <p className="text-xs text-white/60">
        Showing <span className="font-semibold text-white/90">{from}–{to}</span> of{' '}
        <span className="font-semibold text-white/90">{totalItems}</span>
      </p>
      <nav className="flex items-center gap-1.5" aria-label="Pagination">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onChange?.(page - 1)}
          aria-label="Previous page"
          className={clsx(btn, 'border border-white/10 text-white/80 hover:bg-white/[0.1] hover:text-white disabled:opacity-25 disabled:hover:bg-transparent')}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {buildPages(page, totalPages).map((p, i) =>
          p === '…' ? (
            <span key={`gap-${i}`} className="px-1 text-white/40">…</span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onChange?.(p)}
              aria-current={p === page ? 'page' : undefined}
              className={clsx(
                btn,
                p === page
                  ? 'bg-[#DF9638] text-[#070D14] font-bold shadow-md'
                  : 'border border-white/10 text-white/80 hover:bg-white/[0.1] hover:text-white',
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
          className={clsx(btn, 'border border-white/10 text-white/80 hover:bg-white/[0.1] hover:text-white disabled:opacity-25 disabled:hover:bg-transparent')}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  )
}

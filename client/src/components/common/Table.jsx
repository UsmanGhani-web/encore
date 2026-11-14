import clsx from 'clsx'
import { Skeleton } from '@/components/common/AsyncState'

/**
 * Responsive data table. On mobile it collapses to stacked cards using
 * the per-column `mobileLabel`. columns: [{ key, header, render?, align?, hide?, cellClass? }].
 */
export default function Table({ columns, rows, rowKey = '_id', loading, empty, className, onRowClick }) {
  if (loading) {
    return (
      <div className="space-y-2 p-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    )
  }
  if (!rows || rows.length === 0) {
    return empty || null
  }

  return (
    <div className={clsx('overflow-hidden rounded-2xl border border-hairline bg-[var(--color-surface-raised)]', className)}>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-hairline bg-[var(--color-surface-sunken)]/60">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={clsx(
                    'px-5 py-3 text-micro font-semibold tracking-wider text-[var(--color-ink-taupe)] uppercase',
                    col.align === 'right' && 'text-right',
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row[rowKey]}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={clsx(
                  'border-b border-hairline transition-colors last:border-b-0',
                  onRowClick && 'cursor-pointer hover:bg-[var(--color-bronze-100)]/30',
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={clsx('px-5 py-3.5 align-middle text-[var(--color-ink-charcoal)]', col.cellClass)}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards */}
      <ul className="divide-y divide-[var(--color-hairline)] md:hidden">
        {rows.map((row) => (
          <li
            key={row[rowKey]}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={clsx('p-4', onRowClick && 'cursor-pointer active:bg-[var(--color-surface-sunken)]')}
          >
            <dl className="space-y-2">
              {columns.map((col) => (
              <div key={col.key} className="flex min-w-0 items-start justify-between gap-3">
                  <dt className="min-w-0 max-w-[38%] text-xs font-medium text-[var(--color-ink-taupe)]">{col.header}</dt>
                  <dd className="min-w-0 max-w-[62%] text-right text-sm text-[var(--color-ink-charcoal)] [overflow-wrap:anywhere]">
                    {col.render ? col.render(row) : row[col.key]}
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  )
}

import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'
import clsx from 'clsx'

/**
 * Breadcrumbs — hierarchical trail. items: [{ label, to }].
 * Last item is the current page (aria-current, not a link).
 */
export default function Breadcrumbs({ items = [], className }) {
  if (items.length === 0) return null
  return (
    <nav aria-label="Breadcrumb" className={clsx('min-w-0', className)}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-[var(--color-ink-taupe)]">
        {items.map((item, i) => {
          const isLast = i === items.length - 1
          return (
            <Fragment key={`${item.label}-${i}`}>
              <li className="inline-flex items-center gap-1.5">
                {i === 0 && item.to && <Home className="h-3.5 w-3.5" aria-hidden="true" />}
                {item.to && !isLast ? (
                  <Link
                    to={item.to}
                    className="transition-colors hover:text-[var(--color-ink-charcoal)]"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    aria-current={isLast ? 'page' : undefined}
                    className={clsx(
                      'font-medium',
                      isLast ? 'text-[var(--color-ink-charcoal)]' : 'text-[var(--color-ink-taupe)]',
                    )}
                  >
                    {item.label}
                  </span>
                )}
              </li>
              {!isLast && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--color-ink-muted)]" aria-hidden="true" />}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}

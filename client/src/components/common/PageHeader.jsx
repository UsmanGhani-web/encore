import Breadcrumbs from '@/components/common/Breadcrumbs'

/**
 * PageHeader: standard operational page masthead.
 * Breadcrumbs (optional) → title + subtitle → actions. Keeps hierarchy consistent.
 */
export default function PageHeader({ title, subtitle, actions, breadcrumbs, className }) {
  return (
    <div className={className}>
      {breadcrumbs?.length > 0 && <Breadcrumbs items={breadcrumbs} className="mb-2 sm:mb-2.5" />}
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <h1 className="break-words font-display text-xl font-semibold leading-tight tracking-tight text-[var(--color-ink-charcoal)] sm:text-2xl">
            {title}
          </h1>
          {subtitle && <p className="mt-1 text-sm leading-relaxed text-[var(--color-ink-taupe)]">{subtitle}</p>}
        </div>
        {actions && <div className="flex min-w-0 flex-wrap items-center gap-2 sm:justify-end">{actions}</div>}
      </div>
    </div>
  )
}

import clsx from 'clsx'
import { AlertCircle, Inbox, CheckCircle2 } from 'lucide-react'

/** InlineSpinner — smooth bronze rotating spinner for in-panel updates without flashing skeletons. */
export function InlineSpinner({ label = 'Updating...', size = 'md', className }) {
  const ringClass = size === 'sm' ? 'h-4 w-4 border-2' : 'h-6 w-6 border-2'
  return (
    <div
      role="status"
      aria-live="polite"
      className={clsx('flex items-center justify-center gap-2.5 py-6 text-xs font-medium text-white/60', className)}
    >
      <span
        className={clsx(
          'shrink-0 animate-spin rounded-full border-[#DF9638]/25 border-t-[#DF9638]',
          ringClass,
        )}
        aria-hidden="true"
      />
      {label && <span>{label}</span>}
    </div>
  )
}

export function Shimmer({ className }) {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        'relative overflow-hidden rounded-xl bg-white/[0.04]',
        'before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.6s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/[0.09] before:to-transparent',
        className,
      )}
    />
  )
}

/** Skeleton — shimmer placeholder block. Compose with SkeletonText/SkeletonRow. */
export function Skeleton({ className, ...props }) {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        'relative overflow-hidden rounded-lg bg-white/[0.06] border border-white/[0.05]',
        'before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.6s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/[0.12] before:to-transparent',
        className,
      )}
      {...props}
    />
  )
}

export function SkeletonText({ lines = 3, className }) {
  return (
    <div className={clsx('space-y-2', className)} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={clsx('h-3', i === lines - 1 ? 'w-3/5' : 'w-full')} />
      ))}
    </div>
  )
}

export function SkeletonCard({ className }) {
  return (
    <div className={clsx('rounded-2xl border border-hairline bg-[var(--color-surface-raised)] p-5', className)} aria-hidden="true">
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
      <Skeleton className="mt-4 h-3 w-full" />
      <Skeleton className="mt-2 h-3 w-4/5" />
    </div>
  )
}

/** LoadingState — Content-Matched Shimmering Skeleton Screen across dashboard panels. */
export function LoadingState({ variant = 'cards', count = 3, label = 'Loading content…' }) {
  return (
    <div role="status" aria-label={label} className="w-full space-y-6 py-2">
      {/* Top Metrics Shimmer Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0E1A26]/80 p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <Shimmer className="h-3.5 w-24 rounded-md" />
              <Shimmer className="h-8 w-8 rounded-xl" />
            </div>
            <Shimmer className="mt-4 h-7 w-24 rounded-lg" />
            <Shimmer className="mt-2 h-3 w-32 rounded-md" />
          </div>
        ))}
      </div>

      {/* Main Content Rows Shimmer */}
      <div className="space-y-3.5">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0E1A26]/70 p-5 shadow-sm"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2.5 flex-1">
                <div className="flex items-center gap-2">
                  <Shimmer className="h-5 w-20 rounded-full" />
                  <Shimmer className="h-4 w-32 rounded-md" />
                </div>
                <Shimmer className="h-5 w-3/4 max-w-md rounded-lg" />
                <Shimmer className="h-3.5 w-1/2 max-w-sm rounded-md" />
              </div>
              <div className="flex items-center gap-2">
                <Shimmer className="h-9 w-24 rounded-xl" />
                <Shimmer className="h-9 w-24 rounded-xl" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/** LoadingSpinner — lightweight inline spinner for buttons or small slots */
export function LoadingSpinner({ size = 'md', className }) {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-5 w-5 border-2',
    lg: 'h-8 w-8 border-3',
  }[size] || 'h-5 w-5 border-2'

  return (
    <span
      className={clsx(
        'inline-block animate-spin rounded-full border-[var(--color-bronze-500)]/30 border-t-[var(--color-bronze-500)]',
        sizeClasses,
        className,
      )}
      role="status"
      aria-label="Loading"
    />
  )
}

/** ErrorState — rejected icon, message, retry. */
export function ErrorState({ message = 'Something went wrong.', onRetry, title }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-status-rejected-bg)]">
        <AlertCircle className="h-5 w-5 text-[var(--color-status-rejected)]" strokeWidth={1.75} />
      </span>
      {title && <p className="text-sm font-semibold text-[var(--color-ink-charcoal)]">{title}</p>}
      <p className="max-w-sm text-sm text-[var(--color-ink-taupe)]">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded-lg px-3 py-1.5 text-sm font-semibold text-[var(--color-ink-charcoal)] underline underline-offset-2 transition-colors hover:bg-[var(--color-surface-sand)]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
        >
          Try again
        </button>
      )}
    </div>
  )
}

/** EmptyState — neutral icon, title, description, optional action. */
export function EmptyState({ title = 'Nothing here yet', description, icon: Icon = Inbox, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface-sunken)]">
        <Icon className="h-5 w-5 text-[var(--color-ink-taupe)]" strokeWidth={1.75} />
      </span>
      <p className="text-sm font-semibold text-[var(--color-ink-charcoal)]">{title}</p>
      {description && <p className="max-w-sm text-sm text-[var(--color-ink-taupe)]">{description}</p>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  )
}

/** SuccessState — confirmation banner/panel. */
export function SuccessState({ title = 'All set', description, action, inline = false }) {
  const base = inline
    ? 'flex items-start gap-3 rounded-xl bg-[var(--color-status-approved-bg)] px-4 py-3 text-left'
    : 'flex flex-col items-center justify-center gap-3 py-16 text-center'
  const icon = inline
    ? 'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-status-approved)]/15'
    : 'flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-status-approved-bg)]'
  return (
    <div role="status" className={base}>
      <span className={icon}>
        <CheckCircle2 className="h-5 w-5 text-[var(--color-status-approved)]" strokeWidth={1.75} />
      </span>
      <div className={inline ? 'min-w-0 flex-1' : 'flex flex-col items-center gap-1'}>
        <p className="text-sm font-semibold text-[var(--color-ink-charcoal)]">{title}</p>
        {description && <p className="text-sm text-[var(--color-ink-taupe)]">{description}</p>}
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  )
}



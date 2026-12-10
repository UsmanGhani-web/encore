import clsx from 'clsx'
import { Check } from 'lucide-react'

/** Shared control base — every input-like control composes these classes. */
const controlBase = clsx(
  'w-full rounded-xl border bg-[var(--color-surface-raised)] text-[var(--color-ink-charcoal)]',
  'placeholder:text-[var(--color-ink-muted)] transition-shadow duration-[120ms]',
  'focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/50 focus:border-[var(--color-bronze-500)]',
  'disabled:cursor-not-allowed disabled:bg-[var(--color-surface-sunken)] disabled:text-[var(--color-ink-muted)]',
  'read-only:bg-[var(--color-surface-sunken)]',
)

function statefulBorder(invalid) {
  return invalid
    ? 'border-[var(--color-status-rejected)] focus:ring-[var(--color-status-rejected)]/40 focus:border-[var(--color-status-rejected)]'
    : 'border-hairline'
}

export default function Field({ label, labelAction, icon, error, hint, children, htmlFor, required }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-center justify-between gap-3">
          <label htmlFor={htmlFor} className="block text-sm font-medium text-[var(--color-ink-charcoal)]">
            {label}
            {required && <span className="ml-0.5 text-[var(--color-status-rejected)]">*</span>}
          </label>
          {labelAction}
        </div>
      )}
      <div className="relative">
        {icon && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[var(--color-ink-muted)] z-10">
            {icon}
          </div>
        )}
        {children}
      </div>
      {error ? (
        <p className="text-xs font-medium text-[var(--color-status-rejected)]">{error}</p>
      ) : (
        hint && <p className="text-xs text-[var(--color-ink-taupe)]">{hint}</p>
      )}
    </div>
  )
}

export function Input({ className, invalid, ...props }) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={clsx(controlBase, 'h-11 pl-10 text-sm', statefulBorder(invalid), className)}
      {...props}
    />
  )
}

export function Textarea({ className, invalid, rows = 3, ...props }) {
  return (
    <textarea
      rows={rows}
      aria-invalid={invalid || undefined}
      className={clsx(controlBase, 'pl-10 px-3.5 py-2.5 text-sm', statefulBorder(invalid), className)}
      {...props}
    />
  )
}

export function Select({ className, invalid, children, ...props }) {
  return (
    <select
      aria-invalid={invalid || undefined}
      style={{ colorScheme: 'dark' }}
      className={clsx(
        controlBase,
        'h-11 pl-3.5 pr-9 appearance-none bg-no-repeat text-sm font-medium [&>option]:bg-[#0E1A26] [&>option]:text-[#E5DAC8] [&>option]:py-2.5',
        "bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 fill=%22none%22 stroke=%22%23787265%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22m4 6 4 4 4-4%22/%3E%3C/svg%3E')] bg-[position:right_0.75rem_center]",
        statefulBorder(invalid),
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
}

export function Checkbox({ label, className, id, ...props }) {
  return (
    <label htmlFor={id} className={clsx('inline-flex cursor-pointer items-center gap-2.5 text-sm text-[var(--color-ink-charcoal)]', className)}>
      <span className="relative inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center">
        <input
          id={id}
          type="checkbox"
          className="peer h-4.5 w-4.5 cursor-pointer appearance-none rounded-[5px] border border-hairline-strong bg-[var(--color-surface-raised)] transition-colors checked:border-[var(--color-bronze-500)] checked:bg-[var(--color-bronze-500)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
          {...props}
        />
        <Check className="pointer-events-none absolute h-3 w-3 text-[var(--color-ink-900)] opacity-0 peer-checked:opacity-100" strokeWidth={3} />
      </span>
      {label && <span>{label}</span>}
    </label>
  )
}

export function Switch({ label, checked, onChange, disabled, id, className }) {
  return (
    <label
      htmlFor={id}
      className={clsx('inline-flex items-center gap-3 text-sm text-[var(--color-ink-charcoal)]', disabled && 'opacity-50', className)}
    >
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={clsx(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-[180ms]',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]',
          checked ? 'bg-[var(--color-bronze-500)]' : 'bg-[var(--color-ink-300)]',
        )}
      >
        <span
          className={clsx(
            'inline-block h-5 w-5 transform rounded-full bg-white shadow-hairline transition-transform duration-[180ms]',
            checked ? 'translate-x-5.5' : 'translate-x-0.5',
          )}
        />
      </button>
      {label && <span>{label}</span>}
    </label>
  )
}



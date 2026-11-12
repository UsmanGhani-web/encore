import { useState } from 'react'
import clsx from 'clsx'

/**
 * Tooltip for hover and focus hints. Wraps a single focusable child.
 * placement: top | bottom | left | right. Uses CSS anchoring via absolute.
 */
const placementClasses = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
}

export default function Tooltip({ label, placement = 'top', children, className }) {
  const [open, setOpen] = useState(false)

  return (
    <span
      className={clsx('relative inline-flex', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open && (
        <span
          role="tooltip"
          className={clsx(
            'pointer-events-none absolute z-[60] w-max max-w-[220px] animate-fade-in rounded-lg border border-white/10',
            'bg-[var(--color-surface-inverse)] px-2.5 py-1.5 text-2xs font-medium text-white shadow-overlay',
            placementClasses[placement],
          )}
        >
          {label}
        </span>
      )}
    </span>
  )
}

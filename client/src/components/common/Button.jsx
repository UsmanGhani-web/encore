import clsx from 'clsx'

/**
 * Button — the single action primitive.
 * Every variant is driven purely by design tokens. All core states are covered:
 * default / hover / active / focus-visible / disabled / loading.
 *
 * Variants:
 *   primary     Teal Blue fill — main product CTA
 *   brand       Bronze metallic accent
 *   secondary   Cool Grey fill
 *   outline     Transparent + Cool Grey border
 *   text        Ghost, borderless
 *   destructive Rejected-red fill for irreversible actions
 */
const variants = {
  primary:
    'bg-[#E5DAC8] text-[#070D14] hover:bg-[#F2E8D8] active:bg-[#D5C6AF] shadow-md transition-all font-semibold',
  brand:
    'bg-[#E5DAC8] text-[#070D14] hover:bg-[#F2E8D8] active:bg-[#D5C6AF] shadow-md transition-all font-semibold',
  secondary:
    'bg-[var(--color-surface-sand)] text-white hover:bg-[var(--color-surface-sand)]/80 border border-[var(--color-hairline)]',
  outline:
    'bg-transparent text-white border border-[var(--color-hairline-strong)] hover:bg-white/[0.06] active:bg-white/[0.1]',
  text:
    'bg-transparent text-white/80 hover:text-white hover:bg-white/[0.05] active:bg-white/[0.08]',
  destructive:
    'bg-[var(--color-status-rejected)] text-white hover:brightness-110 active:brightness-95',
  inverse:
    'bg-white text-[#070D14] hover:bg-[#F0F4F8] active:bg-[#E2E8F0]',
}

const sizes = {
  sm: 'h-9 px-3.5 text-sm gap-1.5 rounded-lg',
  md: 'h-11 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-7 text-base gap-2.5 rounded-xl',
  icon: 'h-11 w-11 rounded-xl p-0',
  'icon-sm': 'h-9 w-9 rounded-lg p-0',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className,
  children,
  ...props
}) {
  return (
    <button
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={clsx(
        'inline-flex select-none items-center justify-center font-semibold transition-all duration-[120ms] whitespace-nowrap',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]',
        'disabled:pointer-events-none disabled:opacity-45',
        'active:translate-y-[0.5px]',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {loading && (
        <span
          className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  )
}


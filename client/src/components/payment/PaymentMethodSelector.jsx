import { Building2, CreditCard, Check } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'

export function EasypaisaLogo({ className = 'h-6 w-6' }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" rx="10" fill="#00A859" />
      <path
        d="M12 25.5C12 21.36 15.36 18 19.5 18H28V22H19.5C17.57 22 16 23.57 16 25.5C16 27.43 17.57 29 19.5 29H28V33H19.5C15.36 33 12 29.64 12 25.5Z"
        fill="white"
      />
      <circle cx="20" cy="12" r="3.5" fill="#FFFFFF" />
      <circle cx="28" cy="12" r="3.5" fill="#F7D000" />
    </svg>
  )
}

export function JazzCashLogo({ className = 'h-6 w-6' }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" rx="10" fill="#ED1C24" />
      <path
        d="M26 10H14V14H26V10ZM14 16H22V20H14V16ZM14 22H24C26.2 22 28 23.8 28 26C28 28.2 26.2 30 24 30H14V26H24C24 26 24 26 24 26C24 26 24 26 24 26H14V22Z"
        fill="#FFD200"
      />
      <circle cx="11" cy="20" r="2.5" fill="#FFFFFF" />
    </svg>
  )
}

export function CardBrands() {
  return (
    <span className="inline-flex items-center gap-1.5" aria-label="Visa and Mastercard accepted">
      <span className="rounded bg-white px-1.5 py-0.5 text-[9px] font-black italic tracking-tight text-[#183A76]">
        VISA
      </span>
      <span className="flex items-center" aria-hidden="true">
        <span className="h-3 w-3 rounded-full bg-[#EB001B]" />
        <span className="-ml-1.5 h-3 w-3 rounded-full bg-[#F79E1B]" />
      </span>
    </span>
  )
}

const methods = [
  {
    id: 'card',
    label: 'Credit / Debit',
    detail: 'Visa · Mastercard',
    badge: 'Instant',
    icon: CreditCard,
    isCustomLogo: false,
  },
  {
    id: 'easypaisa',
    label: 'Easypaisa',
    detail: 'Mobile Account & Wallet',
    badge: 'PK',
    logo: EasypaisaLogo,
    isCustomLogo: true,
  },
  {
    id: 'jazzcash',
    label: 'JazzCash',
    detail: 'Direct Mobile Payment',
    badge: 'PK',
    logo: JazzCashLogo,
    isCustomLogo: true,
  },
  {
    id: 'netbanking',
    label: 'Bank Transfer / Raast',
    detail: 'Instant IBAN transfer',
    badge: 'Secure',
    icon: Building2,
    isCustomLogo: false,
  },
]

export default function PaymentMethodSelector({ value, onChange, disabled = false, generalPassStyle = false }) {
  return (
    <div className={clsx('grid gap-2.5', generalPassStyle ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2')} role="radiogroup" aria-label="Payment method">
      {methods.map(({ id, label, detail, badge, icon: Icon, logo: CustomLogo, isCustomLogo }) => {
        const selected = value === id
        const displayLabel = generalPassStyle && id === 'card' ? 'Card' : label
        const generalLabels = {
          easypaisa: 'Easypaisa',
          jazzcash: 'JazzCash',
          netbanking: 'Bank Transfer',
        }
        const generalDetails = {
          easypaisa: 'Mobile wallet',
          jazzcash: 'Mobile wallet',
          netbanking: 'Bank / Raast',
        }
        const resolvedLabel = generalPassStyle ? (generalLabels[id] || displayLabel) : displayLabel
        const displayDetail = generalPassStyle ? (id === 'card' ? 'Visa · Mastercard' : generalDetails[id]) : detail

        return (
          <motion.button
            key={id}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(id)}
            title={resolvedLabel}
            whileHover={generalPassStyle && !disabled ? { y: -2 } : undefined}
            whileTap={generalPassStyle && !disabled ? { scale: 0.98 } : undefined}
            transition={generalPassStyle ? { type: 'spring', stiffness: 420, damping: 28 } : undefined}
            className={clsx(
              'group relative flex items-center border text-left backdrop-blur-xl transition-[background-color,border-color,box-shadow,transform] duration-200 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer',
              generalPassStyle
                ? 'min-h-[76px] gap-2 rounded-xl px-2.5 py-2.5 sm:gap-3 sm:px-3.5'
                : 'min-h-[72px] gap-3.5 rounded-2xl px-4 py-3',
              'bg-white/[0.035] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:bg-white/[0.07]',
              selected
                ? 'border-[#DF9638] bg-[#DF9638]/[0.12] ring-1 ring-[#DF9638]/40 shadow-[0_0_20px_rgba(223,150,56,0.15)]'
                : 'border-white/[0.1] hover:border-white/[0.25]',
            )}
          >
            {/* Left Icon or Logo */}
            <span
              className={clsx(
                clsx('flex shrink-0 items-center justify-center rounded-xl border transition-colors', generalPassStyle ? 'h-9 w-9 sm:h-10 sm:w-10' : 'h-11 w-11'),
                selected
                  ? 'border-[#DF9638]/50 bg-[#DF9638]/20 text-[#E5DAC8]'
                  : 'border-white/[0.08] bg-white/[0.05] text-white/70',
              )}
            >
              {isCustomLogo ? <CustomLogo className={generalPassStyle ? 'h-6 w-6' : 'h-7 w-7'} /> : <Icon className="h-5 w-5" strokeWidth={1.75} />}
            </span>

            {/* Label & Details */}
            <span className="min-w-0 flex-1">
              <span className="flex min-w-0 items-center gap-2">
                <span className={clsx('block min-w-0 truncate font-bold text-white', generalPassStyle ? 'flex-1 text-xs' : 'text-sm')}>{resolvedLabel}</span>
                {badge && !generalPassStyle && (
                  <span className="rounded-full bg-white/10 px-1.5 py-0.2 text-[8px] font-bold uppercase tracking-wider text-white/70">
                    {badge}
                  </span>
                )}
              </span>
              <span className={clsx('mt-0.5 block truncate text-white/50', generalPassStyle ? 'text-[10px]' : 'text-[11px]')}>{displayDetail}</span>
            </span>

            {/* Specific brand pills */}
            {id === 'card' && !generalPassStyle && <CardBrands />}

            {/* Radio Circle */}
            <span
              className={clsx(
                clsx('flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color]', generalPassStyle && 'ml-auto'),
                selected
                  ? 'border-[#DF9638] bg-[#DF9638] text-[#070D14]'
                  : 'border-white/30 group-hover:border-white/60',
              )}
              aria-hidden="true"
            >
              {generalPassStyle ? (
                <AnimatePresence>
                  {selected && (
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="flex"
                    >
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </motion.span>
                  )}
                </AnimatePresence>
              ) : selected ? <Check className="h-2.5 w-2.5 stroke-[3]" /> : null}
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}

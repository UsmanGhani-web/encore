import { Building2, CreditCard, Check } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'

export function EasypaisaLogo({ className = 'h-7 w-7' }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" rx="22" fill="#FFFFFF" />
      {/* Top Black Loop of Easypaisa 'e' */}
      <path
        d="M50 18C33 18 20 31.5 20 49C20 54 21.5 58.5 24 62.5C28.5 54.5 37 49 48 49C64 49 75 58 76.5 66.5C81 60 83.5 52 83.5 44C83.5 30 70 18 50 18ZM48 29C55.5 29 62 33.5 63.5 39C56 39 39 38 34 42C35.5 34.5 40.5 29 48 29Z"
        fill="#111111"
      />
      {/* Bottom Easypaisa Green Swoosh */}
      <path
        d="M23 62C25.5 76 38 86 53 86C68.5 86 80 75.5 82.5 64.5C72.5 74.5 58 77 45.5 73C33 69 25.5 61 23 62Z"
        fill="#00B551"
      />
      {/* Inner Accent Dot */}
      <circle cx="73" cy="38" r="3.5" fill="#00B551" />
    </svg>
  )
}

export function JazzCashLogo({ className = 'h-7 w-7' }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" rx="22" fill="#FFFFFF" />
      {/* JazzCash Yellow Flame / Crescent */}
      <path
        d="M48 24C48 24 50 44 42 60C36 72 25 76 25 76C25 76 33 71 36 61C39 51 36 38 36 24H48Z"
        fill="#FFBE00"
      />
      {/* JazzCash Red Flame / Crescent */}
      <path
        d="M56 24C56 24 68 32 68 47C68 59 58 68 47 74C59 69 66 59 65 49C64 38 56 24 56 24Z"
        fill="#E60000"
      />
      <circle cx="36" cy="24" r="4.5" fill="#FFBE00" />
      <circle cx="67" cy="24" r="4.5" fill="#E60000" />
    </svg>
  )
}

export function CardBrands() {
  return (
    <span className="inline-flex items-center gap-1.5 shrink-0" aria-label="Visa and Mastercard accepted">
      <span className="flex h-4 w-7 items-center justify-center rounded bg-white px-1 shadow-sm">
        <span className="text-[9px] font-black italic tracking-tighter text-[#1A1F71]">VISA</span>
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
    detail: 'Visa & Mastercard',
    badge: 'Instant',
    icon: CreditCard,
    isCustomLogo: false,
  },
  {
    id: 'easypaisa',
    label: 'Easypaisa',
    detail: 'Mobile Account',
    badge: 'PK',
    logo: EasypaisaLogo,
    isCustomLogo: true,
  },
  {
    id: 'jazzcash',
    label: 'JazzCash',
    detail: 'Direct Mobile',
    badge: 'PK',
    logo: JazzCashLogo,
    isCustomLogo: true,
  },
  {
    id: 'netbanking',
    label: 'Bank Wire',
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
                : 'min-h-[68px] gap-2.5 sm:gap-3 rounded-2xl px-3 py-2.5 sm:px-3.5 sm:py-3',
              'bg-white/[0.035] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:bg-white/[0.07]',
              selected
                ? 'border-[#DF9638] bg-[#DF9638]/[0.12] ring-1 ring-[#DF9638]/40 shadow-[0_0_20px_rgba(223,150,56,0.15)]'
                : 'border-white/[0.1] hover:border-white/[0.25]',
            )}
          >
            {/* Left Icon or Logo */}
            <span
              className={clsx(
                clsx('flex shrink-0 items-center justify-center rounded-xl border transition-colors overflow-hidden', generalPassStyle ? 'h-9 w-9 sm:h-10 sm:w-10' : 'h-10 w-10 sm:h-11 sm:w-11'),
                selected
                  ? 'border-[#DF9638]/50 bg-[#DF9638]/20 text-[#E5DAC8]'
                  : 'border-white/[0.08] bg-white/[0.05] text-white/70',
              )}
            >
              {isCustomLogo ? <CustomLogo className={generalPassStyle ? 'h-6 w-6' : 'h-7 w-7'} /> : <Icon className="h-5 w-5" strokeWidth={1.75} />}
            </span>

            {/* Label & Details */}
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 flex-wrap">
                <span className={clsx('font-bold text-white', generalPassStyle ? 'text-xs' : 'text-xs sm:text-[13px]')}>{resolvedLabel}</span>
                {badge && !generalPassStyle && (
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white/70">
                    {badge}
                  </span>
                )}
              </span>
              <span className={clsx('mt-0.5 block truncate text-white/50', generalPassStyle ? 'text-[10px]' : 'text-[10px] sm:text-[11px]')}>{displayDetail}</span>
            </span>

            {/* Specific brand pills for card */}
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

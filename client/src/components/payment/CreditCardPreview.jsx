import { AnimatePresence, motion } from 'framer-motion'
import { Wifi } from 'lucide-react'

export function VisaLogo({ className = 'h-5' }) {
  return (
    <span className={`inline-flex items-center font-black italic tracking-tight text-white ${className}`}>
      <span className="rounded bg-white px-2 py-0.5 text-[11px] font-black italic tracking-widest text-[#183A76] shadow-sm">
        VISA
      </span>
    </span>
  )
}

export function MastercardLogo({ className = 'h-6' }) {
  return (
    <span className={`inline-flex items-center ${className}`} aria-label="Mastercard">
      <span className="h-6 w-6 rounded-full bg-[#EB001B] opacity-95 shadow" />
      <span className="-ml-3 h-6 w-6 rounded-full bg-[#F79E1B] opacity-90 shadow" />
    </span>
  )
}

export default function CreditCardPreview({
  cardNumber = '',
  cardHolder = '',
  expiry = '',
  cvv = '',
  isFlipped = false,
  maskNumber = false,
  animateNumber = false,
  forceEncoreBrand = false,
}) {
  // Format 16 digits into 4-4-4-4
  const rawDigits = (cardNumber || '').replace(/\D/g, '')
  const paddedDigits = (rawDigits + '••••••••••••••••').slice(0, 16)
  const previewPrefix = rawDigits ? rawDigits.slice(0, 4).padEnd(4, '•') : '4242'
  const formattedNumber = maskNumber
    ? `${previewPrefix}  ••••  ••••  ••••`
    : `${paddedDigits.slice(0, 4)}  ${paddedDigits.slice(4, 8)}  ${paddedDigits.slice(8, 12)}  ${paddedDigits.slice(12, 16)}`

  const brand = rawDigits.startsWith('4')
    ? 'visa'
    : /^(5[1-5]|2[2-7])/.test(rawDigits)
    ? 'mastercard'
    : 'generic'

  return (
    <div className="relative mx-auto w-full max-w-[420px] select-none [perspective:1000px]">
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        className="relative h-[200px] w-full rounded-3xl [transform-style:preserve-3d] shadow-[0_20px_45px_rgba(0,0,0,0.8),0_0_35px_rgba(15,90,110,0.25)]"
      >
        {/* FRONT SIDE */}
        <div className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-br from-[#0F5A6E] via-[#163844] to-[#1E1E24] p-5 [backface-visibility:hidden]">
          {/* Ambient Sheen & Glow */}
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#DF9638]/15 blur-2xl" />
          <div className="pointer-events-none absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-[#0F5A6E]/40 blur-2xl" />

          {/* Top Row: Chip + Contactless + Brand Logo */}
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Metallic Bronze Chip */}
              <div className="relative h-8 w-11 rounded-lg border border-[#DF9638]/80 bg-gradient-to-tr from-[#C88A48] via-[#DF9638] to-[#F2E8D8] shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
                <div className="absolute inset-1 grid grid-cols-2 gap-[1px] opacity-40">
                  <span className="border-r border-b border-black/40" />
                  <span className="border-b border-black/40" />
                  <span className="border-r border-black/40" />
                  <span />
                </div>
              </div>
              <Wifi className="h-5 w-5 rotate-90 text-[#E5DAC8]/70" />
            </div>

            <div className="flex items-center">
              {forceEncoreBrand || brand === 'generic' ? (
                <span className="font-display text-xs font-black tracking-widest text-[#E5DAC8] uppercase">
                  ENCORE
                </span>
              ) : brand === 'visa' ? <VisaLogo /> : <MastercardLogo />}
            </div>
          </div>

          {/* Center: Live Spaced Card Number */}
          <div className="relative my-2 font-mono text-lg font-bold tracking-[0.16em] text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] sm:text-xl">
            {animateNumber ? (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={formattedNumber}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.14 }}
                >
                  {formattedNumber}
                </motion.div>
              </AnimatePresence>
            ) : formattedNumber}
          </div>

          {/* Bottom Row: Cardholder Name + Expiry */}
          <div className="relative flex items-end justify-between">
            <div className="min-w-0 max-w-[200px]">
              <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#E5DAC8]/70">
                CARDHOLDER
              </span>
              <span className="mt-0.5 block truncate font-sans text-xs font-black tracking-wider text-white uppercase">
                {cardHolder.trim() || 'FULL NAME'}
              </span>
            </div>

            <div className="text-right">
              <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#E5DAC8]/70">
                EXPIRES
              </span>
              <span className="mt-0.5 block font-mono text-xs font-bold text-white">
                {expiry || 'MM/YY'}
              </span>
            </div>
          </div>
        </div>

        {/* BACK SIDE (Rotated 180 deg) */}
        <div className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-br from-[#1E1E24] via-[#12161A] to-[#0A1117] py-4 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          {/* Top Magnetic Stripe */}
          <div className="mt-2 h-10 w-full bg-[#050709] shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]" />

          {/* CVV Signature Strip */}
          <div className="px-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex h-8 flex-1 items-center justify-end rounded-md bg-white/90 px-3 font-mono text-xs font-black italic tracking-widest text-[#070D14]">
                {cvv ? '•'.repeat(cvv.length) : '•••'}
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                CVV
              </span>
            </div>
            <p className="mt-2 text-[8px] leading-tight text-white/40">
              For security, do not share this card verification code with anyone. Authorized signature required.
            </p>
          </div>

          {/* Bottom Branding */}
          <div className="flex items-center justify-between px-5 text-[9px] font-black tracking-widest text-[#DF9638] uppercase">
            <span>ENCORE LUXURY ACCESS</span>
            <div className="flex items-center gap-1">
              <span className="h-3 w-3 rounded-full bg-[#DF9638]/30 border border-[#DF9638]" />
              <span className="text-[8px] text-white/40">HOLOGRAM</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}


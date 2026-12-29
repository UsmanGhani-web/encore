import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, X, ArrowRight, ShieldCheck, Check } from 'lucide-react'
import CreditCardPreview from '@/components/payment/CreditCardPreview'
import PaymentMethodSelector from '@/components/payment/PaymentMethodSelector'
import ReceiptPrinter from '@/components/ReceiptPrinter'
import { Link } from 'react-router-dom'

export default function PaymentModal({
  open,
  onClose,
  event,
  tier,
  onSuccess,
  onCompletePayment,
  initialMethod = 'card',
  initialMobileAccount = '',
}) {
  const [modalState, setModalState] = useState('idle') // idle | processing | completing | success
  const [showActions, setShowActions] = useState(false) // Show action buttons after receipt animation
  const [method, setMethod] = useState(initialMethod || 'card')
  const [isCvvFocused, setIsCvvFocused] = useState(false)
  const [progressPercent, setProgressPercent] = useState(0)

  // Card form state
  const [cardHolder, setCardHolder] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [mobileAccount, setMobileAccount] = useState(initialMobileAccount || '')
  const [validationError, setValidationError] = useState('')

  const amount = tier?.price || (event?.ticketPrice ? `$${event.ticketPrice}` : '$299.00')
  const eventName = event?.title || 'Encore Flagship Event'
  const isGeneralPass = tier?.id === 'general' || tier?.name === 'General Pass'

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      setModalState('idle')
      setMethod(initialMethod || 'card')
      if (initialMobileAccount) setMobileAccount(initialMobileAccount)
      setProgressPercent(0)
      setValidationError('')
      setShowActions(false)
    }
  }, [open, initialMethod, initialMobileAccount])

  // Handle processing percentage counter and state transition
  useEffect(() => {
    if (modalState === 'processing') {
      const interval = setInterval(() => {
        setProgressPercent((prev) => {
          if (prev >= 100) {
            clearInterval(interval)
            // Mark as ready for payment completion - actual call happens in separate effect
            setModalState('completing')
            return 100
          }
          return prev + 2
        })
      }, 55) // ~2.8 seconds total

      return () => clearInterval(interval)
    }
  }, [modalState])

  // Handle payment completion in separate effect to avoid setState during render
  useEffect(() => {
    if (modalState === 'completing') {
      let cancelled = false
      
      const completePayment = async () => {
        try {
          if (onCompletePayment) {
            await onCompletePayment(method)
          }
          if (!cancelled) {
            setModalState('success')
            onSuccess?.(method)
            // Show action buttons after receipt animation (1.5s delay + buffer)
            setTimeout(() => {
              if (!cancelled) setShowActions(true)
            }, 1800)
          }
        } catch (err) {
          console.error('Payment complete error:', err)
          if (!cancelled) {
            setModalState('idle')
            setValidationError(err?.message || 'Payment failed. Please try again.')
          }
        }
      }
      
      completePayment()
      return () => { cancelled = true }
    }
  }, [modalState, onCompletePayment, method, onSuccess])

  // Card number input formatting
  const handleCardNumberChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 16)
    const formatted = raw.replace(/(\d{4})(?=\d)/g, '$1 ')
    setCardNumber(formatted)
  }

  // Expiry input formatting (MM/YY) with past date validation
  const handleExpiryChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 4)
    if (raw.length > 2) {
      const month = Number(raw.slice(0, 2))
      const year = 2000 + Number(raw.slice(2))
      const now = new Date()
      const currentYear = now.getFullYear()
      const currentMonth = now.getMonth() + 1
      
      // Validate month
      if (month > 12 || month < 1) {
        setValidationError('Invalid expiry month (01-12)')
        setExpiry(`${raw.slice(0, 2)}/${raw.slice(2)}`)
        return
      }
      
      // Validate year is not in the past
      if (year < currentYear || (year === currentYear && month < currentMonth)) {
        setValidationError('Card has expired. Please use a valid card.')
        setExpiry(`${raw.slice(0, 2)}/${raw.slice(2)}`)
        return
      }
      
      setValidationError('')
      setExpiry(`${raw.slice(0, 2)}/${raw.slice(2)}`)
    } else {
      setExpiry(raw)
      setValidationError('')
    }
  }

  // Handle Pay button click
  const handlePay = (e) => {
    e.preventDefault()

    if (method === 'card') {
      const cleanDigits = cardNumber.replace(/\D/g, '')
      if (cleanDigits.length < 15) {
        setValidationError('Please enter a valid 16-digit card number')
        return
      }
      if (!expiry || !expiry.includes('/')) {
        setValidationError('Please enter expiry as MM/YY')
        return
      }
      if (cvv.length < 3) {
        setValidationError('Please enter a 3 or 4-digit CVV code')
        return
      }
    } else if (method === 'easypaisa' || method === 'jazzcash') {
      const cleanPhone = mobileAccount.replace(/\D/g, '')
      if (cleanPhone.length < 11) {
        setValidationError(`Please enter a valid 11-digit ${method === 'easypaisa' ? 'Easypaisa' : 'JazzCash'} account number`)
        return
      }
    }

    setValidationError('')
    setModalState('processing')
  }

  if (!open) return null

  // Generating 18 particles for burst effect
  const particles = Array.from({ length: 18 })

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => modalState !== 'processing' && onClose()}
          className="fixed inset-0 bg-[#0A1117]/85 backdrop-blur-md"
        />

        {/* Modal Dialog Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          transition={{ type: 'spring', stiffness: 350, damping: 26 }}
          role="dialog"
          aria-modal="true"
          className="relative w-full max-w-xl max-h-[95vh] overflow-y-auto rounded-3xl border border-white/[0.12] bg-[#0E1A26]/95 p-6 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9),0_0_40px_rgba(15,90,110,0.25)] backdrop-blur-2xl sm:p-7"
        >
          {/* Header */}
          <div className="mb-5 flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E5DAC8]">
                Encore Luxury Checkout
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-white">
                {modalState === 'success'
                  ? 'Payment Confirmation'
                  : modalState === 'processing' || modalState === 'completing'
                  ? 'Verifying Payment'
                  : 'Complete Reservation'}
              </h3>
            </div>

            {modalState !== 'processing' && (
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/60 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* STATE 1: IDLE (Payment Form + 3D Card Preview) */}
          {modalState === 'idle' && (
            <div className="space-y-5">
              {/* Event / Tier Summary Pill */}
              <div className="flex items-center justify-between rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5">
                <div className="min-w-0 pr-3">
                  <p className="truncate text-xs font-bold text-white">{eventName}</p>
                  <p className="text-[11px] text-white/50">{tier?.name || 'Attendee Pass'}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-display text-lg font-bold text-[#E5DAC8]">{amount}</span>
                </div>
              </div>

              {/* Payment Method Selector (Pakistani Gateways + Card) */}
              <div>
                <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-white/50">
                  Select Payment Method
                </label>
                <PaymentMethodSelector value={method} onChange={setMethod} />
              </div>

              {/* Card Flow with 3D Flip Card */}
              {method === 'card' && (
                <div className="space-y-4 pt-2">
                  <CreditCardPreview
                    cardNumber={cardNumber}
                    cardHolder={cardHolder}
                    expiry={expiry}
                    cvv={cvv}
                    isFlipped={isCvvFocused}
                  />

                  <form onSubmit={handlePay} className="space-y-3 pt-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-white/70">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        required
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                        placeholder="NAME AS SHOWN ON CARD"
                        className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 text-xs font-medium uppercase text-white placeholder-white/30 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C88A48] transition focus:border-[#DF9638]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-white/70">
                        Card Number
                      </label>
                      <input
                        type="text"
                        required
                        inputMode="numeric"
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        placeholder="4242 •••• •••• ••••"
                        className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 font-mono text-xs tracking-widest text-white placeholder-white/30 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C88A48] transition focus:border-[#DF9638]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-white/70">
                          Expiry Date (MM/YY)
                        </label>
                        <input
                          type="text"
                          required
                          inputMode="numeric"
                          value={expiry}
                          onChange={handleExpiryChange}
                          placeholder="MM/YY"
                          className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 font-mono text-xs text-white placeholder-white/30 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C88A48] transition focus:border-[#DF9638]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-white/70">
                          Security Code (CVV)
                        </label>
                        <input
                          type="password"
                          required
                          inputMode="numeric"
                          maxLength={4}
                          value={cvv}
                          onFocus={() => setIsCvvFocused(true)}
                          onBlur={() => setIsCvvFocused(false)}
                          onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="•••"
                          className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 font-mono text-xs tracking-widest text-white placeholder-white/30 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C88A48] transition focus:border-[#DF9638]"
                        />
                      </div>
                    </div>

                    {validationError && (
                      <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                        {validationError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DF9638] via-[#E5DAC8] to-[#DF9638] font-display text-sm font-black text-[#070D14] shadow-[0_8px_25px_rgba(223,150,56,0.35)] transition hover:brightness-110 active:scale-[0.99] cursor-pointer"
                    >
                      <span>Pay {amount}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              )}

              {/* Easypaisa / JazzCash Mobile Account Flow */}
              {(method === 'easypaisa' || method === 'jazzcash') && (
                <form onSubmit={handlePay} className="space-y-4 pt-2">
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 text-xs leading-relaxed text-white/70">
                    <p className="font-bold text-white mb-1">
                      {method === 'easypaisa' ? 'Easypaisa Mobile Account' : 'JazzCash Mobile Account'}
                    </p>
                    Enter your registered 11-digit mobile wallet number. An instant authorization prompt / USSD push will be initiated on your phone.
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-white/70">
                      Mobile Account Number
                    </label>
                    <input
                      type="tel"
                      required
                      inputMode="numeric"
                      value={mobileAccount}
                      onChange={(e) => setMobileAccount(e.target.value.replace(/[^\d]/g, '').slice(0, 11))}
                      placeholder="03001234567"
                      className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 font-mono text-xs tracking-wider text-white placeholder-white/30 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C88A48] transition focus:border-[#DF9638]"
                    />
                  </div>

                  {validationError && (
                    <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                      {validationError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DF9638] to-[#C88A48] font-display text-sm font-bold text-[#070D14] shadow-lg transition hover:brightness-110 active:scale-[0.99] cursor-pointer"
                  >
                    <span>Proceed with {method === 'easypaisa' ? 'Easypaisa' : 'JazzCash'} · {amount}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}

              {/* Bank Transfer / Raast */}
              {method === 'netbanking' && (
                <div className="space-y-4 pt-2">
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 text-xs leading-relaxed text-white/70">
                    <p className="font-bold text-white mb-1">Instant Raast / 1Link Bank Transfer</p>
                    <p className="font-mono text-xs text-[#E5DAC8] my-1">IBAN: PK36SCBL0000001123456701</p>
                    <p className="text-[11px] text-white/50">Title: Encore Luxury Events Management</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setModalState('processing')}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DF9638] to-[#C88A48] font-display text-sm font-bold text-[#070D14] shadow-lg transition hover:brightness-110"
                  >
                    <span>Confirm Bank Transfer · {amount}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-white/40">
                <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
                <span>256-bit TLS Encrypted Transaction · PCI-DSS Compliant</span>
              </div>
            </div>
          )}

          {/* STATE 2: PROCESSING/COMPLETING (The Animated Radar Effect) */}
          {(modalState === 'processing' || modalState === 'completing') && (
            <div className="flex flex-col items-center justify-center py-10">
              {/* Radar Rings Container */}
              <div className="relative flex h-52 w-52 items-center justify-center">
                {/* 3 Concentric Glowing Rings expanding outward */}
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{
                      scale: [1, 2.2],
                      opacity: [0.6, 0],
                    }}
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      delay: i * 0.7,
                      ease: 'easeOut',
                    }}
                    className="absolute h-24 w-24 rounded-full border border-[#0F5A6E] bg-[#0F5A6E]/10"
                  />
                ))}

                {/* Spinning Glowing Outer Ring */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                  className="absolute h-36 w-36 rounded-full border-2 border-dashed border-[#DF9638]/60"
                />

                {/* Inner Center Circle with Pulsing Lock Icon */}
                <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-[#DF9638]/70 bg-gradient-to-tr from-[#0F5A6E] to-[#0A1117] shadow-[0_0_35px_rgba(223,150,56,0.4)]">
                  <motion.div
                    animate={{ scale: [1, 1.12, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <Lock className="h-8 w-8 text-[#E5DAC8]" />
                  </motion.div>
                </div>
              </div>

              {/* Text & Dynamic Percentage Counter */}
              <div className="mt-6 text-center">
                <h4 className="font-display text-xl font-bold text-white">Verifying Payment</h4>
                <p className="mt-1 text-xs text-white/50">
                  Communicating with financial gateway & securing reservation...
                </p>
                <div className="mt-3 font-mono text-2xl font-black text-[#DF9638]">
                  {progressPercent}%
                </div>
              </div>
            </div>
          )}

          {/* STATE 3: SUCCESS (Particle Burst + Receipt Printer) */}
          {modalState === 'success' && (
            <div className="flex flex-col items-center justify-center py-4">
              {/* Particle Burst Explosion */}
              <div className="relative flex h-24 w-24 items-center justify-center">
                {/* Exploding Particles */}
                {particles.map((_, i) => {
                  const angle = (i / particles.length) * 2 * Math.PI
                  const distance = 45 + Math.random() * 25
                  const x = Math.cos(angle) * distance
                  const y = Math.sin(angle) * distance

                  return (
                    <motion.span
                      key={i}
                      initial={{ x: 0, y: 0, scale: 0.8, opacity: 1 }}
                      animate={{ x, y, scale: [0.8, 1.5, 0.8], opacity: [1, 1, 0] }}
                      transition={{ duration: 0.9, ease: 'easeOut' }}
                      className="absolute h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: i % 2 === 0 ? '#10B981' : '#DF9638',
                      }}
                    />
                  )
                })}

                {/* Animated SVG Path Checkmark Circle */}
                <motion.div
                  initial={{ scale: 0.92, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  className="flex h-18 w-18 items-center justify-center rounded-full bg-[#10B981] shadow-[0_0_35px_rgba(16,185,129,0.5)]"
                >
                  <svg className="h-9 w-9 text-white" viewBox="0 0 24 24" fill="none">
                    <motion.path
                      d="M5 13l4 4L19 7"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.6, ease: 'easeInOut', delay: 0.2 }}
                    />
                  </svg>
                </motion.div>
              </div>

              <h4 className="mt-3 font-display text-2xl font-black text-white">
                Payment Successful!
              </h4>
              <p className="mt-1 text-xs text-white/60">
                Order confirmed. Your official attendee pass is ready.
              </p>

              {/* Receipt printer shown for all successful payments. */}
              <div className="mt-4 w-full">
                <ReceiptPrinter
                  amount={amount}
                  eventName={eventName}
                  passType={tier?.name || 'Attendee Pass'}
                  paymentMethod={method}
                  autoStart={true}
                />
              </div>

              {/* Order Actions - shown after receipt animation completes */}
              {showActions && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="mt-5 flex w-full flex-wrap items-center justify-center gap-3"
                >
                  <Link
                    to="/attendee/registrations"
                    onClick={onClose}
                    className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#E5DAC8] px-6 text-xs font-bold text-[#070D14] shadow-lg hover:bg-[#F2E8D8]"
                  >
                    <span>View Attendee Pass</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={onClose}
                    className="flex h-11 items-center justify-center rounded-full border border-white/20 bg-white/[0.05] px-6 text-xs font-bold text-white hover:bg-white/10"
                  >
                    Done
                  </button>
                </motion.div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

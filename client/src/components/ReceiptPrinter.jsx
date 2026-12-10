import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, Printer, RotateCcw, Scissors } from 'lucide-react'

function getLineVariants(reduceMotion) {
  return {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 5, clipPath: 'inset(0 0 100% 0)' },
    visible: {
      opacity: 1,
      y: 0,
      clipPath: 'inset(0 0 0% 0)',
      transition: { duration: reduceMotion ? 0 : 0.16, ease: 'easeOut' },
    },
  }
}

function getLineReveal(reduceMotion) {
  return {
    hidden: {},
    visible: {
      transition: {
        delayChildren: reduceMotion ? 0 : 0.18,
        staggerChildren: reduceMotion ? 0 : 0.11,
      },
    },
  }
}

const barcodeBars = [
  2, 1, 3, 1, 1, 4, 2, 1, 3, 2, 1, 4, 1, 2, 2, 3, 1, 1, 4, 2, 3, 1, 2, 4,
  1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 1, 2, 3, 1, 4,
]

const methodLabels = {
  card: 'Card',
  upi: 'UPI',
  netbanking: 'Bank transfer',
  wallet: 'Wallet',
  easypaisa: 'Easypaisa',
  jazzcash: 'JazzCash',
  mock: 'Demo checkout',
}

function makeTearPath(torn) {
  const points = Array.from({ length: 25 }, (_, index) => {
    const x = (index / 24) * 240
    const y = torn ? (index % 2 === 0 ? 3 : 10) : 10
    return [x, y]
  }).reverse()

  return `M0 0H240V${torn ? 3 : 10} ${points.map(([x, y]) => `L${x} ${y}`).join(' ')} Z`
}

function ActionButton({ children, disabled, onClick, pressed, label }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 text-[10px] font-bold tracking-[0.12em] text-white/75 transition duration-150 hover:border-white/20 hover:bg-white/10 hover:text-white active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C88A48] disabled:cursor-not-allowed disabled:opacity-35 motion-reduce:transition-none"
    >
      {children}
    </button>
  )
}

export default function ReceiptPrinter({
  orderId,
  amount = '$299.00',
  eventName = 'Encore event',
  eventDate,
  passType = 'General Pass',
  paymentMethod = 'card',
  autoStart = true,
  onFinish,
  compact = false,
}) {
  const [status, setStatus] = useState('idle') // idle | printing | printed | tearing
  const [bwMode, setBwMode] = useState(false)
  const [demoOrderId] = useState(() => `ENC-DEMO-${Date.now().toString(36).toUpperCase()}`)
  const [printedAt] = useState(() => new Date())
  const reduceMotion = useReducedMotion()

  const receiptId = orderId || demoOrderId
  const dateLabel = eventDate || printedAt.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  const methodLabel = methodLabels[paymentMethod] || paymentMethod
  const paperLineVariants = getLineVariants(reduceMotion)
  const textRevealVariants = getLineReveal(reduceMotion)

  useEffect(() => {
    if (status !== 'printing') return undefined

    const timer = window.setTimeout(() => {
      setStatus('printed')
      onFinish?.()
    }, reduceMotion ? 0 : 1400)

    return () => window.clearTimeout(timer)
  }, [onFinish, reduceMotion, status])

  useEffect(() => {
    if (status !== 'tearing') return undefined

    // Transition smoothly from tearing to torn state so paper stays visible
    const timer = window.setTimeout(() => setStatus('torn'), reduceMotion ? 0 : 700)
    return () => window.clearTimeout(timer)
  }, [reduceMotion, status])

  // Auto-start printing when mounted (if autoStart is true)
  useEffect(() => {
    if (autoStart) {
      const startTimer = setTimeout(() => setStatus('printing'), 200)
      return () => clearTimeout(startTimer)
    }
  }, [autoStart])

  const handlePrint = () => {
    setStatus('idle')
    setTimeout(() => setStatus('printing'), 80)
  }

  const handleTear = () => {
    if (status === 'printed') setStatus('tearing')
  }

  const handleReset = () => {
    setStatus('idle')
    setTimeout(() => setStatus('printing'), 120)
  }

  const paperColor = bwMode ? '#FFFFFF' : '#FDFBF6'

  return (
    <section
      aria-label="Receipt printer"
      aria-busy={status === 'printing' || status === 'tearing'}
      className="mx-auto w-full max-w-[400px] rounded-2xl bg-[#0A1117] px-3 py-3 sm:px-4 select-none"
    >
      <div className={`relative mx-auto ${compact ? 'max-h-[330px]' : 'max-h-[400px]'} overflow-hidden px-2 pt-1`}>
        {/* Compact 3D printer shell and feed slot */}
        <div className="relative z-20 mx-auto flex h-[54px] w-full max-w-[330px] items-center justify-center rounded-[15px] border border-white/20 bg-gradient-to-b from-[#4A4A4A] to-[#2C2C2C] shadow-[0_10px_22px_rgba(0,0,0,0.38),inset_0_1px_2px_rgba(255,255,255,0.2)]">
          <span className="absolute left-1/2 top-[7px] h-[2px] w-2/3 -translate-x-1/2 rounded-full bg-[#C88A48] shadow-[0_0_8px_rgba(200,138,72,0.3)]" />
          <span className="absolute inset-x-7 bottom-[8px] h-[7px] rounded-full border border-black/70 bg-[#080B0E] shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)]" />
          <span
            className={`absolute right-3 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full transition-colors ${
              status === 'printing' ? 'bg-[#C88A48] animate-pulse shadow-[0_0_8px_#C88A48]' : 'bg-emerald-400'
            }`}
            aria-hidden="true"
          />
        </div>

        {/* Paper feeds from behind the slot and stays within the 400px stage. */}
        <div className={`relative z-10 mx-auto -mt-1 flex ${compact ? 'max-h-[290px] min-h-[230px]' : 'max-h-[330px] min-h-[205px]'} justify-center overflow-hidden [perspective:900px]`}>
          <AnimatePresence initial={false}>
            {status !== 'idle' && (
              <motion.article
                key="receipt-paper"
                initial={{ y: '-100%', opacity: 0.65, rotateX: -3 }}
                animate={
                  status === 'tearing'
                    ? { y: 42, rotate: 7, x: 10, opacity: 1, rotateX: 2 }
                    : status === 'torn'
                    ? { y: 45, rotate: 6, x: 8, opacity: 1, rotateX: 0 }
                    : { y: 0, rotate: 0, x: 0, opacity: 1, rotateX: 0 }
                }
                exit={{ opacity: 0, y: -40, transition: { duration: reduceMotion ? 0 : 0.18 } }}
                transition={
                  status === 'tearing'
                    ? { duration: reduceMotion ? 0 : 0.65, ease: [0.23, 1, 0.32, 1] }
                    : { duration: reduceMotion ? 0 : 1.3, ease: [0.23, 1, 0.32, 1] }
                }
                className={`relative my-0.5 w-full max-w-[290px] self-start overflow-hidden border border-black/10 ${compact ? 'px-4 pb-3 pt-4' : 'px-5 pb-4 pt-5'} text-left shadow-[0_16px_30px_rgba(0,0,0,0.35)] ${
                  bwMode ? 'grayscale' : ''
                }`}
                style={{ backgroundColor: paperColor }}
                aria-label={`Receipt ${receiptId}`}
              >
                {/* Animated jagged edge reveals as the paper tears. */}
                <svg
                  className="pointer-events-none absolute inset-x-0 top-0 z-20 h-3 w-full"
                  viewBox="0 0 240 12"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <motion.path
                    initial={{ d: makeTearPath(false) }}
                    animate={{ d: makeTearPath(status === 'tearing' || status === 'torn') }}
                    transition={{ duration: reduceMotion ? 0 : 0.3, ease: 'easeOut' }}
                    fill={paperColor}
                  />
                </svg>

                <motion.div
                  variants={textRevealVariants}
                  initial="hidden"
                  animate={status === 'idle' ? 'hidden' : 'visible'}
                  className={bwMode ? 'text-[#000000]' : 'text-[#1E1E24]'}
                >
                  <motion.header variants={paperLineVariants} className="text-center">
                    <p className={`font-display text-sm font-black tracking-[0.2em] ${bwMode ? 'text-black' : 'text-[#0F5A6E]'}`}>
                      ✦ ENCORE ✦
                    </p>
                    <p className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.18em] opacity-60">
                      Events &amp; passes
                    </p>
                  </motion.header>

                  <motion.div variants={paperLineVariants} className="my-3 flex items-center justify-center gap-1.5 border-y border-dashed border-black/20 py-2">
                    <Check className={`h-3.5 w-3.5 ${bwMode ? 'text-black' : 'text-emerald-700'}`} aria-hidden="true" />
                    <span className="text-[10px] font-black uppercase tracking-[0.12em]">Payment successful</span>
                  </motion.div>

                  <motion.div variants={textRevealVariants} className="space-y-2 font-mono text-[10px] leading-tight">
                    <motion.div variants={paperLineVariants} className="flex items-start justify-between gap-3">
                      <span className="shrink-0 opacity-55">ORDER ID</span>
                      <span className="break-all text-right font-bold">{receiptId}</span>
                    </motion.div>
                    <motion.div variants={paperLineVariants} className="flex items-start justify-between gap-3">
                      <span className="shrink-0 opacity-55">DATE</span>
                      <span className="text-right">{dateLabel}</span>
                    </motion.div>
                    <motion.div variants={paperLineVariants} className="flex items-start justify-between gap-3">
                      <span className="shrink-0 opacity-55">METHOD</span>
                      <span className="text-right">{methodLabel} (demo)</span>
                    </motion.div>
                  </motion.div>

                  <motion.div variants={paperLineVariants} className="my-3 border-t border-dashed border-black/20 pt-3">
                    <p className="break-words text-center font-display text-[12px] font-bold leading-snug">{eventName}</p>
                    <p className="mt-1 text-center text-[9px] opacity-65">{passType}</p>
                  </motion.div>

                  <motion.div variants={paperLineVariants} className="flex items-center justify-between border-t border-dashed border-black/20 pt-3 font-mono text-[10px] font-bold">
                    <span>TOTAL PAID</span>
                    <span className={bwMode ? 'text-black' : 'text-[#0F5A6E]'}>{amount}</span>
                  </motion.div>

                  <motion.footer variants={paperLineVariants} className="mt-4 border-t border-dashed border-black/20 pt-2">
                    <div className="flex h-7 items-end justify-center gap-[2px]" aria-hidden="true">
                      {barcodeBars.map((height, index) => (
                        <span
                          key={`${index}-${height}`}
                          className="w-[2px] bg-[#1E1E24]"
                          style={{ height: `${height * 4}px` }}
                        />
                      ))}
                    </div>
                    <p className="mt-1 text-center font-mono text-[8px] tracking-[0.18em] opacity-60">
                      {receiptId}-DEMO
                    </p>
                  </motion.footer>
                </motion.div>
              </motion.article>
            )}
          </AnimatePresence>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {status === 'printing' ? 'Printing receipt.' : status === 'printed' ? 'Receipt ready.' : status === 'tearing' ? 'Tearing receipt.' : 'Printer ready.'}
      </p>

      <div className={`relative z-30 mt-3 flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/10 bg-[#17212A] ${compact ? 'p-1' : 'p-1.5'} shadow-[0_8px_24px_rgba(0,0,0,0.28)]`}>
        <ActionButton
          label="Print receipt"
          disabled={status === 'printing' || status === 'printed' || status === 'tearing'}
          onClick={handlePrint}
        >
          <Printer className="h-3.5 w-3.5 text-[#C88A48]" aria-hidden="true" />
          PRINT
        </ActionButton>
        <ActionButton label="Tear receipt" disabled={status !== 'printed'} onClick={handleTear}>
          <Scissors className="h-3.5 w-3.5 text-[#C88A48]" aria-hidden="true" />
          TEAR
        </ActionButton>
        <ActionButton label="Reset printer" onClick={handleReset}>
          <RotateCcw className="h-3.5 w-3.5 text-white/60" aria-hidden="true" />
          RESET
        </ActionButton>
        <ActionButton
          label={bwMode ? 'Switch to color mode' : 'Switch to black and white mode'}
          pressed={bwMode}
          onClick={() => setBwMode((current) => !current)}
        >
          <span className={`h-3.5 w-3.5 rounded-sm border ${bwMode ? 'border-black bg-black' : 'border-[#C88A48] bg-gradient-to-br from-[#0F5A6E] to-[#C88A48]'}`} aria-hidden="true" />
          {bwMode ? 'B&W ON' : 'COLOR'}
        </ActionButton>
      </div>
      <p className="mt-2 text-center text-[9px] text-white/45">Demo receipt only. No payment was processed by a bank.</p>
    </section>
  )
}

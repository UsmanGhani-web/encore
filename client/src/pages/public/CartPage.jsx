import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  CreditCard,
  Download,
  LoaderCircle,
  Minus,
  Plus,
  Printer,
  ShoppingBag,
  Trash2,
  ShieldCheck,
  Ticket,
  User,
  X,
} from 'lucide-react'
import { AnimatedNumber } from '@/components/ui/animated-number'
import PublicHeader from '@/components/navigation/PublicHeader'
import PublicFooter from '@/components/navigation/PublicFooter'
import PaymentMethodSelector from '@/components/payment/PaymentMethodSelector'
import PaymentModal from '@/components/PaymentModal'
import BadgeInfoForm from '@/components/BadgeInfoForm'
import ReceiptPrinter from '@/components/ReceiptPrinter'
import { downloadPaymentReceipt } from '@/lib/paymentReceipt'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { api, ApiError } from '@/lib/api'

function money(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount || 0)
}

export default function CartPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { items, count, setQuantity, removeFromCart, clearCart } = useCart()
  const [method, setMethod] = useState('card')
  const [walletNumber, setWalletNumber] = useState('')
  const [checkingOut, setCheckingOut] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [confirmedRegId, setConfirmedRegId] = useState(null)
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const [showBadgeForm, setShowBadgeForm] = useState(false)
  const [badgeInfo, setBadgeInfo] = useState(null)
  const [showReceiptModal, setShowReceiptModal] = useState(false)
  const [receiptPayment, setReceiptPayment] = useState(null)
  const [registrationsCount, setRegistrationsCount] = useState(0)

  const currency = items[0]?.currency || 'USD'
  const displayTotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

  async function checkout() {
    if (!user) {
      setError('Please sign in as an attendee to complete your reservation.')
      return
    }
    if (items.length === 0) return

    if (['easypaisa', 'jazzcash'].includes(method) && walletNumber.replace(/\D/g, '').length !== 11) {
      setError('Enter a valid 11-digit Pakistani mobile number.')
      return
    }

    // Always show badge info form before proceeding with payment for all methods
    setShowBadgeForm(true)
  }

  async function handleBadgeInfoSubmit(info) {
    setBadgeInfo(info)
    setShowBadgeForm(false)

    if (method === 'card') {
      setPaymentModalOpen(true)
    } else {
      await processPayment(info)
    }
  }

  async function processPayment(submittedBadgeInfo) {
    const finalBadgeInfo = submittedBadgeInfo || badgeInfo || {}
    setCheckingOut(true)
    setError('')
    setSuccess('')
    let completed = 0
    let lastRegId = null
    let lastPayment = null
    try {
      for (const item of items) {
        const { registration, payment } = await api.post(`/events/${item.eventId}/register`, {
          ticketTier: item.tierId,
          quantity: item.quantity,
          badgeInfo: finalBadgeInfo,
        })
        if (registration?._id) lastRegId = registration._id
        if (payment) {
          const payRes = await api.post(`/payments/${payment._id}/pay`, {
            method,
            mobileAccount: ['easypaisa', 'jazzcash'].includes(method) ? walletNumber : undefined,
          })
          lastPayment = payRes?.payment || payment
        }
        removeFromCart(item.eventId)
        completed += 1
      }
      setConfirmedRegId(lastRegId)
      setRegistrationsCount(completed) // Track actual registrations made
      // Set receipt data BEFORE clearing cart to avoid state update conflicts
      setReceiptPayment({
        _id: lastPayment?._id || `TXN-${Date.now().toString(36).toUpperCase()}`,
        transactionId: lastPayment?.transactionId || lastPayment?._id || `TXN-${Date.now().toString(36).toUpperCase()}`,
        amount: displayTotal,
        currency,
        event: items[0] ? { title: items[0].eventTitle } : { title: 'Encore Event Pass' },
        paidAt: new Date().toISOString(),
        method,
        registration: { ticketTier: items[0]?.tierName || 'Attendee Pass' },
      })
      setShowReceiptModal(true)
      clearCart()
      setSuccess('Your passes are confirmed! Official admission receipt printed below.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Checkout failed. Your remaining cart items are saved.')
    } finally {
      setCheckingOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#070D14] text-white">
      <PublicHeader />
      <main className="mx-auto min-h-[65vh] max-w-6xl px-4 py-10 sm:px-7 lg:py-14">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E5DAC8]">Your Tickets</p>
            <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              Tickets <span className="text-white/40">(<AnimatedNumber value={success ? registrationsCount : count} className="inline tabular-nums" />)</span>
            </h1>
          </div>
          {items.length > 0 && <button onClick={clearCart} className="text-sm text-white/50 underline-offset-4 hover:text-white hover:underline cursor-pointer">Clear all</button>}
        </div>

        {items.length === 0 ? (
          <div className="rounded-3xl border border-white/[0.09] bg-white/[0.035] px-6 py-16 text-center backdrop-blur-xl">
            {success ? (
              <Ticket className="mx-auto h-12 w-12 text-[#E5DAC8]" />
            ) : (
              <ShoppingBag className="mx-auto h-9 w-9 text-white/45" />
            )}
            <h2 className="mt-4 text-xl font-semibold">{success ? 'Order Confirmed!' : 'Your tickets list is empty'}</h2>
            <p className="mt-2 text-sm text-white/55">{success || 'Choose an event pass to see it here before checkout.'}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {confirmedRegId && (
                <Link to={`/badge/${confirmedRegId}`} className="inline-flex items-center gap-2 rounded-full bg-[#E5DAC8] px-6 py-3 text-sm font-bold text-[#070D14] shadow-lg hover:bg-[#F2E8D8]">
                  <span>View Official Badge 🎫</span>
                </Link>
              )}
              <Link to="/events" className="inline-flex rounded-full border border-white/20 bg-white/[0.05] px-6 py-3 text-sm font-semibold text-white hover:bg-white/10">Browse events</Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.9fr)] items-start">
            <section className="h-fit rounded-3xl border border-white/[0.1] bg-white/[0.035] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-2xl sm:p-7" aria-labelledby="cart-items-title">
              <div className="mb-5 flex items-center justify-between border-b border-white/[0.08] pb-4">
                <div>
                  <h2 id="cart-items-title" className="text-lg font-bold text-white">Selected Passes & Seats</h2>
                  <p className="mt-0.5 text-xs text-white/50">Review your ticket reservations before checkout</p>
                </div>
                <span className="rounded-full bg-[#DF9638]/15 px-3 py-1 text-xs font-bold text-[#E5DAC8] border border-[#DF9638]/30">
                  {items.length} {items.length === 1 ? 'Event' : 'Events'}
                </span>
              </div>
              <div className="divide-y divide-white/[0.08]">
                {items.map((item) => (
                  <article key={item.eventId} className="flex flex-col gap-4 py-5 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-[#0F5A6E]/30 px-2 py-0.5 text-[10px] font-bold text-[#E5DAC8] border border-[#0F5A6E]/50">
                          {item.tierName || 'Attendee Pass'}
                        </span>
                        {item.seatCode && (
                          <span className="rounded-md bg-[#DF9638]/20 px-2 py-0.5 text-[10px] font-mono font-bold text-[#E5DAC8] border border-[#DF9638]/40">
                            Seat: {item.seatCode}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 truncate font-bold text-base text-white">{item.eventTitle}</h3>
                      <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-white/50">
                        {item.date && (
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="h-3.5 w-3.5" />
                            {item.date}
                          </span>
                        )}
                        {item.venue && <span>• {item.venue}</span>}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-5 sm:justify-end">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center rounded-full border border-white/10 bg-white/[0.04] p-1">
                          <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setQuantity(item.eventId, Math.max(1, item.quantity - 1))}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-white/70 hover:bg-white/10 cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </motion.button>
                          <span className="mx-2 font-mono text-sm font-bold text-white w-6 text-center">
                            <AnimatedNumber value={item.quantity} />
                          </span>
                          <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setQuantity(item.eventId, Math.min(20, item.quantity + 1))}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-white/70 hover:bg-white/10 cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </motion.button>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-base font-bold text-white">{money(item.unitPrice * item.quantity, item.currency)}</p>
                          <p className="text-[11px] text-white/40">{money(item.unitPrice, item.currency)} each</p>
                        </div>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.eventId)}
                        className="rounded-lg p-2 text-white/40 hover:bg-white/10 hover:text-rose-400 cursor-pointer"
                        aria-label={`Remove ${item.eventTitle} pass`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <aside className="space-y-5">
              <section className="rounded-3xl border border-white/[0.1] bg-white/[0.035] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-2xl sm:p-6" aria-labelledby="payment-method-title">
                <div className="mb-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E5DAC8]">Checkout</p>
                  <h2 id="payment-method-title" className="mt-1 text-lg font-bold text-white">Payment Method</h2>
                </div>

                <PaymentMethodSelector
                  value={method}
                  onChange={(nextMethod) => { setMethod(nextMethod); setError('') }}
                  disabled={checkingOut}
                />

                {/* Card Payment Info */}
                {method === 'card' && (
                  <div className="mt-4 rounded-2xl border border-white/[0.1] bg-gradient-to-br from-white/[0.04] to-transparent p-4 text-xs">
                    <div className="flex items-center justify-between text-white/80">
                      <span className="font-semibold text-white flex items-center gap-1.5">
                        <CreditCard className="h-4 w-4 text-[#DF9638]" /> Credit / Debit Card
                      </span>
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
                        <ShieldCheck className="h-3.5 w-3.5" /> 256-Bit SSL
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-white/50">
                      You will verify card details in our secure payment terminal with live 3D pass preview upon clicking Pay.
                    </p>
                  </div>
                )}

                {/* Easypaisa / JazzCash Input */}
                {(method === 'easypaisa' || method === 'jazzcash') && (
                  <div className="mt-4 rounded-2xl border border-white/[0.12] bg-white/[0.03] p-4 text-xs">
                    <p className="font-bold text-white">
                      {method === 'easypaisa' ? 'Easypaisa Mobile Wallet' : 'JazzCash Mobile Account'}
                    </p>
                    <p className="mt-1 text-white/60 text-[11px]">
                      Enter your 11-digit Pakistani mobile number to approve payment.
                    </p>
                    <div className="mt-3">
                      <input
                        type="tel"
                        maxLength={11}
                        value={walletNumber}
                        onChange={(event) => setWalletNumber(event.target.value.replace(/\D/g, '').slice(0, 11))}
                        placeholder="03001234567"
                        className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 font-mono text-xs text-white placeholder-white/30 outline-none focus:border-[#DF9638]"
                      />
                    </div>
                  </div>
                )}

                {method === 'netbanking' && (
                  <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs leading-relaxed text-white/55">
                    Demo checkout records Bank Transfer / Raast as the selected method and issues an official admission badge.
                  </p>
                )}
              </section>

              <section className="rounded-3xl border border-white/[0.1] bg-white/[0.035] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-2xl sm:p-6" aria-label="Order total">
                <div className="flex items-center justify-between text-sm text-white/60"><span>Passes (<AnimatedNumber value={count} className="inline tabular-nums" />)</span><span>{money(displayTotal, currency)}</span></div>
                <div className="mt-3 flex items-center justify-between border-t border-white/[0.08] pt-4"><span className="font-semibold">Total</span><span className="text-2xl font-bold text-[#E5DAC8]">{money(displayTotal, currency)}</span></div>
                {error && <p role="alert" className="mt-4 rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2.5 text-sm text-rose-200">{error}</p>}
                {success && <p role="status" className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3 py-2.5 text-sm text-emerald-200">{success}</p>}

                <motion.button
                  type="button"
                  onClick={checkout}
                  disabled={checkingOut || items.length === 0}
                  whileHover={checkingOut ? undefined : { y: -1, scale: 1.01 }}
                  whileTap={checkingOut ? undefined : { scale: 0.985 }}
                  className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#DF9638] via-[#E5DAC8] to-[#DF9638] px-5 py-3 text-sm font-bold text-[#070D14] shadow-[0_10px_28px_rgba(223,150,56,0.2)] transition-shadow hover:shadow-[0_12px_34px_rgba(223,150,56,0.32)] disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
                >
                  {checkingOut ? (
                    <><LoaderCircle className="h-4 w-4 animate-spin" /> Processing payment…</>
                  ) : (
                    <>Pay {money(displayTotal, currency)} <ArrowRight className="h-4 w-4" /></>
                  )}
                </motion.button>

                <p className="mt-4 flex items-center gap-2 text-[11px] leading-relaxed text-white/50">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                  Official pass issued directly to your delegate badge profile.
                </p>
                {!user && (
                  <p className="mt-3 text-center text-xs text-white/50">
                    You’ll need to <Link to="/login" className="text-[#E5DAC8] underline">sign in</Link> to complete your order.
                  </p>
                )}
              </section>
            </aside>
          </div>
        )}
      </main>
      <PublicFooter />

      {/* Badge Info Form Modal - shown before payment */}
      {showBadgeForm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowBadgeForm(false)}
            className="fixed inset-0 bg-[#0A1117]/85 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative z-10 w-full max-w-lg rounded-3xl border border-white/[0.12] bg-[#0E1A26]/95 p-6 shadow-2xl backdrop-blur-2xl sm:p-8"
          >
            <div className="mb-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DF9638] to-[#C88A48]">
                  <User className="h-6 w-6 text-[#070D14]" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-white">Badge Information</h3>
                  <p className="text-sm text-white/60">This info will be printed on your attendee badge</p>
                </div>
              </div>
            </div>
            <BadgeInfoForm
              onSubmit={handleBadgeInfoSubmit}
              initialData={{
                fullName: user?.name || '',
                email: user?.email || '',
                company: user?.companyName || '',
                jobTitle: user?.jobTitle || '',
              }}
            />
          </motion.div>
        </div>
      )}

      {/* Unified PaymentModal for Card checkout with Animated Receipt */}
      {items[0] && (
        <PaymentModal
          open={paymentModalOpen}
          event={{
            _id: items[0].eventId,
            title: items.length > 1 ? `${items[0].eventTitle} + ${items.length - 1} more` : items[0].eventTitle,
            ticketPrice: displayTotal,
          }}
          tier={{
            id: items[0].tierId || 'general',
            name: items.length > 1 ? `${items.length} Event Passes` : (items[0].tierName || 'General Pass'),
            price: money(displayTotal, currency),
          }}
          onClose={() => {
            setPaymentModalOpen(false)
            if (confirmedRegId) {
              setShowReceiptModal(true)
              setReceiptPayment({
                _id: `TXN-${Date.now().toString(36).toUpperCase()}`,
                transactionId: `TXN-${Date.now().toString(36).toUpperCase()}`,
                amount: displayTotal,
                currency,
                event: items[0] ? { title: items[0].eventTitle } : { title: 'Encore Event Pass' },
                paidAt: new Date().toISOString(),
                method: 'card',
                registration: { ticketTier: items[0]?.tierName || 'Attendee Pass' },
              })
            }
          }}
          onCompletePayment={async (payMethod) => {
            setCheckingOut(true)
            setError('')
            let lastRegId = null
            let lastPayment = null
            let completed = 0
            try {
              for (const item of items) {
                const { registration, payment } = await api.post(`/events/${item.eventId}/register`, {
                  ticketTier: item.tierId,
                  quantity: item.quantity,
                  badgeInfo: badgeInfo,
                })
                if (registration?._id) lastRegId = registration._id
                if (payment) {
                  const payRes = await api.post(`/payments/${payment._id}/pay`, { method: payMethod || 'card' })
                  lastPayment = payRes?.payment || payment
                }
                removeFromCart(item.eventId)
                completed += 1
              }
              setConfirmedRegId(lastRegId)
              setRegistrationsCount(completed) // Track actual registrations made
              // Set receipt data BEFORE clearing cart to avoid state update conflicts
              setReceiptPayment({
                _id: lastPayment?._id || `TXN-${Date.now().toString(36).toUpperCase()}`,
                transactionId: lastPayment?.transactionId || lastPayment?._id || `TXN-${Date.now().toString(36).toUpperCase()}`,
                amount: displayTotal,
                currency,
                event: items[0] ? { title: items[0].eventTitle } : { title: 'Encore Event Pass' },
                paidAt: new Date().toISOString(),
                method: payMethod || 'card',
                registration: { ticketTier: items[0]?.tierName || 'Attendee Pass' },
              })
              setShowReceiptModal(true)
              clearCart()
              setSuccess('Your passes are confirmed! Official admission receipt printed below.')
            } catch (err) {
              const errorMsg = err instanceof ApiError ? err.message : 'Checkout failed.'
              setError(errorMsg)
              throw new Error(errorMsg)
            } finally {
              setCheckingOut(false)
            }
          }}
          onSuccess={() => {}}
        />
      )}

      {/* Receipt Printer Modal – shown after all payment methods complete */}
      <AnimatePresence>
        {showReceiptModal && receiptPayment && (
          <motion.div
            className="fixed inset-0 z-[200] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute inset-0 bg-[#0A1117]/90 backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setShowReceiptModal(false)
                if (confirmedRegId) navigate(`/badge/${confirmedRegId}`)
              }}
            />
            <motion.div
              className="relative z-10 w-full max-w-md max-h-[85vh] overflow-y-auto overflow-x-hidden rounded-3xl border border-white/10 bg-[#0E1A26] shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_40px_rgba(15,90,110,0.2)]"
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              transition={{ type: 'spring', stiffness: 350, damping: 26 }}
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0F5A6E]/20">
                    <Printer className="h-4 w-4 text-[#C88A48]" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#E5DAC8]/60">Payment Receipt</p>
                    <h3 className="font-display text-sm font-bold text-white">
                      {receiptPayment.event?.title || 'Encore Event'}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowReceiptModal(false)
                    if (confirmedRegId) navigate(`/badge/${confirmedRegId}`)
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/50 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Receipt Animation */}
              <div className="p-4">
                <ReceiptPrinter
                  orderId={receiptPayment.transactionId || receiptPayment._id}
                  amount={money(receiptPayment.amount, receiptPayment.currency)}
                  eventName={receiptPayment.event?.title || 'Encore Event'}
                  eventDate={receiptPayment.paidAt ? new Date(receiptPayment.paidAt).toLocaleString() : undefined}
                  passType={receiptPayment.registration?.ticketTier || 'Attendee Pass'}
                  paymentMethod={receiptPayment.method || method}
                  autoStart={true}
                  compact={true}
                />
              </div>

              {/* Footer Actions: Download PDF, View Badge, Done */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] px-6 py-4">
                <button
                  type="button"
                  onClick={() => downloadPaymentReceipt(receiptPayment)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C88A48] transition hover:text-[#E5DAC8]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </button>
                <div className="flex items-center gap-2">
                  {confirmedRegId && (
                    <Link
                      to={`/badge/${confirmedRegId}`}
                      onClick={() => setShowReceiptModal(false)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#E5DAC8] px-4 py-2 text-xs font-bold text-[#070D14] shadow-lg transition hover:bg-[#F2E8D8]"
                    >
                      <Ticket className="h-3.5 w-3.5" />
                      View Badge
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setShowReceiptModal(false)
                      navigate('/attendee/registrations')
                    }}
                    className="rounded-full border border-white/15 bg-white/[0.04] px-5 py-2 text-xs font-bold text-white transition hover:bg-white/10"
                  >
                    Done
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

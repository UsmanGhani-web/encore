import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock,
  Receipt,
  Download,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  X,
  Sparkles,
  Eye,
  Printer,
  Calendar,
  Tag,
  Hash,
} from 'lucide-react'
import Card, { CardHeader } from '@/components/common/Card'
import Button from '@/components/common/Button'
import Badge from '@/components/common/Badge'
import PageHeader from '@/components/common/PageHeader'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'
import { useToast } from '@/components/common/Toaster'
import { api, ApiError } from '@/lib/api'
import { formatDate, formatDateTime } from '@/lib/format'
import ReceiptPrinter from '@/components/ReceiptPrinter'
import PaymentMethodSelector from '@/components/payment/PaymentMethodSelector'
import { downloadPaymentReceipt } from '@/lib/paymentReceipt'

/* ─── helpers ─────────────────────────────────────────────────────── */
const statusConfig = {
  pending:   { tone: 'pending',  icon: Clock,        label: 'Pending',   color: 'text-amber-400',  bg: 'bg-amber-400/10' },
  completed: { tone: 'approved', icon: CheckCircle2, label: 'Completed', color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  failed:    { tone: 'rejected', icon: XCircle,      label: 'Failed',    color: 'text-rose-400',   bg: 'bg-rose-400/10' },
  refunded:  { tone: 'neutral',  icon: Receipt,      label: 'Refunded',  color: 'text-white/50',   bg: 'bg-white/5' },
  cancelled: { tone: 'neutral',  icon: XCircle,      label: 'Cancelled', color: 'text-white/50',   bg: 'bg-white/5' },
}

const typeLabels = {
  seat: 'Seat Reservation',
  booth: 'Booth Booking',
  registration: 'Event Registration',
}

const methodLabels = {
  mock: 'Demo checkout',
  card: 'Credit / Debit Card',
  upi: 'UPI',
  netbanking: 'Bank Transfer',
  wallet: 'Wallet',
  easypaisa: 'Easypaisa',
  jazzcash: 'JazzCash',
}

function formatCurrency(amount, currency = 'USD') {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${currency} ${Number(amount || 0).toFixed(2)}`
  }
}

/* ─── animation variants ──────────────────────────────────────────── */
const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
}

/* ─── Receipt Viewer Modal ────────────────────────────────────────── */
function ReceiptModal({ payment, onClose }) {
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[200] flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* backdrop */}
        <motion.div
          className="absolute inset-0 bg-[#0A1117]/90 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        {/* modal */}
        <motion.div
          className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#0E1A26] shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_40px_rgba(15,90,110,0.2)]"
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ type: 'spring', stiffness: 350, damping: 26 }}
        >
          {/* header */}
          <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0F5A6E]/20">
                <Printer className="h-4 w-4 text-[#C88A48]" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#E5DAC8]/60">Payment Receipt</p>
                <h3 className="font-display text-sm font-bold text-white">
                  {payment.event?.title || 'Encore Event'}
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/50 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* receipt printer */}
          <div className="p-4">
            <ReceiptPrinter
              orderId={payment.transactionId || payment._id}
              amount={formatCurrency(payment.amount, payment.currency)}
              eventName={payment.event?.title || 'Encore Event'}
              eventDate={payment.paidAt ? new Date(payment.paidAt).toLocaleString() : undefined}
              passType={
                payment.registration?.ticketTier ||
                typeLabels[payment.type] ||
                'Attendee Pass'
              }
              paymentMethod={payment.method || 'mock'}
              autoStart={true}
            />
          </div>

          {/* footer actions */}
          <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-4">
            <button
              type="button"
              onClick={() => downloadPaymentReceipt(payment)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C88A48] transition hover:text-[#E5DAC8]"
            >
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/15 bg-white/[0.04] px-5 py-2 text-xs font-bold text-white transition hover:bg-white/10"
            >
              Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

/* ─── Checkout Modal (for pending payments) ───────────────────────── */
function CheckoutModal({ payment, onClose, onSuccess }) {
  const toast = useToast()
  const [method, setMethod] = useState('card')
  const [processing, setProcessing] = useState(false)
  const [result, setResult] = useState(null)

  const handlePay = async () => {
    setProcessing(true)
    try {
      await api.post(`/payments/${payment._id}/pay`, { method })
      setResult('success')
      toast.success('Payment completed!', { title: 'Confirmed' })
      setTimeout(() => {
        onSuccess()
        onClose()
      }, 2200)
    } catch (err) {
      setResult('error')
      toast.error(err instanceof ApiError ? err.message : 'Payment failed. Try again.')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[200] flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={!processing && !result ? onClose : undefined}
        />
        <motion.div
          className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#0E1A26] shadow-2xl"
          initial={{ opacity: 0, scale: 0.92, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 30 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <AnimatePresence>
            {result && (
              <motion.div
                className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#0E1A26]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {result === 'success' ? (
                  <>
                    <motion.div
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 200, damping: 12 }}
                      className="relative flex h-20 w-20 items-center justify-center rounded-full bg-emerald-400/10"
                    >
                      <CheckCircle2 className="h-10 w-10 text-emerald-400" strokeWidth={1.5} />
                      <motion.div
                        className="absolute inset-0 rounded-full border-2 border-emerald-400"
                        initial={{ scale: 1, opacity: 0.5 }}
                        animate={{ scale: 2.2, opacity: 0 }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                      />
                    </motion.div>
                    <p className="font-display text-xl font-bold text-white">Payment Successful!</p>
                    <p className="text-sm text-white/50">Transaction confirmed</p>
                  </>
                ) : (
                  <>
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-rose-400/10">
                      <XCircle className="h-10 w-10 text-rose-400" strokeWidth={1.5} />
                    </div>
                    <p className="font-display text-xl font-bold text-white">Payment Failed</p>
                    <Button variant="outline" size="sm" onClick={() => setResult(null)}>Retry</Button>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* header */}
          <div className="border-b border-white/[0.08] bg-gradient-to-br from-[#0F5A6E] to-[#0A3A4A] px-6 py-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                  <ShieldCheck className="h-5 w-5 text-white" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-white">Secure Checkout</h3>
                  <p className="text-xs text-white/60">256-bit encrypted</p>
                </div>
              </div>
              <button
                onClick={onClose}
                disabled={processing}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* body */}
          <div className="p-6 space-y-5">
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-white/50">Payment Summary</p>
              <p className="mt-2 font-display text-sm font-semibold text-white">
                {payment.description || typeLabels[payment.type] || payment.type}
              </p>
              {payment.event?.title && (
                <p className="mt-1 text-xs text-white/50">{payment.event.title}</p>
              )}
              <div className="mt-3 flex items-baseline justify-between border-t border-white/[0.08] pt-3">
                <span className="text-xs font-bold uppercase tracking-wider text-white/50">Total</span>
                <span className="font-display text-2xl font-black text-[#C88A48]">
                  {formatCurrency(payment.amount, payment.currency)}
                </span>
              </div>
            </div>

            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-white/50">Payment Method</p>
              <PaymentMethodSelector value={method} onChange={setMethod} disabled={processing} />
            </div>

            <button
              type="button"
              onClick={handlePay}
              disabled={processing}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DF9638] via-[#E5DAC8] to-[#DF9638] font-display text-sm font-black text-[#070D14] shadow-[0_8px_25px_rgba(223,150,56,0.35)] transition hover:brightness-110 disabled:opacity-60"
            >
              {processing ? 'Processing…' : (
                <>
                  Pay {formatCurrency(payment.amount, payment.currency)}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="text-center text-xs text-white/30">
              <ShieldCheck className="mr-1 inline-block h-3.5 w-3.5 align-text-bottom" />
              Your payment information is secure and encrypted
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

/* ─── Stats Bar ───────────────────────────────────────────────────── */
function StatsBar({ payments }) {
  const totalPaid = payments.reduce((s, p) => s + (p.status === 'completed' ? p.amount : 0), 0)
  const completed = payments.filter((p) => p.status === 'completed').length
  const pending = payments.filter((p) => p.status === 'pending').length
  const currency = payments.find((p) => p.currency)?.currency || 'USD'

  const stats = [
    {
      label: 'Total Paid',
      value: formatCurrency(totalPaid, currency),
      icon: Sparkles,
      color: 'text-[#C88A48]',
      bg: 'bg-[#C88A48]/10',
    },
    {
      label: 'Completed',
      value: completed,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bg: 'bg-emerald-400/10',
    },
    {
      label: 'Pending',
      value: pending,
      icon: Clock,
      color: 'text-amber-400',
      bg: 'bg-amber-400/10',
    },
  ]

  return (
    <motion.div
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {stats.map((s) => (
        <motion.div key={s.label} variants={itemVariants}>
          <div className="flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${s.bg}`}>
              <s.icon className={`h-5 w-5 ${s.color}`} strokeWidth={1.75} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-white/40">{s.label}</p>
              <p className="font-display text-lg font-black text-white">{s.value}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </motion.div>
  )
}

/* ─── Payment Card ────────────────────────────────────────────────── */
function PaymentCard({ payment, onViewReceipt, onPayNow }) {
  const cfg = statusConfig[payment.status] || statusConfig.pending
  const StatusIcon = cfg.icon

  return (
    <motion.div variants={itemVariants}>
      <div className="group rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 transition hover:border-white/15 hover:bg-white/[0.04]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          {/* left: icon + details */}
          <div className="flex min-w-0 items-start gap-4">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${cfg.bg}`}>
              <StatusIcon className={`h-6 w-6 ${cfg.color}`} strokeWidth={1.75} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-sm font-bold text-white sm:text-base">
                  {payment.event?.title || 'Event Payment'}
                </h3>
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${cfg.bg} ${cfg.color}`}>
                  {cfg.label}
                </span>
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/40">
                <span className="inline-flex items-center gap-1">
                  <Tag className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {typeLabels[payment.type] || payment.type}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {formatDateTime(payment.paidAt || payment.createdAt)}
                </span>
                <span>{methodLabels[payment.method] || 'Demo checkout'}</span>
              </div>

              {payment.transactionId && (
                <p className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] text-white/30">
                  <Hash className="h-3 w-3" strokeWidth={2} />
                  {payment.transactionId}
                </p>
              )}

              {payment.description && (
                <p className="mt-1 text-xs text-white/35 line-clamp-1">{payment.description}</p>
              )}

              {payment.status === 'cancelled' && (
                <p className="mt-2 text-xs text-rose-400/70">
                  Cancelled — event was cancelled before payment completed.
                </p>
              )}

              {payment.refund && (
                <div className="mt-3 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3.5 py-3 text-xs text-white/50">
                  <p className="font-semibold text-white/70 mb-1">Simulated Refund</p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <span>Refund amount</span><span className="text-right font-mono">{formatCurrency(payment.refund.amount, payment.currency)}</span>
                    <span>30% deduction</span><span className="text-right font-mono">{formatCurrency(payment.refund.deduction, payment.currency)}</span>
                    <span>Processed at</span><span className="text-right">{formatDate(payment.refund.processedAt)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* right: amount + actions */}
          <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-2">
            <p className="font-display text-xl font-black text-white">
              {formatCurrency(payment.amount, payment.currency)}
            </p>

            <div className="flex items-center gap-2">
              {(payment.status === 'completed' || payment.status === 'refunded') && (
                <>
                  <button
                    type="button"
                    onClick={() => onViewReceipt(payment)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#C88A48]/40 bg-[#C88A48]/10 px-3.5 py-2 text-[11px] font-bold text-[#C88A48] transition hover:bg-[#C88A48]/20"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Receipt
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadPaymentReceipt(payment)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[11px] font-bold text-white/60 transition hover:bg-white/10 hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </>
              )}

              {payment.status === 'pending' && (
                <button
                  type="button"
                  onClick={() => onPayNow(payment)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#DF9638] to-[#C88A48] px-4 py-2 text-[11px] font-black text-[#070D14] shadow-[0_4px_15px_rgba(223,150,56,0.3)] transition hover:brightness-110"
                >
                  Pay Now
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

/* ─── Filter Bar ──────────────────────────────────────────────────── */
function FilterBar({ activeFilter, onFilter }) {
  const filters = [
    { key: 'all', label: 'All' },
    { key: 'completed', label: 'Completed' },
    { key: 'pending', label: 'Pending' },
    { key: 'failed', label: 'Failed' },
    { key: 'refunded', label: 'Refunded' },
  ]

  return (
    <div className="flex flex-wrap gap-2">
      {filters.map((f) => (
        <button
          key={f.key}
          type="button"
          onClick={() => onFilter(f.key)}
          className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
            activeFilter === f.key
              ? 'bg-[#C88A48] text-[#070D14] shadow-[0_4px_12px_rgba(200,138,72,0.3)]'
              : 'border border-white/10 bg-white/[0.04] text-white/60 hover:bg-white/10 hover:text-white'
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>
  )
}

/* ─── Main Page ───────────────────────────────────────────────────── */
export default function AttendeePaymentHistory() {
  const toast = useToast()
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [receiptPayment, setReceiptPayment] = useState(null)
  const [checkoutPayment, setCheckoutPayment] = useState(null)
  const [filter, setFilter] = useState('all')

  const fetchPayments = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.get('/payments/mine')
      setPayments(data.payments ?? data ?? [])
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to load payments'
      setError(msg)
      toast.error('Could not load your payments')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPayments()
  }, [fetchPayments])

  const filteredPayments = filter === 'all'
    ? payments
    : payments.filter((p) => p.status === filter)

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <PageHeader
          title="Payment History"
          subtitle="View your transactions, download receipts, and complete pending payments"
          breadcrumbs={[{ label: 'Payment History' }]}
          actions={(
            <Button variant="outline" size="sm" onClick={fetchPayments} disabled={loading}>
              <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          )}
        />
      </motion.div>

      {loading ? (
        <LoadingState label="Loading your payment history…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchPayments} />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payments yet"
          description="When you register for events or book seats, your payment history will appear here."
        />
      ) : (
        <>
          {/* stats */}
          <StatsBar payments={payments} />

          {/* filter + list */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold text-white">Transaction History</h2>
              <FilterBar activeFilter={filter} onFilter={setFilter} />
            </div>

            {filteredPayments.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] py-12 text-center">
                <p className="text-sm text-white/40">No {filter} payments found.</p>
              </div>
            ) : (
              <motion.div
                className="space-y-3"
                variants={containerVariants}
                initial="hidden"
                animate="show"
              >
                {filteredPayments.map((p) => (
                  <PaymentCard
                    key={p._id}
                    payment={p}
                    onViewReceipt={setReceiptPayment}
                    onPayNow={setCheckoutPayment}
                  />
                ))}
              </motion.div>
            )}
          </div>
        </>
      )}

      {/* Receipt Printer Modal */}
      <AnimatePresence>
        {receiptPayment && (
          <ReceiptModal
            payment={receiptPayment}
            onClose={() => setReceiptPayment(null)}
          />
        )}
      </AnimatePresence>

      {/* Checkout Modal */}
      <AnimatePresence>
        {checkoutPayment && (
          <CheckoutModal
            payment={checkoutPayment}
            onClose={() => setCheckoutPayment(null)}
            onSuccess={fetchPayments}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

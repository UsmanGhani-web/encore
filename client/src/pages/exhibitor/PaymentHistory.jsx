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
  Store,
} from 'lucide-react'
import Button from '@/components/common/Button'
import Badge from '@/components/common/Badge'
import PageHeader from '@/components/common/PageHeader'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'
import { useToast } from '@/components/common/Toaster'
import { api, ApiError } from '@/lib/api'
import { formatDate, formatDateTime } from '@/lib/format'
import ReceiptPrinter from '@/components/ReceiptPrinter'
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
  booth: 'Booth Fee',
  registration: 'Event Registration',
  seat: 'Seat Reservation',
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
        <motion.div
          className="absolute inset-0 bg-[#0A1117]/90 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />
        <motion.div
          className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#0E1A26] shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_40px_rgba(15,90,110,0.2)]"
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ type: 'spring', stiffness: 350, damping: 26 }}
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0F5A6E]/20">
                <Printer className="h-4 w-4 text-[#C88A48]" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#E5DAC8]/60">Booth Payment Receipt</p>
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

          <div className="p-4">
            <ReceiptPrinter
              orderId={payment.transactionId || payment._id}
              amount={formatCurrency(payment.amount, payment.currency)}
              eventName={payment.event?.title || 'Encore Event'}
              eventDate={payment.paidAt ? new Date(payment.paidAt).toLocaleString() : undefined}
              passType={typeLabels[payment.type] || 'Booth Fee'}
              paymentMethod={payment.method || 'mock'}
              autoStart={true}
            />
          </div>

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

/* ─── Stats Bar ───────────────────────────────────────────────────── */
function StatsBar({ payments }) {
  const totalPaid = payments.reduce((s, p) => s + (p.status === 'completed' ? (p.amount || 0) : 0), 0)
  const completed = payments.filter((p) => p.status === 'completed').length
  const pending = payments.filter((p) => p.status === 'pending').length
  const currency = payments.find((p) => p.currency)?.currency || 'USD'

  const stats = [
    { label: 'Total Paid', value: formatCurrency(totalPaid, currency), icon: Sparkles, color: 'text-[#C88A48]', bg: 'bg-[#C88A48]/10' },
    { label: 'Completed', value: completed, icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { label: 'Pending', value: pending, icon: Clock, color: 'text-amber-400', bg: 'bg-amber-400/10' },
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
function PaymentCard({ payment, onViewReceipt }) {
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
                  {payment.event?.title || 'Booth Payment'}
                </h3>
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${cfg.bg} ${cfg.color}`}>
                  {cfg.label}
                </span>
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/40">
                <span className="inline-flex items-center gap-1">
                  <Store className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {typeLabels[payment.type] || payment.type || 'Booth Fee'}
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

              {payment.refund && (
                <div className="mt-3 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3.5 py-3 text-xs text-white/50">
                  <p className="font-semibold text-white/70 mb-1">Refund Processed</p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <span>Refund amount</span><span className="text-right font-mono">{formatCurrency(payment.refund.amount, payment.currency)}</span>
                    <span>Deduction</span><span className="text-right font-mono">{formatCurrency(payment.refund.deduction, payment.currency)}</span>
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

            {(payment.status === 'completed' || payment.status === 'refunded') && (
              <div className="flex items-center gap-2">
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
              </div>
            )}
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
export default function ExhibitorPaymentHistory() {
  const toast = useToast()
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [receiptPayment, setReceiptPayment] = useState(null)
  const [filter, setFilter] = useState('all')

  const fetchPayments = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.get('/payments/mine')
      const all = data?.payments ?? data ?? []
      // Show booth-related payments for exhibitors
      setPayments(all.filter((p) => p.type === 'booth' || !p.type || all.length > 0))
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to load payment history'
      setError(msg)
      toast.error('Could not load payment history')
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
          subtitle="Your booth payment transactions and receipts"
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
          description="Once you pay for a booth assignment, your payment history will appear here."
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
    </div>
  )
}

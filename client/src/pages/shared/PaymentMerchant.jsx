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
} from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'

import Card, { CardHeader, CardFooter } from '@/components/common/Card'
import Button from '@/components/common/Button'
import Badge from '@/components/common/Badge'
import PageHeader from '@/components/common/PageHeader'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'
import { useToast } from '@/components/common/Toaster'
import { api, ApiError } from '@/lib/api'
import { formatDate, formatDateTime } from '@/lib/format'
import PaymentMethodSelector from '@/components/payment/PaymentMethodSelector'
import PaymentModal from '@/components/PaymentModal'
import { downloadPaymentReceipt } from '@/lib/paymentReceipt'

/* ─── helpers ─────────────────────────────────────────────────────── */
const statusConfig = {
  pending:   { tone: 'pending',  icon: Clock,        label: 'Pending' },
  completed: { tone: 'approved', icon: CheckCircle2, label: 'Completed' },
  failed:    { tone: 'rejected', icon: XCircle,      label: 'Failed' },
  refunded:  { tone: 'neutral',  icon: Receipt,      label: 'Refunded' },
  cancelled: { tone: 'neutral',  icon: XCircle,      label: 'Cancelled' },
}

const typeLabels = {
  seat: 'Seat Reservation',
  booth: 'Booth Booking',
  registration: 'Event Registration',
}

const methodLabels = {
  mock: 'Demo checkout',
  card: 'Card',
  upi: 'UPI',
  netbanking: 'Bank transfer',
  wallet: 'Wallet',
  easypaisa: 'Easypaisa',
  jazzcash: 'JazzCash',
}

function formatCurrency(amount, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

/* ─── stagger animation variants ─────────────────────────────────── */
const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
}

/* ─── payment card ────────────────────────────────────────────────── */
function PaymentCard({ payment, onPayNow }) {
  const cfg = statusConfig[payment.status] || statusConfig.pending
  const StatusIcon = cfg.icon

  return (
    <motion.div variants={itemVariants}>
      <Card variant="interactive" className="group">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          {/* Transaction details */}
          <div className="flex min-w-0 items-start gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                payment.status === 'completed'
                  ? 'bg-[var(--color-status-approved-bg)]'
                  : payment.status === 'failed'
                    ? 'bg-[var(--color-status-rejected-bg)]'
                    : payment.status === 'refunded' || payment.status === 'cancelled'
                      ? 'bg-[var(--color-surface-sunken)]'
                      : 'bg-[var(--color-status-pending-bg)]'
              }`}
            >
              <StatusIcon
                className={`h-5 w-5 ${
                  payment.status === 'completed'
                    ? 'text-[var(--color-status-approved)]'
                    : payment.status === 'failed'
                      ? 'text-[var(--color-status-rejected)]'
                      : payment.status === 'refunded' || payment.status === 'cancelled'
                        ? 'text-[var(--color-ink-taupe)]'
                        : 'text-[var(--color-status-pending)]'
                }`}
                strokeWidth={1.75}
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-sm font-semibold text-[var(--color-ink-charcoal)] sm:text-base">
                  {payment.event?.title || 'Event Payment'}
                </h3>
                <Badge tone={cfg.tone} size="sm">
                  {cfg.label}
                </Badge>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[var(--color-ink-taupe)]">
                <span className="inline-flex items-center gap-1">
                  <Receipt className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {typeLabels[payment.type] || payment.type}
                </span>
                <span>
                  {formatDateTime(payment.paidAt || payment.createdAt)}
                </span>
                <span>{methodLabels[payment.method] || 'Demo checkout'} (simulated)</span>
              </div>

              {payment.transactionId && (
                <p className="mt-1.5 font-mono text-xs text-[var(--color-ink-muted)]">
                  TXN: {payment.transactionId}
                </p>
              )}

              {payment.description && (
                <p className="mt-1 text-xs text-[var(--color-ink-taupe)] line-clamp-1">
                  {payment.description}
                </p>
              )}

              {payment.status === 'cancelled' && (
                <p className="mt-2 text-xs text-[var(--color-ink-taupe)]">
                  This pending payment was cancelled because the event was cancelled.
                </p>
              )}

              {payment.refund && (
                <div className="mt-3 rounded-xl border border-[var(--color-hairline)] bg-[var(--color-surface-sunken)] px-3.5 py-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--color-ink-charcoal)]">Simulated refund</span>
                    <Badge tone="neutral" size="sm">{payment.refund.status || 'completed'}</Badge>
                  </div>
                  <dl className="mt-2 grid grid-cols-1 gap-x-4 gap-y-1.5 text-[var(--color-ink-taupe)] sm:grid-cols-2">
                    <div className="flex justify-between gap-2"><dt>Refund amount</dt><dd className="font-semibold">{formatCurrency(payment.refund.amount, payment.currency)}</dd></div>
                    <div className="flex justify-between gap-2"><dt>30% deduction</dt><dd>{formatCurrency(payment.refund.deduction, payment.currency)}</dd></div>
                    <div className="flex justify-between gap-2"><dt>Refund date</dt><dd>{formatDateTime(payment.refund.processedAt)}</dd></div>
                    <div className="flex justify-between gap-2"><dt>Within 24 hours</dt><dd>{formatDateTime(payment.refund.dueBy)}</dd></div>
                  </dl>
                </div>
              )}
            </div>
          </div>

          {/* Total and available actions */}
          <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-2">
            <p className="font-display text-lg font-bold text-[var(--color-ink-charcoal)] sm:text-xl">
              {formatCurrency(payment.amount, payment.currency)}
            </p>
            {(payment.status === 'completed' || payment.status === 'refunded') && (
              <Button variant="outline" size="sm" onClick={() => downloadPaymentReceipt(payment)}>
                <Download className="mr-1.5 h-3.5 w-3.5" />
                Download receipt
              </Button>
            )}
            {payment.status === 'pending' && (
              <Button variant="brand" size="sm" onClick={() => onPayNow(payment)}>
                Pay Now
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  )
}

/* ─── stats cards ─────────────────────────────────────────────────── */
function StatsBar({ payments }) {
  const total = payments.reduce((s, p) => s + (p.status === 'completed' ? p.amount : 0), 0)
  const pending = payments.filter((p) => p.status === 'pending').length
  const completed = payments.filter((p) => p.status === 'completed').length

  const stats = [
    {
      label: 'Total Paid',
      value: formatCurrency(total),
      icon: Sparkles,
      accent: 'bg-[var(--color-teal-blue)]/10 text-[var(--color-teal-blue)]',
    },
    {
      label: 'Completed',
      value: completed,
      icon: CheckCircle2,
      accent: 'bg-[var(--color-status-approved-bg)] text-[var(--color-status-approved)]',
    },
    {
      label: 'Pending',
      value: pending,
      icon: Clock,
      accent: 'bg-[var(--color-status-pending-bg)] text-[var(--color-status-pending)]',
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
          <Card className="flex items-center gap-3.5">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${s.accent}`}
            >
              <s.icon className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-taupe)]">
                {s.label}
              </p>
              <p className="font-display text-lg font-bold text-[var(--color-ink-charcoal)]">
                {s.value}
              </p>
            </div>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  )
}

/* ─── main page ───────────────────────────────────────────────────── */
export default function PaymentMerchant() {
  const toast = useToast()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [checkoutPayment, setCheckoutPayment] = useState(null)

  const fetchPayments = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.get('/payments/mine')
      const list = data.payments ?? data ?? []
      setPayments(list)
      return list
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load payments')
      toast.error('Could not load your payments')
      return []
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPayments()
  }, [fetchPayments])

  // Deep-link: /payments?eventId=X — auto-open the pending booth payment modal.
  useEffect(() => {
    const eventId = searchParams.get('eventId')
    if (!eventId || loading) return
    const pending = payments.find(
      (p) => p.status === 'pending' && p.type === 'booth' && String(p.event?._id ?? p.event) === String(eventId),
    )
    if (pending) {
      setCheckoutPayment(pending)
      setSearchParams({}, { replace: true })
    }
  }, [payments, loading, searchParams, setSearchParams])

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <PageHeader
          title="Payments"
          subtitle="Manage your transactions and complete pending payments"
          breadcrumbs={[{ label: 'Payments' }]}
          actions={(
            <Button variant="outline" size="sm" onClick={fetchPayments} disabled={loading}>
              <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh history
            </Button>
          )}
        />
      </motion.div>

      {loading ? (
        <LoadingState label="Loading your payments…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchPayments} />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payments yet"
          description="When you register for events, book seats, or reserve booths, your payment history will appear here."
        />
      ) : (
        <>
          {/* stats overview */}
          <StatsBar payments={payments} />

          {/* payment list */}
          <div>
            <h2 className="mb-3 font-display text-base font-semibold text-[var(--color-ink-charcoal)]">Transaction History</h2>
            <motion.div
              className="space-y-3"
              variants={containerVariants}
              initial="hidden"
              animate="show"
            >
              {payments.map((p) => (
                <PaymentCard
                  key={p._id}
                  payment={p}
                  onPayNow={(payment) => {
                    // Booth payments always go through the public payment page
                    // so exhibitors get the full pass-style checkout experience.
                    if (payment.type === 'booth') {
                      const eventId = payment.event?._id ?? payment.event
                      if (eventId) {
                        navigate(`/booth-payment/${eventId}`)
                        return
                      }
                    }
                    setCheckoutPayment(payment)
                  }}
                />
              ))}
            </motion.div>
          </div>
        </>
      )}

      {/* checkout modal */}
      <AnimatePresence>
        {checkoutPayment && (
          <PaymentModal
            open={!!checkoutPayment}
            onClose={() => setCheckoutPayment(null)}
            event={checkoutPayment.event}
            tier={{ name: typeLabels[checkoutPayment.type] || checkoutPayment.type, price: formatCurrency(checkoutPayment.amount, checkoutPayment.currency) }}
            onCompletePayment={async (method) => {
              await api.post(`/payments/${checkoutPayment._id}/pay`, { method })
            }}
            onSuccess={() => {
              fetchPayments()
              setCheckoutPayment(null)
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}


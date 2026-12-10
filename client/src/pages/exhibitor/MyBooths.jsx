import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import {
  Store,
  CreditCard,
  XCircle,
  Clock,
  CheckCircle2,
  Ticket,
  Printer,
  QrCode,
  Download,
  AlertTriangle,
  X,
} from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/common/Toaster'
import Card from '@/components/common/Card'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'
import Button from '@/components/common/Button'
import { motion, AnimatePresence } from 'framer-motion'
import ReceiptPrinter from '@/components/ReceiptPrinter'
import { downloadPaymentReceipt } from '@/lib/paymentReceipt'
import QRCode from 'qrcode'

function HoldTimer({ holdUntil, assignedAt, onExpire }) {
  // Real server-side hold: prefer holdUntil; fall back to assignedAt + 10min for legacy booths.
  const holdDurationMs = 10 * 60 * 1000
  const base = holdUntil ? new Date(holdUntil).getTime() : (assignedAt ? new Date(assignedAt).getTime() + holdDurationMs : Date.now())
  const expiryTime = holdUntil ? base : base

  const [timeLeftMs, setTimeLeftMs] = useState(() => Math.max(0, expiryTime - Date.now()))

  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = Math.max(0, expiryTime - Date.now())
      setTimeLeftMs(remaining)
      if (remaining <= 0) {
        clearInterval(timer)
        onExpire?.()
      }
    }, 1000)
    return () => clearInterval(timer)
  }, [expiryTime, onExpire])

  const minutes = Math.floor(timeLeftMs / 60000)
  const seconds = Math.floor((timeLeftMs % 60000) / 1000)

  if (timeLeftMs <= 0) {
    return (
      <div className="flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-400">
        <AlertTriangle className="h-3.5 w-3.5" />
        Hold expired — please re-select or confirm with organizer
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-400">
      <Clock className="h-3.5 w-3.5 animate-spin" />
      <span>Hold expires in: {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</span>
    </div>
  )
}

/* ─── Receipt Modal for Confirmed Booth ─────────────────────────── */
function BoothReceiptModal({ booth, user, payment, onClose }) {
  const fee = payment?.amount ?? booth.price ?? booth.event?.boothPrice ?? 0
  const currency = payment?.currency || booth.event?.currency || 'USD'

  // Real payment record drives the receipt — never fabricated.
  const receiptPayment = payment
    ? {
        _id: payment._id,
        transactionId: payment.transactionId || `PAY-${String(payment._id).slice(-8).toUpperCase()}`,
        amount: payment.amount,
        currency: payment.currency || currency,
        paidAt: payment.paidAt || payment.createdAt || new Date().toISOString(),
        event: booth.event,
        type: 'booth',
        method: payment.method || 'card',
      }
    : null

  const mockPayment = receiptPayment

  return createPortal(
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[999] flex items-center justify-center p-4"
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
          className="relative z-10 flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0E1A26] shadow-2xl"
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
            <div className="flex items-center gap-2.5">
              <Printer className="h-4 w-4 text-[#C88A48]" />
              <h3 className="font-display text-sm font-bold text-white">Booth Allotment Receipt</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/50 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            {mockPayment ? (
            <ReceiptPrinter
              orderId={mockPayment.transactionId}
              amount={`$${Number(fee).toLocaleString()}`}
              eventName={booth.event?.title || 'Summit Exhibition'}
              eventDate={new Date().toLocaleDateString()}
              passType={`Booth ${booth.code} (${booth.size || 'Standard'})`}
              paymentMethod="card"
              autoStart={true}
            />
            ) : (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-center">
                <AlertTriangle className="mx-auto mb-2 h-6 w-6 text-amber-400" />
                <p className="text-sm font-semibold text-amber-300">No completed payment record found for this booth.</p>
                <p className="mt-1 text-xs text-white/50">Allotment receipts are only issued after a successful booth payment.</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-3.5">
            {mockPayment && (
              <button
                type="button"
                onClick={() => downloadPaymentReceipt(mockPayment)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C88A48] hover:underline"
              >
                <Download className="h-3.5 w-3.5" /> Download PDF
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-xs font-bold text-white hover:bg-white/10"
            >
              Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  )
}

/* ─── Booth Allotment Pass Modal ────────────────────────────────── */
function BoothPassModal({ booth, user, onClose }) {
  const [qr, setQr] = useState('')
  useEffect(() => {
    const eventId = booth.event?._id || booth.event
    const verifyUrl = `${window.location.origin}/booth-pass/${eventId}/${booth._id}`
    QRCode.toDataURL(verifyUrl, { width: 220, margin: 1 })
      .then(setQr)
      .catch(() => setQr(''))
  }, [booth, user])

  return createPortal(
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[999] flex items-center justify-center p-4"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      >
        <motion.div
          className="absolute inset-0 bg-[#0A1117]/90 backdrop-blur-md"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
        />
        <motion.div
          className="relative z-10 w-full max-w-sm overflow-hidden rounded-3xl border border-[#C88A48]/30 bg-gradient-to-br from-[#0E1A26] to-[#0A1117] shadow-2xl"
          initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, y: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="border-b border-[#C88A48]/20 bg-gradient-to-r from-[#C88A48]/15 to-transparent px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C88A48]">Encore · Booth Allotment Pass</p>
                <h3 className="font-display text-lg font-black text-white">Booth {booth.code}</h3>
              </div>
              <Ticket className="h-8 w-8 text-[#C88A48]" />
            </div>
          </div>
          <div className="space-y-4 px-6 py-5">
            <div className="flex items-center gap-4">
              <div className="rounded-2xl border border-white/10 bg-white p-2">
                {qr ? <img src={qr} alt="Booth QR" className="h-24 w-24" /> : <div className="h-24 w-24 animate-pulse bg-white/20" />}
              </div>
              <div className="space-y-1.5 text-sm">
                <p className="font-bold text-white">{booth.event?.title || 'Event'}</p>
                <p className="text-xs text-white/60">{user?.companyName || user?.name}</p>
                <p className="text-xs text-white/50">{booth.category || 'Standard'} · {booth.size || '3x3'}</p>
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-center">
              <p className="font-mono text-lg font-black tracking-widest text-[#E5DAC8]">{booth.code}</p>
              <p className="text-[10px] uppercase tracking-wider text-white/40">Present this pass at exhibitor check-in</p>
            </div>
          </div>
          <div className="border-t border-white/[0.08] px-6 py-3.5 text-center">
            <button type="button" onClick={onClose} className="rounded-full border border-white/15 bg-white/[0.04] px-5 py-1.5 text-xs font-bold text-white hover:bg-white/10">
              Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  )
}

export default function ExhibitorBooths() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [booths, setBooths] = useState(null)
  const [payments, setPayments] = useState([])
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(null)
  const [activeReceiptBooth, setActiveReceiptBooth] = useState(null)
  const [activePassBooth, setActivePassBooth] = useState(null)

  const load = useCallback(async () => {
    setError('')
    try {
      const userId = user?.id || user?._id
      const [{ booths: data }, { payments: pays = [] }] = await Promise.all([
        api.get(`/exhibitors/${userId}`),
        api.get('/payments/mine').catch(() => ({ payments: [] })),
      ])
      setBooths(data)
      setPayments(pays)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load your booths')
    }
  }, [user])

  useEffect(() => {
    if (user) load()
  }, [user, load])

  const paymentStatusOf = (b) => b.assignedApplication?.paymentStatus || 'unpaid'

  const handleCancel = async (b) => {
    const appId = b.assignedApplication?._id
    if (!appId || cancelling) return
    if (!window.confirm(`Are you sure you want to cancel your booking for Booth ${b.code}?`)) return
    setCancelling(b._id)
    try {
      const res = await api.post(`/applications/${appId}/cancel`)
      if (res?.refund?.amount > 0) {
        toast.success(
          res.refund.fullRefund
            ? `Booth cancelled — full refund of $${Number(res.refund.amount).toLocaleString()} approved`
            : `Booth cancelled — 70% refund of $${Number(res.refund.amount).toLocaleString()} processed (30% fee applied)`,
          { title: res.refund.fullRefund ? '100% Refund Approved' : 'Partial Refund Processed' },
        )
      } else {
        toast.success('Booth booking cancelled')
      }
      await load()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not cancel booth')
    } finally {
      setCancelling(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/[0.08] pb-5">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">My Booths & Floor Placements</h2>
          <p className="mt-1 text-sm text-white/60">
            Manage your exhibition spaces, hold reservations, payment confirmation, and allotment credentials.
          </p>
        </div>
      </div>

      {booths === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {booths && booths.length === 0 && (
        <EmptyState
          icon={Store}
          title="No booths assigned yet"
          description="Once an organizer approves your application and assigns a booth, it will show up here."
        />
      )}

      {booths && booths.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {booths.map((b) => {
            const payStatus = paymentStatusOf(b)
            const fee = b.price > 0 ? b.price : (b.event?.boothPrice || 0)
            // Free booths need no payment — treat as confirmed once assigned.
            const isPaid = payStatus === 'paid' || (fee <= 0 && b.status === 'assigned')
            const isReleased = b.status === 'available' && payStatus !== 'paid'

            return (
              <Card key={b._id} className="relative overflow-hidden flex flex-col justify-between p-5 sm:p-6 border-white/[0.08]">
                {/* Top Badge Strip */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-xl font-black text-[#E5DAC8]">
                      Booth {b.code}
                    </span>
                    {isPaid ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-0.5 text-xs font-bold text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {fee <= 0 ? 'FREE ALLOTMENT' : 'ALLOTMENT CONFIRMED'}
                      </span>
                    ) : isReleased ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 border border-rose-500/30 px-3 py-0.5 text-xs font-bold text-rose-400">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        HOLD RELEASED
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-xs font-bold text-amber-400">
                        PENDING PAYMENT
                      </span>
                    )}
                  </div>

                  {/* Event & Specs */}
                  <h3 className="font-display text-base font-bold text-white truncate">
                    {b.event?.title || 'Summit Event'}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/50">
                    <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5">
                      {b.category || 'Standard'}
                    </span>
                    <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5">
                      Size: {b.size || '3x3'}
                    </span>
                    <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-semibold text-white/80">
                      Fee: ${Number(fee).toLocaleString()}
                    </span>
                  </div>

                  {/* Unpaid Hold Timer — only when a fee is actually due */}
                  {!isPaid && !isReleased && fee > 0 && (
                    <div className="mt-4 pt-3 border-t border-white/[0.08]">
                      <HoldTimer holdUntil={b.holdUntil} assignedAt={b.assignedAt || b.updatedAt || b.createdAt} onExpire={load} />
                      <p className="mt-2 text-[11px] text-white/40 leading-relaxed">
                        Your booth is held exclusively for 10 minutes. Complete payment before the timer ends or the hold will be released automatically.
                      </p>
                    </div>
                  )}

                  {/* Released hold — guide back to booth selection */}
                  {isReleased && (
                    <div className="mt-4 pt-3 border-t border-white/[0.08]">
                      <p className="text-[11px] text-white/50 leading-relaxed">
                        Your payment hold expired and the booth was released back to the floor plan. Select a booth again to continue.
                      </p>
                    </div>
                  )}

                  {/* Paid Official Pass Summary */}
                  {isPaid && (
                    <div className="mt-4 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3 text-xs">
                      <div className="flex items-center justify-between text-white/70">
                        <span className="flex items-center gap-1.5 font-semibold text-[#DF9638]">
                          <Ticket className="h-3.5 w-3.5" /> Allotment Pass Active
                        </span>
                        <QrCode className="h-4 w-4 text-white/60" />
                      </div>
                      <p className="mt-1 text-[11px] text-white/40">
                        Verified credential issued to {user?.companyName || user?.name}.
                      </p>
                    </div>
                  )}
                </div>

                {/* Actions Bar */}
                <div className="mt-5 pt-4 border-t border-white/[0.08] space-y-2">
                  {isReleased ? (
                    <Button
                      variant="primary"
                      className="w-full justify-center shadow-lg font-bold"
                      onClick={() => navigate('/exhibitor/booth-selection')}
                    >
                      <Store className="h-4 w-4 mr-1.5" />
                      Select Booth Again
                    </Button>
                  ) : !isPaid ? (
                    <>
                      {fee > 0 ? (
                        <Button
                          variant="primary"
                          className="w-full justify-center shadow-lg font-bold"
                          onClick={() => navigate(`/booth-payment/${b.event?._id}?booth=${b._id}`)}
                        >
                          <CreditCard className="h-4 w-4 mr-1.5" />
                          Proceed to Payment — ${Number(fee).toLocaleString()}
                        </Button>
                      ) : (
                        <Button
                          variant="primary"
                          className="w-full justify-center shadow-lg font-bold"
                          onClick={() => navigate('/exhibitor/booth-selection')}
                        >
                          <Store className="h-4 w-4 mr-1.5" />
                          View Booth Details
                        </Button>
                      )}

                      {b.assignedApplication?._id && (
                        <button
                          type="button"
                          onClick={() => handleCancel(b)}
                          disabled={cancelling === b._id}
                          className="w-full py-2 rounded-xl border border-red-500/20 bg-red-500/5 px-3 text-xs font-semibold text-red-400 hover:bg-red-500/15 transition-colors"
                        >
                          <XCircle className="h-3.5 w-3.5 mr-1 inline" />
                          {cancelling === b._id ? 'Releasing hold…' : 'Release Booth Hold'}
                        </button>
                      )}
                    </>
                  ) : (
                    <div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          className="flex-1 justify-center gap-1.5 font-semibold"
                          onClick={() => setActiveReceiptBooth(b)}
                        >
                          <Printer className="h-3.5 w-3.5" /> Print Receipt
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 justify-center gap-1.5 text-xs"
                          onClick={() => setActivePassBooth(b)}
                        >
                          <Ticket className="h-3.5 w-3.5" /> View Pass
                        </Button>
                      </div>
                      {b.assignedApplication?._id && (
                        <button
                          type="button"
                          onClick={() => handleCancel(b)}
                          disabled={cancelling === b._id}
                          className="w-full mt-2 py-1.5 rounded-xl border border-red-500/20 bg-red-500/5 text-xs font-semibold text-red-400 hover:bg-red-500/15 transition-colors"
                        >
                          <XCircle className="h-3.5 w-3.5 mr-1 inline" />
                          {cancelling === b._id ? 'Cancelling allotment…' : 'Cancel Booth Allotment'}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Printable Receipt Modal */}
      {activeReceiptBooth && (
        <BoothReceiptModal
          booth={activeReceiptBooth}
          user={user}
          payment={payments.find(
            (p) =>
              p.type === 'booth' &&
              p.status === 'completed' &&
              String(p.event?._id || p.event) === String(activeReceiptBooth.event?._id || activeReceiptBooth.event),
          )}
          onClose={() => setActiveReceiptBooth(null)}
        />
      )}
      {activePassBooth && (
        <BoothPassModal booth={activePassBooth} user={user} onClose={() => setActivePassBooth(null)} />
      )}
    </div>
  )
}

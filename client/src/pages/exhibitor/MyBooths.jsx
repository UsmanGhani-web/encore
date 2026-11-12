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

function HoldTimer({ assignedAt, onExpire }) {
  // 10 minutes hold duration from assignment
  const holdDurationMs = 10 * 60 * 1000
  const assignTime = assignedAt ? new Date(assignedAt).getTime() : Date.now()
  const expiryTime = assignTime + holdDurationMs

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
function BoothReceiptModal({ booth, user, onClose }) {
  const fee = booth.price || booth.event?.boothPrice || 0
  const currency = booth.event?.currency || 'USD'

  const mockPayment = {
    _id: booth._id,
    transactionId: `TXN-BOOTH-${booth.code}-${booth._id.slice(-6).toUpperCase()}`,
    amount: fee,
    currency,
    paidAt: booth.updatedAt || new Date().toISOString(),
    event: booth.event,
    type: 'booth',
    method: 'card',
  }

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
          className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#0E1A26] shadow-2xl"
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

          <div className="p-4">
            <ReceiptPrinter
              orderId={mockPayment.transactionId}
              amount={`$${Number(fee).toLocaleString()}`}
              eventName={booth.event?.title || 'Summit Exhibition'}
              eventDate={new Date().toLocaleDateString()}
              passType={`Booth ${booth.code} (${booth.size || 'Standard'})`}
              paymentMethod="card"
              autoStart={true}
            />
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-3.5">
            <button
              type="button"
              onClick={() => downloadPaymentReceipt(mockPayment)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C88A48] hover:underline"
            >
              <Download className="h-3.5 w-3.5" /> Download PDF
            </button>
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

export default function ExhibitorBooths() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [booths, setBooths] = useState(null)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(null)
  const [activeReceiptBooth, setActiveReceiptBooth] = useState(null)

  const load = useCallback(async () => {
    setError('')
    try {
      const userId = user?.id || user?._id
      const { booths: data } = await api.get(`/exhibitors/${userId}`)
      setBooths(data)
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
      await api.post(`/applications/${appId}/cancel`)
      toast.success('Booth booking cancelled')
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
            const isPaid = payStatus === 'paid'
            const fee = b.price > 0 ? b.price : (b.event?.boothPrice || 0)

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
                        ALLOTMENT CONFIRMED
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

                  {/* Unpaid Hold Timer */}
                  {!isPaid && (
                    <div className="mt-4 pt-3 border-t border-white/[0.08]">
                      <HoldTimer assignedAt={b.updatedAt || b.createdAt} onExpire={load} />
                      <p className="mt-2 text-[11px] text-white/40 leading-relaxed">
                        Your booth is held exclusively. Please proceed to payment within 10 minutes to secure your allotment pass.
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
                  {!isPaid ? (
                    <>
                      <Button
                        variant="primary"
                        className="w-full justify-center shadow-lg font-bold"
                        onClick={() => navigate(`/booth-payment/${b.event?._id}?booth=${b._id}`)}
                      >
                        <CreditCard className="h-4 w-4 mr-1.5" />
                        Proceed to Payment — ${Number(fee).toLocaleString()}
                      </Button>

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
                        onClick={() => setActiveReceiptBooth(b)}
                      >
                        <Ticket className="h-3.5 w-3.5" /> View Pass
                      </Button>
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
          onClose={() => setActiveReceiptBooth(null)}
        />
      )}
    </div>
  )
}

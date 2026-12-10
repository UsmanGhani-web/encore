import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Ticket, Calendar, MapPin, QrCode, ArrowRight, Printer, XCircle, RotateCcw } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDateRange } from '@/lib/format'
import { useToast } from '@/components/common/Toaster'
import Card from '@/components/common/Card'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

export default function AttendeeRegistrations() {
  const toast = useToast()
  const [registrations, setRegistrations] = useState(null)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState(null)
  const [cancelModalOpen, setCancelModalOpen] = useState(false)
  const [selectedRegForCancel, setSelectedRegForCancel] = useState(null)

  async function load() {
    setError('')
    try {
      const { registrations: data } = await api.get('/registrations/mine')
      setRegistrations(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load your registrations')
    }
  }

  function openCancelModal(reg) {
    setSelectedRegForCancel(reg)
    setCancelModalOpen(true)
  }

  async function confirmCancelRegistration() {
    if (!selectedRegForCancel) return
    const reg = selectedRegForCancel
    setCancellingId(reg._id)
    try {
      const eventId = reg.event?._id || reg.event
      const res = await api.delete(`/events/${eventId}/register`)
      setCancelModalOpen(false)
      setSelectedRegForCancel(null)
      if (res.refund) {
        if (res.refund.fullRefund) {
          toast.success(
            `Ticket cancelled! Full refund of $${Number(res.refund.amount).toFixed(2)} approved (within 24h of purchase).`,
            { title: '100% Refund Approved' }
          )
        } else {
          toast.success(
            `Ticket cancelled. 70% refund of $${Number(res.refund.amount).toFixed(2)} processed (30% cancellation fee applied).`,
            { title: 'Partial Refund Processed' }
          )
        }
      } else {
        toast.success('Registration cancelled successfully.')
      }
      await load()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not cancel registration.')
    } finally {
      setCancellingId(null)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">My tickets & passes</h2>
          <p className="mt-1 text-sm text-white/50">Official admission badges and passes for your upcoming Encore events.</p>
        </div>
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
        >
          <span>Browse more events</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {registrations === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {registrations && registrations.length === 0 && (
        <EmptyState icon={Ticket} title="No registrations yet" description="Discover events to find your next one." />
      )}

      {registrations && registrations.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {registrations.map((r) => {
            const isConfirmed = r.status === 'registered'
            return (
              <div
                key={r._id}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0E1A26] p-5 shadow-xl transition-all hover:border-[#E5DAC8]/30 hover:bg-[#112232] sm:p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-md bg-[#DF9638]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#DF9638]">
                      {r.ticketTier ? `${r.ticketTier.toUpperCase()} PASS` : 'EVENT PASS'}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        isConfirmed
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-amber-500/15 text-amber-400'
                      }`}
                    >
                      {isConfirmed ? 'Active Pass' : 'Pending Payment'}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-bold text-white group-hover:text-[#E5DAC8] transition-colors">
                    {r.event?.title}
                  </h3>

                  <div className="mt-2 space-y-1">
                    <p className="flex items-center gap-1.5 text-xs text-white/60">
                      <Calendar className="h-3.5 w-3.5 text-[#E5DAC8]" />
                      <span>{formatDateRange(r.event?.startDate, r.event?.endDate)}</span>
                    </p>
                    {r.event?.venue && (
                      <p className="flex items-center gap-1.5 text-xs text-white/50">
                        <MapPin className="h-3.5 w-3.5 text-rose-400" />
                        <span className="truncate">{r.event.venue}</span>
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-white/[0.06] pt-3 text-[11px] text-white/40">
                    <span className="font-mono text-white/70">
                      ENC-{r._id.slice(-6).toUpperCase()}
                    </span>
                    <span>·</span>
                    <span>
                      {r.quantity || 1} {(r.quantity || 1) === 1 ? 'ticket' : 'tickets'}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 pt-2">
                  <Link
                    to={`/badge/${r._id}`}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#E5DAC8] py-2.5 text-xs font-bold text-[#070D14] shadow-md transition hover:bg-[#F2E8D8] active:scale-98"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    <span>View Badge & QR</span>
                  </Link>
                  <Link
                    to={`/badge/${r._id}`}
                    aria-label="Print Badge"
                    title="Print Admission Pass"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/10 hover:text-white"
                  >
                    <Printer className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openCancelModal(r)}
                    disabled={cancellingId === r._id}
                    title="Cancel Pass & Request Refund"
                    aria-label="Cancel Pass"
                    className="flex h-9 items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 text-[11px] font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-40 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    <span>Cancel Pass</span>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Confirmation & Refund Policy Modal */}
      {cancelModalOpen && selectedRegForCancel && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 pt-[12vh]">
          <div
            className="fixed inset-0 bg-[#0A1117]/80 backdrop-blur-sm"
            onClick={() => !cancellingId && setCancelModalOpen(false)}
          />
          <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#0E1A26] p-6 shadow-2xl">
            <div className="flex items-center gap-3 border-b border-white/[0.08] pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400">
                <RotateCcw className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-white">Cancel Ticket & Refund</h3>
                <p className="text-xs text-white/50">{selectedRegForCancel.event?.title}</p>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-white/70">
              <p>Are you sure you want to cancel your pass?</p>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 space-y-2">
                <p className="font-bold text-[#E5DAC8] uppercase tracking-wider text-[10px]">Refund Policy Breakdown:</p>
                <div className="flex items-start gap-2 text-[11px]">
                  <span className="text-emerald-400 font-bold">✓ Within 24h:</span>
                  <span>100% full refund returned to your original payment method within 24 hours.</span>
                </div>
                <div className="flex items-start gap-2 text-[11px]">
                  <span className="text-amber-400 font-bold">⚠️ After 24h:</span>
                  <span>70% refund returned (30% cancellation processing fee deducted).</span>
                </div>
              </div>
              <p className="text-[11px] text-white/40">
                A formal cancellation confirmation receipt and status update will be delivered to your registered email.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={Boolean(cancellingId)}
                onClick={() => setCancelModalOpen(false)}
                className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white/80 hover:bg-white/10 disabled:opacity-40"
              >
                Keep Pass
              </button>
              <button
                type="button"
                disabled={Boolean(cancellingId)}
                onClick={confirmCancelRegistration}
                className="flex items-center gap-2 rounded-full bg-rose-500 px-5 py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-rose-600 active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {cancellingId ? 'Processing Refund…' : 'Confirm Cancellation & Refund'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

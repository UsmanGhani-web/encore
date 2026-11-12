import { useCallback, useEffect, useState } from 'react'
import { Armchair, Store, Sparkles } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { formatDateRange } from '@/lib/format'
import Card from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import { useToast } from '@/components/common/Toaster'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'

const stateTone = { held: 'pending', confirmed: 'approved', released: 'neutral', expired: 'neutral', cancelled: 'rejected' }

function BookingRow({ booking }) {
  const isBooth = booking.resource === 'booth'
  const resource = isBooth ? booking.booth : booking.seat
  const Icon = isBooth ? Store : Armchair
  const label = isBooth ? 'Booth' : 'Seat'

  return (
    <div className="flex items-center justify-between gap-4 border-t border-hairline px-5 py-4 first:border-t-0">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-surface-sand)]">
          <Icon className="h-5 w-5 text-[var(--color-ink-taupe)]" strokeWidth={1.75} />
        </span>
        <div>
          <p className="text-sm font-semibold text-[var(--color-ink-charcoal)]">
            {label}{resource?.code ? ` · ${resource.code}` : ''}
          </p>
          <p className="text-xs text-[var(--color-ink-taupe)]">
            {booking.event?.title} — {formatDateRange(booking.event?.startDate, booking.event?.endDate)}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {booking.bothBooked && <Badge tone="info" icon={Sparkles}>Both booked</Badge>}
        <Badge tone={stateTone[booking.state] ?? 'neutral'}>{booking.state}</Badge>
      </div>
    </div>
  )
}

/**
 * MyBookings — the normal-user dashboard home.
 * Seat + booth bookings side by side; when the user holds a confirmed seat
 * AND a confirmed booth for the same event, rows carry a "Both booked" badge.
 */
export default function UserMyBookings() {
  const { toast } = useToast()
  const [bookings, setBookings] = useState(null)
  const [payments, setPayments] = useState(null)
  const [error, setError] = useState('')
  const [payingId, setPayingId] = useState(null)

  const load = useCallback(async () => {
    setError('')
    try {
      const [b, p] = await Promise.all([api.get('/bookings/mine'), api.get('/payments/mine')])
      setBookings(b.bookings)
      setPayments(p.payments)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load your bookings')
    }
  }, [])

  useEffect(() => { load() }, [load])

  async function payNow(payment) {
    setPayingId(payment._id)
    try {
      await api.post(`/payments/${payment._id}/pay`, {})
      toast('success', `Payment of ${payment.currency} ${payment.amount} completed`)
      load()
    } catch (err) {
      toast('error', err instanceof ApiError ? err.message : 'Payment failed')
    } finally {
      setPayingId(null)
    }
  }

  const pendingPayments = (payments ?? []).filter((p) => p.status === 'pending')
  const confirmed = (bookings ?? []).filter((b) => b.state === 'confirmed')
  const bothCount = new Set(confirmed.filter((b) => b.bothBooked).map((b) => String(b.event?._id))).size

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink-charcoal)]">My bookings</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Seats and booths you've booked — plus anything waiting on payment.</p>
      </div>

      {pendingPayments.length > 0 && (
        <Card>
          <h3 className="font-display text-base font-semibold text-[var(--color-ink-charcoal)]">Payment required</h3>
          <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">Complete these payments to confirm your bookings.</p>
          <div className="mt-4 space-y-3">
            {pendingPayments.map((p) => (
              <div key={p._id} className="flex items-center justify-between gap-4 rounded-xl border border-hairline bg-[var(--color-surface-sand)]/50 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-[var(--color-ink-charcoal)]">{p.description || `${p.type} payment`}</p>
                  <p className="text-xs text-[var(--color-ink-taupe)]">{p.event?.title}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-[var(--color-ink-charcoal)]">{p.currency} {p.amount}</span>
                  <Button size="sm" loading={payingId === p._id} onClick={() => payNow(p)}>Pay now</Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {bookings === null && !error && <LoadingState />}
      {error && <ErrorState message={error} onRetry={load} />}
      {bookings && bookings.length === 0 && (
        <EmptyState icon={Armchair} title="No bookings yet" description="Discover events to book your first seat or booth." />
      )}

      {bookings && bookings.length > 0 && (
        <Card padded={false}>
          <div className="border-b border-hairline bg-[var(--color-surface-sunken)]/60 px-5 py-3">
            <p className="text-xs font-semibold tracking-wide text-[var(--color-ink-taupe)] uppercase">
              All bookings · {confirmed.length} confirmed{bothCount > 0 ? ` · ${bothCount} event${bothCount > 1 ? 's' : ''} both booked` : ''}
            </p>
          </div>
          {bookings.map((b) => <BookingRow key={b._id} booking={b} />)}
        </Card>
      )}
    </div>
  )
}
import { useState, useEffect } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Store, CreditCard, AlertCircle, CheckCircle2 } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/common/Toaster'
import Card from '@/components/common/Card'
import { LoadingState, ErrorState, EmptyState } from '@/components/common/AsyncState'
import Button from '@/components/common/Button'
import PaymentModal from '@/components/PaymentModal'

export default function PublicBoothPayment() {
  const { eventId } = useParams()
  const [searchParams] = useSearchParams()
  const boothParam = searchParams.get('booth')
  const { user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [event, setEvent] = useState(null)
  const [application, setApplication] = useState(null)
  const [booth, setBooth] = useState(null)
  const [payment, setPayment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [checkoutPayment, setCheckoutPayment] = useState(null)

  useEffect(() => {
    if (!user || !eventId) return
    loadBoothInfo()
  }, [user, eventId])

  const loadBoothInfo = async () => {
    setLoading(true)
    setError('')
    try {
      // Load event with booth price
      const { event: evt } = await api.get(`/events/${eventId}`)
      setEvent(evt)

      // Load exhibitor's approved application for this event
      const { applications } = await api.get('/applications/mine')
      const approvedApp = applications.find((a) => String(a.event?._id) === String(eventId) && a.status === 'approved')
      setApplication(approvedApp)

      // Load pending booth payment if exists
      if (approvedApp) {
        const { payments } = await api.get('/payments/mine')
        const pendingPayment = payments.find(
          (p) => p.status === 'pending' && p.type === 'booth' && String(p.application) === String(approvedApp._id)
        )
        setPayment(pendingPayment)

        // Resolve the assigned booth — prefer the ?booth= param, then assignment/request match.
        const { booths } = await api.get(`/events/${eventId}/booths`).catch(() => ({ booths: [] }))
        const mine = (booths || []).find(
          (b) => (boothParam && String(b._id) === String(boothParam)) ||
            String(b.assignedApplication) === String(approvedApp._id) ||
            String(b._id) === String(approvedApp.requestedBooth?._id ?? approvedApp.requestedBooth)
        )
        setBooth(mine || null)
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load booth information')
    } finally {
      setLoading(false)
    }
  }

  const createPaymentIntent = async () => {
    if (!application || application.paymentStatus === 'paid') return
    try {
      const { payment: newPayment } = await api.post('/payments/intent', {
        targetType: 'application',
        targetId: application._id,
        method: 'card',
      })
      setPayment(newPayment)
      setCheckoutPayment(newPayment)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not create payment')
    }
  }

  if (loading) return <LoadingState />
  if (error) return <ErrorState message={error} onRetry={loadBoothInfo} />
  if (!event) return <EmptyState icon={Store} title="Event not found" description="The event you're looking for doesn't exist." />

  // Prefer the specific booth's organizer-set price; fall back to event default.
  const boothPrice = booth && Number(booth.price) > 0 ? Number(booth.price) : (event.boothPrice ?? 0)
  const isPaid = application?.paymentStatus === 'paid'
  const hasPendingPayment = payment?.status === 'pending'
  const holdExpired = booth?.holdUntil && new Date(booth.holdUntil) <= new Date()

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[var(--color-ink-charcoal)] sm:text-4xl">
          {event.title}
        </h1>
        <p className="mt-2 text-sm text-[var(--color-ink-taupe)]">Complete your booth payment to secure your exhibition space.</p>
      </div>

      {!application ? (
        <Card>
          <div className="flex items-start gap-4">
            <AlertCircle className="h-5 w-5 text-[var(--color-status-rejected)]" />
            <div>
              <h3 className="font-semibold text-[var(--color-ink-charcoal)]">No approved application</h3>
              <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">
                You don't have an approved exhibitor application for this event. Please apply first.
              </p>
              <Button className="mt-3" onClick={() => navigate(`/events/${eventId}`)}>
                View Event Details
              </Button>
            </div>
          </div>
        </Card>
      ) : isPaid ? (
        <Card>
          <div className="flex items-start gap-4">
            <CheckCircle2 className="h-5 w-5 text-[var(--color-status-approved)]" />
            <div>
              <h3 className="font-semibold text-[var(--color-ink-charcoal)]">Booth fee paid</h3>
              <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">
                Your booth fee has been paid. Your booth is confirmed.
              </p>
              <Button className="mt-3" variant="outline" onClick={() => navigate('/exhibitor/booths')}>
                View My Booths
              </Button>
            </div>
          </div>
        </Card>
      ) : boothPrice <= 0 ? (
        <Card>
          <div className="flex items-start gap-4">
            <CheckCircle2 className="h-5 w-5 text-[var(--color-status-approved)]" />
            <div>
              <h3 className="font-semibold text-[var(--color-ink-charcoal)]">No booth fee required</h3>
              <p className="mt-1 text-sm text-[var(--color-ink-taupe)]">
                This event has no booth fee. Your booth is confirmed without payment.
              </p>
              <Button className="mt-3" variant="outline" onClick={() => navigate('/exhibitor/booths')}>
                View My Booths
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <Card>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-semibold text-[var(--color-ink-charcoal)]">Booth Fee</h3>
                <p className="text-sm text-[var(--color-ink-taupe)]">Payment required to confirm your booth</p>
              </div>
              <div className="text-right">
                <p className="font-display text-2xl font-bold text-[#DF9638]">
                  ${Number(boothPrice).toLocaleString()}
                </p>
                <p className="text-xs text-[var(--color-ink-taupe)]">{event.currency || 'USD'}</p>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--color-hairline)] bg-[var(--color-surface-sunken)] p-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-[var(--color-ink-taupe)]">Event</span>
                  <p className="font-medium text-[var(--color-ink-charcoal)]">{event.title}</p>
                </div>
                <div>
                  <span className="text-[var(--color-ink-taupe)]">Company</span>
                  <p className="font-medium text-[var(--color-ink-charcoal)]">{application.companyName}</p>
                </div>
                <div>
                  <span className="text-[var(--color-ink-taupe)]">Application Status</span>
                  <p className="font-medium text-[var(--color-status-approved)]">Approved</p>
                </div>
                <div>
                  <span className="text-[var(--color-ink-taupe)]">Booth Code</span>
                  <p className="font-medium text-[var(--color-ink-charcoal)]">
                    {booth?.code || application.requestedBooth?.code || 'Assigned'}
                  </p>
                </div>
              </div>
            </div>

            {booth?.holdUntil && !isPaid && (
              <div className={`rounded-xl border p-3 text-sm ${holdExpired ? 'border-red-500/30 bg-red-500/10 text-red-300' : 'border-amber-500/30 bg-amber-500/10 text-amber-200'}`}>
                {holdExpired
                  ? 'Your 10-minute booth hold has expired. The booth was released — please select a booth again.'
                  : `Booth held exclusively — payment must be completed before ${new Date(booth.holdUntil).toLocaleTimeString()}.`}
              </div>
            )}

            {holdExpired ? (
              <Button className="w-full" onClick={() => navigate('/exhibitor/booths')}>
                Select Booth Again
              </Button>
            ) : hasPendingPayment ? (
              <Button className="w-full" onClick={() => setCheckoutPayment(payment)}>
                <CreditCard className="mr-2 h-4 w-4" />
                Complete Payment
              </Button>
            ) : (
              <Button className="w-full" onClick={createPaymentIntent}>
                <CreditCard className="mr-2 h-4 w-4" />
                Pay Now
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Payment Modal */}
      {checkoutPayment && (
        <PaymentModal
          open={!!checkoutPayment}
          onClose={() => setCheckoutPayment(null)}
          event={event}
          tier={{ name: 'Booth Fee', price: `$${Number(boothPrice).toLocaleString()}` }}
          onCompletePayment={async (method) => {
            await api.post(`/payments/${checkoutPayment._id}/pay`, { method })
          }}
          onSuccess={() => {
            loadBoothInfo()
            setCheckoutPayment(null)
            toast.success('Booth payment completed! Redirecting to My Booths...')
            setTimeout(() => navigate('/exhibitor/booths'), 1200)
          }}
        />
      )}
    </div>
  )
}

import Payment from '../models/Payment.js'
import EventRegistration from '../models/EventRegistration.js'

const REFUND_WINDOW_MS = 24 * 60 * 60 * 1000  // 24 hours
const LATE_CANCEL_DEDUCTION_RATE = 0.30  // 30% deduction after 24h

function getMinorUnitScale(currency) {
  try {
    const digits = new Intl.NumberFormat('en', {
      style: 'currency',
      currency: currency || 'USD',
    }).resolvedOptions().maximumFractionDigits
    return 10 ** digits
  } catch {
    return 100
  }
}

function calculateRefund(amount, currency, { fullRefund = false } = {}) {
  const scale = getMinorUnitScale(currency)
  const totalMinor = Math.round(Number(amount) * scale)
  if (fullRefund) {
    return { amount: amount, deduction: 0 }
  }
  const deductionMinor = Math.round(totalMinor * LATE_CANCEL_DEDUCTION_RATE)
  return {
    amount: (totalMinor - deductionMinor) / scale,
    deduction: deductionMinor / scale,
  }
}

/**
 * Process refunds when ORGANIZER cancels an event.
 * Always a FULL refund for all paid registrations.
 */
export async function processMockRefundsForEvent(eventId, cancelledAt = new Date()) {
  const processedAt = new Date(cancelledAt)
  const dueBy = new Date(processedAt.getTime() + REFUND_WINDOW_MS)
  const completedPayments = await Payment.find({
    event: eventId,
    status: 'completed',
    refund: { $exists: false },
  }).select('_id amount currency paidAt')

  let refundedCount = 0
  for (const payment of completedPayments) {
    // Organizer cancellation = always full refund
    const refund = calculateRefund(payment.amount, payment.currency, { fullRefund: true })
    const updated = await Payment.findOneAndUpdate(
      { _id: payment._id, status: 'completed', refund: { $exists: false } },
      {
        $set: {
          status: 'refunded',
          refund: {
            ...refund,
            status: 'completed',
            processedAt,
            dueBy,
            reason: 'event_cancelled_by_organizer',
          },
        },
      },
      { new: true },
    )
    if (updated) refundedCount += 1
  }

  const cancelledPayments = await Payment.updateMany(
    { event: eventId, status: 'pending' },
    { $set: { status: 'cancelled' } },
  )

  return { refundedCount, cancelledCount: cancelledPayments.modifiedCount }
}

/**
 * Process a USER-initiated ticket cancellation refund.
 * - Within 24h of payment: FULL refund
 * - After 24h: 70% refund (30% deduction)
 * Returns the updated payment or null if not eligible.
 */
export async function processUserCancellationRefund(paymentId, cancelledAt = new Date()) {
  const payment = await Payment.findById(paymentId).select('_id amount currency paidAt status refund')
  if (!payment || payment.status !== 'completed' || payment.refund) return null

  const paidAt = payment.paidAt ? new Date(payment.paidAt) : new Date(0)
  const hoursSincePaid = (cancelledAt - paidAt) / (1000 * 60 * 60)
  const isWithin24h = hoursSincePaid <= 24

  const processedAt = new Date(cancelledAt)
  const dueBy = new Date(processedAt.getTime() + REFUND_WINDOW_MS)
  const refund = calculateRefund(payment.amount, payment.currency, { fullRefund: isWithin24h })

  const updated = await Payment.findOneAndUpdate(
    { _id: payment._id, status: 'completed', refund: { $exists: false } },
    {
      $set: {
        status: 'refunded',
        refund: {
          ...refund,
          status: 'completed',
          processedAt,
          dueBy,
          reason: isWithin24h ? 'user_cancel_within_24h' : 'user_cancel_after_24h',
        },
      },
    },
    { new: true },
  )
  return updated ? { payment: updated, fullRefund: isWithin24h, hoursSincePaid } : null
}

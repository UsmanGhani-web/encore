import Event from '../models/Event.js'
import EventRegistration from '../models/EventRegistration.js'
import Payment from '../models/Payment.js'
import mongoose from 'mongoose'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'
import { notify } from '../services/notificationService.js'
import { bookingConfirmationEmail } from '../services/emailService.js'
import { env } from '../config/env.js'

// Public event URLs and saved carts may carry the readable slug while older
// clients send the Mongo id. Resolve both forms so registration never feeds a
// slug into findById (which raises a Mongoose CastError and a 500 response).
async function findEventByIdOrSlug(identifier) {
  if (mongoose.isValidObjectId(identifier)) {
    const event = await Event.findById(identifier)
    if (event) return event
  }
  return Event.findOne({ slug: identifier })
}

export const registerForEvent = asyncHandler(async (req, res) => {
  const event = await findEventByIdOrSlug(req.params.eventId)
  if (!event || event.status !== 'published') throw new HttpError(404, 'Event not found')

  // Disallow registering for past/concluded events
  const now = new Date()
  const eventEnd = event.endDate ? new Date(event.endDate) : (event.startDate ? new Date(event.startDate) : null)
  if (eventEnd && eventEnd.getTime() < now.getTime()) {
    throw new HttpError(400, 'This event has already concluded. Registrations for past events are closed.')
  }

  // Invite-only validation
  if (event.isInviteOnly) {
    const userEmail = (req.user.email || '').toLowerCase().trim()
    const isInvited = event.invitedEmails?.some((inv) => {
      const invEmail = (inv.email || '').toLowerCase().trim()
      return invEmail === userEmail && (inv.status === 'accepted' || inv.status === 'approved' || inv.status === 'pending' || !inv.status)
    })
    if (!isInvited) {
      throw new HttpError(403, 'This event is invite-only. You must be invited and approved to register.')
    }
  }

  // ── Role-based registration restrictions ──────────────────────────────
  // Only attendees can buy event tickets/passes; organizers, exhibitors, and admins manage/exhibit
  if (req.user.role !== 'attendee') {
    throw new HttpError(403, 'Event passes and ticket purchases are reserved for Attendee accounts only.')
  }
  const ticketTier = req.body?.ticketTier || (Number(event.ticketPrice) > 0 ? 'executive' : 'general')
  const quantity = Number(req.body?.quantity ?? 1)
  if (!['general', 'executive', 'vip'].includes(ticketTier)) throw new HttpError(400, 'Invalid ticket tier')
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) throw new HttpError(400, 'Ticket quantity must be between 1 and 20')

  const basePrice = Number(event.ticketPrice ?? 0)
  const passDesign = event.passDesign || {}
  // Use organizer-configured passDesign prices when available, fallback to calculated prices
  const unitPrice =
    ticketTier === 'general'
      ? basePrice
      : ticketTier === 'executive'
      ? (passDesign.delegatePrice > 0 ? Number(passDesign.delegatePrice) : (basePrice > 0 ? basePrice : 49))
      : ticketTier === 'vip'
      ? (passDesign.vipPrice > 0 ? Number(passDesign.vipPrice) : (basePrice > 0 ? basePrice * 2 + 100 : 99))
      : basePrice
  const totalPrice = unitPrice * quantity
  const needsPayment = totalPrice > 0
  let registration = await EventRegistration.findOne({ event: event._id, attendee: req.user._id })
  if (registration) {
    if (registration.status === 'registered') throw new HttpError(409, 'You are already registered for this event')
  }

  const capacityResult = await EventRegistration.aggregate([
    { $match: {
      event: event._id,
      attendee: { $ne: req.user._id },
      status: { $in: ['registered', 'pending_payment'] },
    } },
    { $group: { _id: null, total: { $sum: { $ifNull: ['$quantity', 1] } } } },
  ])
  const currentRegistrations = capacityResult[0]?.total ?? 0
  if (currentRegistrations + quantity > event.capacity) throw new HttpError(400, 'There are not enough passes remaining for this event')

  if (registration) {
    registration.ticketTier = ticketTier
    registration.quantity = quantity
    registration.unitPrice = unitPrice
    registration.totalPrice = totalPrice
    registration.status = needsPayment ? 'pending_payment' : 'registered'
    // Update badge info if provided
    if (req.body?.badgeInfo) {
      registration.badgeInfo = {
        fullName: req.body.badgeInfo.fullName || '',
        company: req.body.badgeInfo.company || '',
        jobTitle: req.body.badgeInfo.jobTitle || '',
        email: req.body.badgeInfo.email || '',
        phone: req.body.badgeInfo.phone || '',
      }
    }
    await registration.save()
  } else {
    registration = await EventRegistration.create({
      event: event._id,
      attendee: req.user._id,
      status: needsPayment ? 'pending_payment' : 'registered',
      ticketTier,
      quantity,
      unitPrice,
      totalPrice,
      badgeInfo: req.body?.badgeInfo || {},
    })
  }

  // For paid events, open a pending ticket payment the user must complete.
  let payment = null
  if (needsPayment) {
    const description = `${ticketTier[0].toUpperCase()}${ticketTier.slice(1)} pass for ${event.title} · ${quantity} ${quantity === 1 ? 'ticket' : 'tickets'}`
    payment = await Payment.findOne({ registration: registration._id, status: 'pending' })
    if (payment) {
      payment.amount = totalPrice
      payment.currency = event.currency ?? 'USD'
      payment.description = description
      await payment.save()
    } else {
      payment = await Payment.create({
        user: req.user._id,
        event: event._id,
        type: 'registration',
        registration: registration._id,
        amount: totalPrice,
        currency: event.currency ?? 'USD',
        description,
      })
    }
  } else {
    await Payment.updateMany(
      { registration: registration._id, status: 'pending' },
      { $set: { status: 'failed', description: 'Cancelled because the pass selection is now complimentary' } },
    )
  }

  await notify({
    recipient: event.organizer,
    type: 'event.registration',
    title: `New registration: ${event.title}`,
    message: `${req.user.name} registered for ${event.title}.`,
    relatedEntityType: 'Event',
    relatedEntityId: event._id,
  })

  // Send booking confirmation email (best-effort, never blocks registration).
  ;(async () => {
    try {
      const { bookingConfirmationEmail, sendEmail } = await import('../services/emailService.js')
      const mail = bookingConfirmationEmail({
        name: req.user.name,
        event,
        ticketType: `${ticketTier[0].toUpperCase()}${ticketTier.slice(1)} Pass × ${quantity}`,
        price: totalPrice,
        dateRange: `${event.startDate ? new Date(event.startDate).toLocaleDateString() : ''} – ${event.endDate ? new Date(event.endDate).toLocaleDateString() : ''}`,
        venue: event.venue,
        clientUrl: env.clientUrl,
        registrationId: registration._id,
      })
      await sendEmail({ to: req.user.email, subject: mail.subject, html: mail.html, text: mail.text })
    } catch (err) {
      console.error('[registration] booking confirmation email failed:', err.message)
    }
  })()

  res.status(201).json({ registration, payment })
})

export const cancelEventRegistration = asyncHandler(async (req, res) => {
  const event = await findEventByIdOrSlug(req.params.eventId)
  if (!event) throw new HttpError(404, 'Event not found')
  const registration = await EventRegistration.findOne({ event: event._id, attendee: req.user._id })
  if (!registration) throw new HttpError(404, 'Registration not found')
  if (registration.status === 'cancelled') throw new HttpError(409, 'Registration is already cancelled')

  const cancelledAt = new Date()
  registration.status = 'cancelled'
  await registration.save()

  // Find any completed payment for this registration to process refund
  const completedPayment = await Payment.findOne({
    registration: registration._id,
    status: 'completed',
    refund: { $exists: false },
  })

  let refundResult = null
  if (completedPayment) {
    const { processUserCancellationRefund } = await import('../services/mockRefundService.js')
    refundResult = await processUserCancellationRefund(completedPayment._id, cancelledAt)
  }

  // Void any outstanding pending ticket payments
  await Payment.updateMany(
    { registration: registration._id, status: 'pending' },
    { status: 'cancelled' },
  )

  // Send cancellation email (best-effort, non-blocking)
  ;(async () => {
    try {
      const { sendEmail, ticketCancellationEmail } = await import('../services/emailService.js')
      const mail = ticketCancellationEmail({
        name: req.user.name,
        event,
        refundAmount: refundResult?.payment?.refund?.amount,
        currency: completedPayment?.currency || 'USD',
        fullRefund: refundResult?.fullRefund,
        hoursSincePaid: refundResult?.hoursSincePaid,
        clientUrl: env.clientUrl,
      })
      await sendEmail({ to: req.user.email, subject: mail.subject, html: mail.html, text: mail.text })
    } catch (err) {
      console.error('[registration] cancellation email failed:', err.message)
    }
  })()

  res.json({
    registration,
    refund: refundResult ? {
      amount: refundResult.payment.refund.amount,
      deduction: refundResult.payment.refund.deduction,
      fullRefund: refundResult.fullRefund,
      currency: completedPayment?.currency || 'USD',
      reason: refundResult.payment.refund.reason,
    } : null,
  })
})

export const listEventRegistrations = asyncHandler(async (req, res) => {
  const event = await findEventByIdOrSlug(req.params.eventId)
  if (!event) throw new HttpError(404, 'Event not found')

  const isOwnerOrAdmin = req.user.role === 'admin' || String(event.organizer) === String(req.user._id)
  if (!isOwnerOrAdmin) throw new HttpError(403, 'You do not manage this event')

  const registrations = await EventRegistration.find({ event: event._id, status: 'registered' })
    .populate('attendee', 'name email')
    .sort({ createdAt: -1 })

  res.json({ registrations })
})

export const myRegistrations = asyncHandler(async (req, res) => {
  const registrations = await EventRegistration.find({
    attendee: req.user._id,
    status: { $in: ['registered', 'pending_payment'] },
  })
    .populate('event', 'title startDate endDate venue status coverImage ticketPrice')
    .sort({ createdAt: -1 })
  res.json({ registrations })
})

export const getRegistrationById = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(404, 'Registration pass not found')
  }
  const registration = await EventRegistration.findById(id)
    .populate('event')
    .populate('attendee', 'name email companyName avatar')

  if (!registration) {
    throw new HttpError(404, 'Registration pass not found')
  }

  res.json({ registration })
})

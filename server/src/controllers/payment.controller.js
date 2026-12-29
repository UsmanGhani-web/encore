import crypto from 'node:crypto'
import mongoose from 'mongoose'
import Payment from '../models/Payment.js'
import Event from '../models/Event.js'
import Booking from '../models/Booking.js'
import Seat from '../models/Seat.js'
import { removeSeatHoldLock } from '../services/venueHoldService.js'
import Booth from '../models/Booth.js'
import EventRegistration from '../models/EventRegistration.js'
import ExhibitorApplication from '../models/ExhibitorApplication.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'
import { recordAudit } from '../services/auditService.js'
import { notify } from '../services/notificationService.js'

const isOwner = (doc, user) => String(doc?.user ?? doc?.attendee ?? doc?.exhibitor) === String(user._id)

/**
 * Resolves the server-authoritative amount + links for a payment target.
 * The client only ever supplies the target — never the price.
 */
async function resolveTarget({ targetType, targetId, user }) {
  if (!mongoose.isValidObjectId(targetId)) throw new HttpError(400, 'Invalid target id')

  if (targetType === 'booking') {
    const booking = await Booking.findById(targetId).populate('event')
    if (!booking) throw new HttpError(404, 'Booking not found')
    if (String(booking.user) !== String(user._id)) throw new HttpError(403, 'Not your booking')
    if (booking.state !== 'held') throw new HttpError(409, `Booking is ${booking.state} — payment only applies to held bookings`)
    const event = booking.event
    const amount = booking.price > 0 ? booking.price : (event?.ticketPrice ?? 0)
    if (amount <= 0) throw new HttpError(400, 'This booking is free — no payment required')
    return {
      type: booking.resource === 'booth' ? 'booth' : 'seat',
      event: event?._id ?? event,
      booking: booking._id,
      amount,
      currency: event?.currency ?? 'USD',
      description: `Booking for ${event?.title ?? 'event'} — ${booking.resource}`,
    }
  }

  if (targetType === 'registration') {
    const registration = await EventRegistration.findById(targetId).populate('event')
    if (!registration) throw new HttpError(404, 'Registration not found')
    if (String(registration.attendee) !== String(user._id)) throw new HttpError(403, 'Not your registration')
    if (registration.status === 'registered') throw new HttpError(409, 'Registration already confirmed')
    if (registration.status === 'cancelled') throw new HttpError(409, 'Registration was cancelled')
    const event = registration.event
    const amount = registration.totalPrice != null ? registration.totalPrice : (event?.ticketPrice ?? 0)
    if (amount <= 0) throw new HttpError(400, 'This event is free — no payment required')
    return {
      type: 'registration',
      event: event._id,
      registration: registration._id,
      amount,
      currency: event?.currency ?? 'USD',
      description: `Ticket for ${event?.title ?? 'event'} · ${registration.ticketTier ?? 'pass'} × ${registration.quantity ?? 1}`,
    }
  }

  if (targetType === 'application') {
    const application = await ExhibitorApplication.findById(targetId).populate('event')
    if (!application) throw new HttpError(404, 'Application not found')
    if (String(application.exhibitor) !== String(user._id)) throw new HttpError(403, 'Not your application')
    if (application.status !== 'approved') throw new HttpError(409, 'Payment is only available for approved applications')
    if (application.paymentStatus === 'paid') throw new HttpError(409, 'Booth fee already paid')
    const event = application.event
    // Prefer the specific booth's organizer-set price; fall back to event.boothPrice.
    const booth = await Booth.findOne({
      event: event._id,
      $or: [
        { assignedApplication: application._id },
        { _id: application.requestedBooth },
      ],
    }).select('price holdUntil').lean()
    if (booth?.holdUntil && new Date(booth.holdUntil) <= new Date()) {
      throw new HttpError(409, 'Your booth hold has expired — please select the booth again')
    }
    const boothPrice = booth?.price > 0 ? booth.price : null
    const amount = boothPrice ?? event?.boothPrice ?? 0
    if (amount <= 0) throw new HttpError(400, 'This event has no booth fee — no payment required')
    return {
      type: 'booth',
      event: event._id,
      application: application._id,
      amount,
      currency: event?.currency ?? 'USD',
      description: `Booth fee for ${event?.title ?? 'event'}`,
    }
  }

  throw new HttpError(400, 'targetType must be booking, registration, or application')
}

const SUPPORTED_METHODS = ['mock', 'card', 'upi', 'netbanking', 'wallet', 'easypaisa', 'jazzcash']

function normalizePaymentMethod(raw) {
  if (raw == null || raw === '') return ''
  const key = String(raw).trim().toLowerCase().replace(/[\s-]+/g, '_')
  const aliases = {
    bank: 'netbanking',
    bank_transfer: 'netbanking',
    bank_wire: 'netbanking',
    wire: 'netbanking',
    raast: 'netbanking',
    easy_paisa: 'easypaisa',
    jazz_cash: 'jazzcash',
    credit_card: 'card',
    debit_card: 'card',
  }
  return aliases[key] || key
}

/**
 * POST /api/payments/intent
 * Body: { targetType, targetId }
 * Creates (or returns the existing) pending payment for the target.
 */
export const createPaymentIntent = asyncHandler(async (req, res) => {
  const { targetType, targetId, method: rawMethod } = req.body ?? {}
  const method = normalizePaymentMethod(rawMethod)
  if (method && !SUPPORTED_METHODS.includes(method)) throw new HttpError(400, 'Unsupported payment method')
  const resolved = await resolveTarget({ targetType, targetId, user: req.user })

  const linkField = targetType === 'booking' ? 'booking' : targetType
  const existing = await Payment.findOne({ [linkField]: resolved[linkField], status: 'pending' })
  if (existing) {
    // Refresh stale amounts (e.g. booth fee changed after the intent was created).
    if (existing.amount !== resolved.amount || existing.currency !== resolved.currency) {
      existing.amount = resolved.amount
      existing.currency = resolved.currency
      existing.description = resolved.description
      await existing.save()
    }
    return res.json({ payment: existing })
  }

  const payment = await Payment.create({
    user: req.user._id,
    ...resolved,
    method: method === 'mock' || !method ? 'mock' : method,
  })
  res.status(201).json({ payment })
})

/**
 * Marks a booking/registration/application as fulfilled after successful payment.
 * Shared between the pay endpoint and future gateway webhooks.
 */
async function fulfill(payment) {
  const booking = payment.booking ? await Booking.findById(payment.booking) : null
  if (payment.type === 'seat' || (payment.type === 'booth' && booking)) {
    if (!booking) throw new HttpError(404, 'Booking not found')
    if (booking.state === 'confirmed') {
      if (booking.user && booking.seat) {
        await removeSeatHoldLock(booking.event, `user:${booking.user}`, booking.seat)
      }
      return // idempotent
    }
    if (booking.state !== 'held') throw new HttpError(409, `Booking is ${booking.state} — cannot complete payment`)
    if (booking.holdUntil && booking.holdUntil <= new Date()) throw new HttpError(409, 'Seat hold expired')
    const now = new Date()
    if (booking.resource === 'seat') {
      const seatResult = await Seat.updateOne(
        {
          _id: booking.seat,
          event: booking.event,
          type: 'seat',
          status: 'pending',
          holdBy: booking.user,
          holdUntil: { $gt: now },
        },
        { $set: { status: 'sold', holdUntil: null, holdBy: null, holdTokenHash: null } },
      )
      if (seatResult.modifiedCount !== 1) throw new HttpError(409, 'Seat hold expired or is no longer available')
    } else if (booking.resource === 'booth') {
      await Booth.updateOne({ _id: booking.booth }, { status: 'sold' })
    }
    const bookingResult = await Booking.updateOne(
      { _id: booking._id, state: 'held' },
      { $set: { state: 'confirmed', lastConfirmedAt: now } },
    )
    if (bookingResult.modifiedCount !== 1) {
      const latest = await Booking.findById(booking._id)
      if (latest?.state !== 'confirmed') throw new HttpError(409, 'Booking changed while payment was processing')
    }
    await removeSeatHoldLock(booking.event, `user:${booking.user}`, booking.seat)
  } else if (payment.type === 'registration') {
    const result = await EventRegistration.updateOne(
      { _id: payment.registration, status: 'pending_payment' },
      { status: 'registered' },
    )
    if (result.modifiedCount !== 1) {
      const registration = await EventRegistration.findById(payment.registration)
      if (registration?.status !== 'registered') throw new HttpError(409, 'Registration is no longer awaiting payment')
    }
  } else if (payment.type === 'booth' && payment.application) {
    const application = await ExhibitorApplication.findById(payment.application)
    if (!application) throw new HttpError(404, 'Application not found')
    if (application.status === 'cancelled' || application.status === 'rejected') {
      throw new HttpError(409, `Application is ${application.status} — cannot complete payment`)
    }
    if (application.paymentStatus === 'paid') return // idempotent
  }
}

/**
 * POST /api/payments/:id/pay
 * Demo payment gateway — records the selected method and fulfills the target.
 * A live payment provider can replace the charge step without changing fulfillment.
 */
export const payPayment = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid payment id')
  const payment = await Payment.findById(req.params.id)
  if (!payment) throw new HttpError(404, 'Payment not found')
  if (String(payment.user) !== String(req.user._id)) throw new HttpError(403, 'Not your payment')
  if (payment.status === 'completed') return res.json({ payment, alreadyPaid: true })
  if (payment.status !== 'pending') throw new HttpError(409, `Payment is ${payment.status}`)

  const event = await Event.findById(payment.event).select('status')
  if (!event || event.status === 'cancelled') {
    await Payment.updateOne(
      { _id: payment._id, user: req.user._id, status: 'pending' },
      { $set: { status: 'cancelled' } },
    )
    throw new HttpError(409, 'Event is cancelled. This payment cannot be completed.')
  }

  const method = normalizePaymentMethod(req.body?.method) || payment.method || 'mock'
  if (!SUPPORTED_METHODS.includes(method)) throw new HttpError(400, 'Unsupported payment method')

  if (req.body?.simulate === 'fail') {
    const failedPayment = await Payment.findOneAndUpdate(
      { _id: payment._id, user: req.user._id, status: 'pending' },
      { $set: { status: 'failed', method } },
      { new: true },
    )
    return res.status(402).json({ error: { message: 'Payment failed (simulated). You can create a new payment attempt.' }, payment: failedPayment || payment })
  }

  await fulfill(payment)
  const paidAt = new Date()
  const transactionId = `TXN-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
  const completedPayment = await Payment.findOneAndUpdate(
    { _id: payment._id, user: req.user._id, status: 'pending' },
    { $set: { status: 'completed', paidAt, transactionId, method } },
    { new: true },
  )
  if (!completedPayment) {
    const latestPayment = await Payment.findById(payment._id)
    if (latestPayment?.status === 'completed') return res.json({ payment: latestPayment, alreadyPaid: true })
    throw new HttpError(409, `Payment is ${latestPayment?.status || 'unavailable'}`)
  }
  if (payment.booking) {
    const booking = await Booking.findById(payment.booking).select('event user seat')
    if (booking?.user && booking.seat) {
      await removeSeatHoldLock(booking.event, `user:${booking.user}`, booking.seat)
    }
  }
  // Side effects happen after the booking/payment state is persisted.
  if (payment.type === 'booth' && payment.application) {
    await ExhibitorApplication.updateOne({ _id: payment.application }, { paymentStatus: 'paid', status: 'approved' })
    const application = await ExhibitorApplication.findById(payment.application)
      .populate('event', 'title startDate endDate venue coverImage boothPrice currency organizer')
      .populate('requestedBooth', 'code')
    if (application?.requestedBooth) {
      const boothId = application.requestedBooth._id || application.requestedBooth
      await Booth.updateOne(
        { _id: boothId },
        {
          $set: {
            status: 'assigned',
            assignedExhibitor: application.exhibitor,
            assignedApplication: application._id,
            holdUntil: null,
          },
        },
      )
    }
    if (application?.event?.organizer) {
      await notify({
        recipient: application.event.organizer,
        type: 'payment.completed',
        title: 'Booth fee received',
        message: `Booth fee received from ${application.companyName} for ${application.event.title}.`,
        relatedEntityType: 'Payment',
        relatedEntityId: payment._id,
      }).catch(() => {})
    }
    // Booth booking confirmation email (best-effort)
    ;(async () => {
      try {
        const { boothBookingEmail, sendEmail } = await import('../services/emailService.js')
        const { env } = await import('../config/env.js')
        const User = (await import('../models/User.js')).default
        const organizer = await User.findById(application?.event?.organizer).select('name email').catch(() => null)
        const boothCode = application?.requestedBooth?.code || 'Assigned'
        const mail = boothBookingEmail({
          name: req.user.name,
          companyName: application?.companyName || req.user.companyName || req.user.name,
          boothCode,
          event: application?.event || {},
          boothPrice: completedPayment.amount,
          currency: completedPayment.currency,
          clientUrl: env.clientUrl,
        })
        await sendEmail({ to: req.user.email, subject: mail.subject, html: mail.html, text: mail.text })
        if (organizer?.email) {
          const orgMail = boothBookingEmail({
            name: organizer.name || 'Organizer',
            companyName: application?.companyName || 'An exhibitor',
            boothCode,
            event: application?.event || {},
            boothPrice: completedPayment.amount,
            currency: completedPayment.currency,
            clientUrl: env.clientUrl,
          })
          await sendEmail({ to: organizer.email, subject: `[Booth Paid] ${orgMail.subject}`, html: orgMail.html, text: orgMail.text })
        }
      } catch (err) {
        console.error('[payment] booth booking email failed:', err.message)
      }
    })()
  }
  await recordAudit({
    actor: req.user._id,
    action: 'PAYMENT_COMPLETED',
    entityType: 'Payment',
    entityId: payment._id,
    metadata: { type: payment.type, amount: payment.amount, currency: payment.currency, method },
  }).catch(() => {})

  // Send payment confirmation email (best-effort, never blocks payment)
  ;(async () => {
    try {
      const { paymentConfirmationEmail, sendEmail } = await import('../services/emailService.js')
      const { env } = await import('../config/env.js')
      const mail = paymentConfirmationEmail({
        name: req.user.name,
        event: payment.event,
        amount: completedPayment.amount,
        currency: completedPayment.currency,
        transactionId: completedPayment.transactionId,
        ticketType: payment.description || `${payment.type} payment`,
        clientUrl: env.clientUrl,
      })
      await sendEmail({ to: req.user.email, subject: mail.subject, html: mail.html, text: mail.text })
    } catch (err) {
      console.error('[payment] confirmation email failed:', err.message)
    }
  })()

  res.json({ payment: completedPayment })
})

/** GET /api/payments/mine */
export const myPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ user: req.user._id })
    .populate('event', 'title startDate coverImage')
    .populate({
      path: 'booking',
      select: 'resource seat booth',
      populate: [
        { path: 'seat', select: 'code' },
        { path: 'booth', select: 'code' },
      ],
    })
    .populate('application', 'companyName')
    .populate('registration', 'ticketTier quantity')
    .sort({ createdAt: -1 })
  res.json({ payments })
})

/** GET /api/payments/:id — owner or admin only */
export const getPayment = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid payment id')
  const payment = await Payment.findById(req.params.id).populate('event', 'title startDate')
  if (!payment) throw new HttpError(404, 'Payment not found')
  if (!isOwner(payment, req.user) && req.user.role !== 'admin') throw new HttpError(403, 'Not your payment')
  res.json({ payment })
})

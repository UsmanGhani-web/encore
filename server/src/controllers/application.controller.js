import mongoose from 'mongoose'
import Event from '../models/Event.js'
import Booth from '../models/Booth.js'
import ExhibitorApplication from '../models/ExhibitorApplication.js'
import Payment from '../models/Payment.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'
import { notify } from '../services/notificationService.js'
import { recordAudit } from '../services/auditService.js'
import { boothHoldUntil } from '../services/boothHoldService.js'

async function loadOwnedEvent(eventId, user) {
  const event = await Event.findById(eventId)
  if (!event) throw new HttpError(404, 'Event not found')
  const isOwner = String(event.organizer) === String(user._id)
  if (!isOwner && user.role !== 'admin') throw new HttpError(403, 'You do not manage this event')
  return event
}

export const listApplicationsForEvent = asyncHandler(async (req, res) => {
  await loadOwnedEvent(req.params.eventId, req.user)
  const applications = await ExhibitorApplication.find({ event: req.params.eventId })
    .populate('exhibitor', 'name email companyName')
    .populate('requestedBooth', 'code status price')
    .sort({ createdAt: -1 })
  res.json({ applications })
})

export const myApplications = asyncHandler(async (req, res) => {
  const applications = await ExhibitorApplication.find({ exhibitor: req.user._id })
    .populate({
      path: 'event',
      select: 'title startDate status slug boothPrice currency organizer',
      populate: { path: 'organizer', select: 'organizerStatus accountStatus' },
    })
    .populate('requestedBooth', 'code status price category size')
    .sort({ createdAt: -1 })

  // If the organizer of an event is suspended, hide from exhibitor's view
  const validApplications = applications.filter((app) => {
    const org = app.event?.organizer
    if (org && (org.organizerStatus === 'suspended' || org.accountStatus === 'suspended')) {
      return false
    }
    return true
  })

  res.json({ applications: validApplications })
})

export const createApplication = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.eventId)
  if (!event || event.status !== 'published') throw new HttpError(404, 'Event not found')
  const eventEnd = new Date(event.endDate || event.startDate)
  if (eventEnd.getTime() < Date.now()) throw new HttpError(400, 'This event has already ended — booth applications are closed')

  if (req.body.requestedBooth) {
    const booth = await Booth.findOne({ _id: req.body.requestedBooth, event: event._id })
    if (!booth) throw new HttpError(404, 'Requested booth not found')
    if (booth.status !== 'available') throw new HttpError(400, 'That booth is no longer available')
  }

  // Revive a previously cancelled/rejected application instead of blocking re-apply.
  const existing = await ExhibitorApplication.findOne({ event: event._id, exhibitor: req.user._id })
  if (existing && ['cancelled', 'rejected'].includes(existing.status)) {
    if (req.body.requestedBooth) {
      const booth = await Booth.findOne({ _id: req.body.requestedBooth, event: event._id })
      if (!booth) throw new HttpError(404, 'Requested booth not found')
      if (booth.status !== 'available' && String(booth.assignedExhibitor) !== String(req.user._id)) {
        throw new HttpError(400, 'That booth is no longer available')
      }
      existing.requestedBooth = booth._id
    }
    existing.status = 'pending'
    existing.paymentStatus = 'unpaid'
    existing.companyName = req.user.companyName ?? req.user.name
    if (req.body.message !== undefined) existing.message = req.body.message
    existing.reviewNotes = ''
    existing.reviewedBy = null
    existing.reviewedAt = null
    await existing.save()
    await notify({
      recipient: event.organizer,
      type: 'application.submitted',
      title: `New exhibitor application: ${existing.companyName}`,
      message: `${existing.companyName} applied to exhibit at ${event.title}.`,
      relatedEntityType: 'ExhibitorApplication',
      relatedEntityId: existing._id,
    })
    return res.status(201).json({ application: existing })
  }
  if (existing) throw new HttpError(409, 'You have already applied to this event')

  let application
  try {
    application = await ExhibitorApplication.create({
      event: event._id,
      exhibitor: req.user._id,
      companyName: req.user.companyName ?? req.user.name,
      message: req.body.message,
      requestedBooth: req.body.requestedBooth ?? null,
    })
  } catch (err) {
    if (err.code === 11000) throw new HttpError(409, 'You have already applied to this event')
    throw err
  }

  await notify({
    recipient: event.organizer,
    type: 'application.submitted',
    title: `New exhibitor application: ${application.companyName}`,
    message: `${application.companyName} applied to exhibit at ${event.title}.`,
    relatedEntityType: 'ExhibitorApplication',
    relatedEntityId: application._id,
  })

  res.status(201).json({ application })
})

export const cancelMyApplication = asyncHandler(async (req, res) => {
  const application = await ExhibitorApplication.findById(req.params.applicationId)
  if (!application) throw new HttpError(404, 'Application not found')
  if (String(application.exhibitor) !== String(req.user._id)) {
    throw new HttpError(403, 'Not your application')
  }
  if (!['approved', 'pending', 'cancelled'].includes(application.status)) {
    throw new HttpError(409, 'Only pending or approved applications can be cancelled')
  }
  if (application.status === 'cancelled') {
    throw new HttpError(409, 'This application is already cancelled')
  }
  // Paid booths CAN be cancelled — refund follows the attendee policy:
  // full refund within 24h of payment, 70% refund (30% fee) after.
  const completedPayment = await Payment.findOne({
    application: application._id,
    type: 'booth',
    status: 'completed',
    refund: { $exists: false },
  }).select('_id amount currency paidAt')

  const event = await Event.findById(application.event).populate('organizer', 'name email')

  // Process refund BEFORE releasing the booth (payment must exist to refund).
  let refundResult = null
  if (completedPayment) {
    const { processUserCancellationRefund } = await import('../services/mockRefundService.js')
    refundResult = await processUserCancellationRefund(completedPayment._id, new Date())
  }

  // Release the assigned booth back to the floor plan.
  const booth = await Booth.findOne({
    $or: [
      { assignedApplication: application._id },
      { _id: application.requestedBooth },
      { assignedExhibitor: req.user._id, event: application.event },
    ],
  })
  if (booth) {
    booth.status = 'available'
    booth.assignedExhibitor = null
    booth.assignedApplication = null
    booth.holdUntil = null
    booth.assignedAt = null
    await booth.save()
  }

  // Cancel any pending booth-fee payment.
  await Payment.updateMany(
    { application: application._id, status: 'pending' },
    { $set: { status: 'cancelled' } },
  )

  application.status = 'cancelled'
  application.reviewNotes = refundResult
    ? `Cancelled by exhibitor — ${refundResult.fullRefund ? 'full' : 'partial'} refund processed`
    : 'Cancelled by exhibitor'
  application.reviewedAt = new Date()
  await application.save()

  const { sendEmail, boothCancellationEmail } = await import('../services/emailService.js')
  const { env } = await import('../config/env.js')

  // Notify organizer + email both parties (best-effort).
  if (event?.organizer?._id) {
    await notify({
      recipient: event.organizer._id,
      type: 'application.cancelled',
      title: `Booth cancelled: ${application.companyName}`,
      message: `${application.companyName} cancelled their approved booth for ${event.title}.`,
      relatedEntityType: 'ExhibitorApplication',
      relatedEntityId: application._id,
    })
  }
  ;(async () => {
    try {
      const exhibitorUser = await (await import('../models/User.js')).default.findById(application.exhibitor).select('name email')
      const organizerEmail = event?.organizer?.email
      const organizerName = event?.organizer?.name || 'Event Organizer'
      const refundAmount = refundResult?.payment?.refund?.amount
      const refundCurrency = refundResult?.payment?.currency || event?.currency || 'USD'
      const mail = boothCancellationEmail({
        name: exhibitorUser?.name || application.companyName,
        attendeeEmail: exhibitorUser?.email,
        eventTitle: event?.title || 'the event',
        eventDate: event?.startDate ? new Date(event.startDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '',
        venue: event?.venue || '',
        organizerName,
        refundAmount,
        refundCurrency,
        fullRefund: refundResult?.fullRefund,
        clientUrl: env.clientUrl,
      })
      if (exhibitorUser?.email) await sendEmail({ to: exhibitorUser.email, subject: mail.subject, html: mail.html, text: mail.text })
      if (organizerEmail) await sendEmail({ to: organizerEmail, subject: `[Booth Cancelled] ${application.companyName} — ${event?.title || 'Event'}`, html: mail.html, text: mail.text })
    } catch (err) {
      console.error('[application] cancel emails failed:', err.message)
    }
  })()

  await recordAudit({
    actor: req.user._id,
    action: 'application.cancelled',
    entityType: 'ExhibitorApplication',
    entityId: application._id,
    metadata: { companyName: application.companyName, event: event?.title },
  })

  res.json({
    application,
    refund: refundResult
      ? {
          amount: refundResult.payment.refund.amount,
          deduction: refundResult.payment.refund.deduction,
          fullRefund: refundResult.fullRefund,
          hoursSincePaid: refundResult.hoursSincePaid,
        }
      : null,
  })
})

export const changeMyBooth = asyncHandler(async (req, res) => {
  const application = await ExhibitorApplication.findById(req.params.applicationId)
  if (!application) throw new HttpError(404, 'Application not found')
  if (String(application.exhibitor) !== String(req.user._id)) {
    throw new HttpError(403, 'Not your application')
  }
  if (application.paymentStatus === 'paid') {
    throw new HttpError(409, 'Booth is already paid — contact the organizer to change it')
  }

  const boothId = req.body.boothId
  if (!boothId || !mongoose.isValidObjectId(boothId)) throw new HttpError(400, 'boothId is required')

  const booth = await Booth.findById(boothId)
  if (!booth || String(booth.event) !== String(application.event)) {
    throw new HttpError(404, 'Booth not found for this event')
  }

  if (application.status !== 'approved') {
    throw new HttpError(409, 'Booth can only be changed after the application is approved')
  }
  const alreadyMine = String(booth.assignedApplication) === String(application._id)
  if (!alreadyMine && booth.status !== 'available') {
    throw new HttpError(409, 'That booth is no longer available')
  }

  // Release the previously assigned booth.
  const previous = await Booth.findOne({ assignedApplication: application._id, _id: { $ne: booth._id } })
  if (previous) {
    previous.status = 'available'
    previous.assignedExhibitor = null
    previous.assignedApplication = null
    await previous.save()
  }

  // Assign the new booth to this application.
  booth.status = 'assigned'
  booth.assignedExhibitor = application.exhibitor
  booth.assignedApplication = application._id
  const evt = await Event.findById(application.event).select('boothPrice').lean()
  const newFee = booth.price > 0 ? booth.price : (evt?.boothPrice ?? 0)
  booth.holdUntil = newFee > 0 ? boothHoldUntil() : null
  booth.assignedAt = new Date()
  await booth.save()

  application.requestedBooth = booth._id
  // Any pending payment was priced for the old booth — cancel it so a fresh
  // intent is created with the new booth's price.
  await Payment.updateMany(
    { application: application._id, status: 'pending' },
    { $set: { status: 'cancelled' } },
  )
  if (application.paymentStatus === 'pending') application.paymentStatus = 'unpaid'
  await application.save()

  await recordAudit({
    actor: req.user._id,
    action: 'application.booth_changed',
    entityType: 'ExhibitorApplication',
    entityId: application._id,
    metadata: { booth: booth.code },
  })

  res.json({ application, booth })
})

export const reviewApplication = asyncHandler(async (req, res) => {
  const application = await ExhibitorApplication.findById(req.params.applicationId)
  if (!application) throw new HttpError(404, 'Application not found')

  const event = await loadOwnedEvent(application.event, req.user)

  if (application.status !== 'pending') throw new HttpError(400, 'This application has already been reviewed')

  application.status = req.body.status
  application.reviewNotes = req.body.reviewNotes
  application.reviewedBy = req.user._id
  application.reviewedAt = new Date()
  await application.save()

  if (req.body.status === 'approved' && application.requestedBooth) {
    const booth = await Booth.findById(application.requestedBooth)
    if (booth && booth.status === 'available') {
      booth.status = 'assigned'
      booth.assignedExhibitor = application.exhibitor
      booth.assignedApplication = application._id
      await booth.save()
    }
  }

  // Booth fee: open a pending payment when a fee applies (booth price → event default).
  let boothPayment = null
  const feeBooth = application.requestedBooth
    ? await Booth.findById(application.requestedBooth).select('price').lean()
    : null
  const boothFee = feeBooth?.price > 0 ? feeBooth.price : (event.boothPrice ?? 0)

  // Start the 10-minute payment hold on the assigned booth (paid/free booths need none).
  if (req.body.status === 'approved' && application.requestedBooth) {
    await Booth.updateOne(
      { assignedApplication: application._id },
      { $set: { holdUntil: boothFee > 0 ? boothHoldUntil() : null, assignedAt: new Date() } },
    )
  }

  if (req.body.status === 'approved' && boothFee > 0) {
    application.paymentStatus = 'pending'
    await application.save()
    boothPayment = await Payment.create({
      user: application.exhibitor,
      event: event._id,
      type: 'booth',
      application: application._id,
      amount: boothFee,
      currency: event.currency ?? 'USD',
      description: `Booth fee for ${event.title}`,
    })
  }

  await notify({
    recipient: application.exhibitor,
    type: `application.${req.body.status}`,
    title:
      req.body.status === 'approved'
        ? `Application approved for ${event.title}`
        : `Application update for ${event.title}`,
    message:
      req.body.status === 'approved'
        ? boothPayment
          ? `Your application to exhibit at ${event.title} has been approved. Pay the booth fee (${event.currency ?? 'USD'} ${boothPayment.amount}) to confirm your booth.`
          : `Your application to exhibit at ${event.title} has been approved.`
        : `Your application to exhibit at ${event.title} was not approved.${req.body.reviewNotes ? ` Note: ${req.body.reviewNotes}` : ''}`,
    relatedEntityType: 'ExhibitorApplication',
    relatedEntityId: application._id,
  })

  await recordAudit({
    actor: req.user._id,
    action: `application.${req.body.status}`,
    entityType: 'ExhibitorApplication',
    entityId: application._id,
    metadata: { companyName: application.companyName, event: event.title },
  })

  res.json({ application, payment: boothPayment })
})

export const updateMyApplication = asyncHandler(async (req, res) => {
  const application = await ExhibitorApplication.findById(req.params.applicationId)
  if (!application) throw new HttpError(404, 'Application not found')
  if (String(application.exhibitor) !== String(req.user._id)) {
    throw new HttpError(403, 'Not your application')
  }
  if (application.paymentStatus === 'paid') {
    throw new HttpError(409, 'Cannot modify application after booth fee is paid')
  }

  const { message, companyName, requestedBooth } = req.body
  if (companyName) application.companyName = companyName
  if (message !== undefined) application.message = message

  if (requestedBooth && String(requestedBooth) !== String(application.requestedBooth)) {
    const booth = await Booth.findById(requestedBooth)
    if (!booth) throw new HttpError(404, 'Requested booth not found')
    if (booth.status !== 'available' && String(booth.assignedExhibitor) !== String(req.user._id)) {
      throw new HttpError(409, 'Requested booth is not available')
    }
    application.requestedBooth = booth._id
  }

  await application.save()
  res.json({ application })
})

export const resubmitMyApplication = asyncHandler(async (req, res) => {
  const application = await ExhibitorApplication.findById(req.params.applicationId)
  if (!application) throw new HttpError(404, 'Application not found')
  if (String(application.exhibitor) !== String(req.user._id)) {
    throw new HttpError(403, 'Not your application')
  }
  if (!['rejected', 'cancelled'].includes(application.status)) {
    throw new HttpError(400, 'Only rejected or cancelled applications can be resubmitted')
  }

  const { message, companyName, requestedBooth } = req.body
  if (companyName) application.companyName = companyName
  if (message !== undefined) application.message = message

  if (requestedBooth) {
    const booth = await Booth.findById(requestedBooth)
    if (booth && booth.status === 'available') {
      application.requestedBooth = booth._id
    }
  }

  application.status = 'pending'
  application.reviewNotes = null
  application.reviewedBy = null
  application.reviewedAt = null
  await application.save()

  const event = await Event.findById(application.event)
  if (event?.organizer) {
    await notify({
      recipient: event.organizer,
      type: 'application.submitted',
      title: `Resubmitted exhibitor application: ${application.companyName}`,
      message: `${application.companyName} resubmitted their application for ${event.title}.`,
      relatedEntityType: 'ExhibitorApplication',
      relatedEntityId: application._id,
    })
  }

  res.json({ application, message: 'Application resubmitted successfully' })
})

export const deleteMyApplication = asyncHandler(async (req, res) => {
  const application = await ExhibitorApplication.findById(req.params.applicationId)
  if (!application) throw new HttpError(404, 'Application not found')
  const isOwner = String(application.exhibitor) === String(req.user._id)
  const isAdmin = req.user.role === 'admin'
  if (!isOwner && !isAdmin) throw new HttpError(403, 'Not authorized to delete this application')

  // Paid booths can be deleted too — refund follows attendee policy
  // (full within 24h, 70% after). Find the completed booth payment first.
  const paidPayment = await Payment.findOne({
    application: application._id,
    type: 'booth',
    status: 'completed',
    refund: { $exists: false },
  }).select('_id')
  if (paidPayment && !isAdmin) {
    const { processUserCancellationRefund } = await import('../services/mockRefundService.js')
    await processUserCancellationRefund(paidPayment._id, new Date())
  }

  // Release booth if assigned
  const booth = await Booth.findOne({
    $or: [
      { assignedApplication: application._id },
      { _id: application.requestedBooth, assignedExhibitor: application.exhibitor },
    ],
  })
  if (booth) {
    booth.status = 'available'
    booth.assignedExhibitor = null
    booth.assignedApplication = null
    booth.holdUntil = null
    booth.assignedAt = null
    await booth.save()
  }

  await Payment.updateMany({ application: application._id, status: 'pending' }, { $set: { status: 'cancelled' } })
  await ExhibitorApplication.findByIdAndDelete(application._id)

  res.json({ ok: true, message: 'Application deleted successfully' })
})

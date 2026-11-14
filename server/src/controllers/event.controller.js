import slugify from 'slugify'
import User from '../models/User.js'
import Event from '../models/Event.js'
import EventRegistration from '../models/EventRegistration.js'
import ExhibitorApplication from '../models/ExhibitorApplication.js'
import Booth from '../models/Booth.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'
import { recordAudit } from '../services/auditService.js'
import { processMockRefundsForEvent } from '../services/mockRefundService.js'

async function uniqueSlug(title) {
  const base = slugify(title, { lower: true, strict: true })
  let slug = base
  let n = 1
  // eslint-disable-next-line no-await-in-loop
  while (await Event.exists({ slug })) {
    n += 1
    slug = `${base}-${n}`
  }
  return slug
}

export const listEvents = asyncHandler(async (req, res) => {
  const { mine, all } = req.query
  const filter = {}

  if (mine === 'true' && req.user) {
    filter.organizer = req.user._id
  } else if (all === 'true' && req.user && ['admin'].includes(req.user.role)) {
    // no status filter — admin oversight sees everything
  } else {
    filter.status = 'published'
    // Exclude events where organizer account or status is suspended
    const suspendedOrganizers = await User.find({
      $or: [{ organizerStatus: 'suspended' }, { accountStatus: 'suspended' }],
    }).select('_id')
    if (suspendedOrganizers.length > 0) {
      filter.organizer = { $nin: suspendedOrganizers.map((u) => u._id) }
    }
  }

  const events = await Event.find(filter).sort({ startDate: 1 }).populate('organizer', 'name companyName organizerStatus accountStatus')
  res.json({ events })
})

export const getEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id).populate('organizer', 'name companyName organizerStatus accountStatus')
  if (!event) throw new HttpError(404, 'Event not found')

  const isOwnerOrAdmin = req.user && (req.user.role === 'admin' || String(event.organizer?._id || event.organizer) === String(req.user._id))
  if (event.status !== 'published' && !isOwnerOrAdmin) {
    throw new HttpError(404, 'Event not found')
  }

  // If organizer is suspended, hide event from public user site
  if (!isOwnerOrAdmin && event.organizer && (event.organizer.organizerStatus === 'suspended' || event.organizer.accountStatus === 'suspended')) {
    throw new HttpError(404, 'Event unavailable')
  }

  res.json({ event })
})

export const createEvent = asyncHandler(async (req, res) => {
  if (req.user.organizerStatus !== 'approved') {
    throw new HttpError(403, 'Your organizer account must be approved by an admin before you can create events')
  }

  const slug = await uniqueSlug(req.body.title)
  const event = await Event.create({ ...req.body, slug, organizer: req.user._id })

  await recordAudit({
    actor: req.user._id,
    action: 'event.created',
    entityType: 'Event',
    entityId: event._id,
    metadata: { title: event.title },
  })

  res.status(201).json({ event })
})

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id)
  if (!event) throw new HttpError(404, 'Event not found')

  const isOwner = String(event.organizer) === String(req.user._id)
  if (!isOwner && req.user.role !== 'admin') throw new HttpError(403, 'You cannot modify this event')

  const wasPublished = event.status === 'published'
  const oldStartDate = event.startDate ? new Date(event.startDate) : null
  const oldStatus = event.status

  Object.assign(event, req.body)
  if (req.body.passDesign) {
    event.markModified('passDesign')
  }
  await event.save()

  const newStartDate = event.startDate ? new Date(event.startDate) : null

  // If event status transitioned to cancelled, process refunds & email all registrants
  if (oldStatus !== 'cancelled' && event.status === 'cancelled') {
    await processMockRefundsForEvent(event._id, event.updatedAt ?? new Date())

      ; (async () => {
        try {
          const registrations = await EventRegistration.find({
            event: event._id,
            status: { $in: ['registered', 'pending_payment'] },
          }).populate('attendee', 'name email')

          const { sendEmail, eventCancellationEmail } = await import('../services/emailService.js')
          const { env } = await import('../config/env.js')
          const Payment = (await import('../models/Payment.js')).default

          for (const reg of registrations) {
            if (!reg.attendee?.email) continue
            const paid = await Payment.findOne({ registration: reg._id, status: 'refunded' })
            const mail = eventCancellationEmail({
              name: reg.attendee.name,
              event,
              refundAmount: paid?.refund?.amount,
              currency: paid?.currency || 'USD',
              clientUrl: env.clientUrl,
            })
            await sendEmail({ to: reg.attendee.email, subject: mail.subject, html: mail.html, text: mail.text })
          }
        } catch (err) {
          console.error('[event.cancel] cancellation email batch failed:', err.message)
        }
      })()
  }

  // If event date changed (delayed or earlier), notify all registered attendees
  if (
    wasPublished &&
    event.status === 'published' &&
    oldStartDate &&
    newStartDate &&
    oldStartDate.getTime() !== newStartDate.getTime()
  ) {
    ; (async () => {
      try {
        const registrations = await EventRegistration.find({
          event: event._id,
          status: 'registered',
        }).populate('attendee', 'name email')

        const { sendEmail, eventDateChangedEmail } = await import('../services/emailService.js')
        const { env } = await import('../config/env.js')
        const isDelay = newStartDate > oldStartDate

        for (const reg of registrations) {
          if (!reg.attendee?.email) continue
          const mail = eventDateChangedEmail({
            name: reg.attendee.name,
            event,
            oldDate: oldStartDate,
            newDate: newStartDate,
            changeType: isDelay ? 'delayed' : 'earlier',
            reason: req.body?.dateChangeReason || null,
            clientUrl: env.clientUrl,
          })
          await sendEmail({ to: reg.attendee.email, subject: mail.subject, html: mail.html, text: mail.text })
        }
      } catch (err) {
        console.error('[event.update] date change email batch failed:', err.message)
      }
    })()
  }

  if (!wasPublished && event.status === 'published') {
    await recordAudit({
      actor: req.user._id,
      action: 'event.published',
      entityType: 'Event',
      entityId: event._id,
      metadata: { title: event.title },
    })
  }

  res.json({ event })
})

export const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id)
  if (!event) throw new HttpError(404, 'Event not found')

  const isOwner = String(event.organizer) === String(req.user._id)
  if (!isOwner && req.user.role !== 'admin') throw new HttpError(403, 'You cannot modify this event')

  event.status = 'cancelled'
  await event.save()
  await processMockRefundsForEvent(event._id, event.updatedAt ?? new Date())

    // Send cancellation emails to all registered attendees
    ; (async () => {
      try {
        const registrations = await EventRegistration.find({
          event: event._id,
          status: { $in: ['registered', 'pending_payment'] },
        }).populate('attendee', 'name email')

        const { sendEmail, eventCancellationEmail } = await import('../services/emailService.js')
        const { env } = await import('../config/env.js')
        const Payment = (await import('../models/Payment.js')).default

        for (const reg of registrations) {
          if (!reg.attendee?.email) continue
          const paid = await Payment.findOne({ registration: reg._id, status: 'refunded' })
          const mail = eventCancellationEmail({
            name: reg.attendee.name,
            event,
            refundAmount: paid?.refund?.amount,
            currency: paid?.currency || 'USD',
            clientUrl: env.clientUrl,
          })
          await sendEmail({ to: reg.attendee.email, subject: mail.subject, html: mail.html, text: mail.text })
        }
      } catch (err) {
        console.error('[event.delete] cancellation email batch failed:', err.message)
      }
    })()

  await recordAudit({
    actor: req.user._id,
    action: 'event.cancelled',
    entityType: 'Event',
    entityId: event._id,
    metadata: { title: event.title },
  })

  res.json({ event })
})

export const eventStats = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id)
  if (!event) throw new HttpError(404, 'Event not found')

  const isOwnerOrAdmin = req.user && (req.user.role === 'admin' || String(event.organizer) === String(req.user._id))
  if (!isOwnerOrAdmin) throw new HttpError(403, 'You cannot view these analytics')

  const [registrations, applications, booths] = await Promise.all([
    EventRegistration.countDocuments({ event: event._id, status: 'registered' }),
    ExhibitorApplication.find({ event: event._id }),
    Booth.find({ event: event._id }),
  ])

  const applicationsByStatus = { pending: 0, approved: 0, rejected: 0 }
  applications.forEach((a) => {
    applicationsByStatus[a.status] += 1
  })

  const boothsByStatus = { available: 0, pending: 0, assigned: 0 }
  booths.forEach((b) => {
    boothsByStatus[b.status] += 1
  })

  res.json({
    registrations,
    applications: { total: applications.length, byStatus: applicationsByStatus },
    booths: { total: booths.length, byStatus: boothsByStatus },
  })
})

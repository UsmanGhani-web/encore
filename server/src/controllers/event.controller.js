import mongoose from 'mongoose'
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
import { sendEmail } from '../services/emailService.js'
import { isValidEmail, sanitizeEmail, sanitizeString, isValidObjectId } from '../utils/validators.js'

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

let approvedOrganizersCache = null
let approvedOrganizersCacheTime = 0
const ORGANIZER_CACHE_TTL_MS = 60000

let publicEventsCache = null
let publicEventsCacheTime = 0
const PUBLIC_EVENTS_CACHE_TTL_MS = 30000 // 30 seconds cache

export function invalidateApprovedOrganizersCache() {
  approvedOrganizersCache = null
  approvedOrganizersCacheTime = 0
  publicEventsCache = null
  publicEventsCacheTime = 0
}

async function refreshPublicEvents() {
  const now = Date.now()
  if (!approvedOrganizersCache || now - approvedOrganizersCacheTime >= ORGANIZER_CACHE_TTL_MS) {
    const approvedOrganizers = await User.find({
      accountStatus: 'active',
      $or: [{ role: 'admin' }, { organizerStatus: 'approved' }],
    }).select('_id').lean()
    approvedOrganizersCache = approvedOrganizers.map((u) => u._id)
    approvedOrganizersCacheTime = now
  }
  const events = await Event.find({ status: 'published', organizer: { $in: approvedOrganizersCache } })
    .sort({ startDate: 1 })
    .populate('organizer', 'name companyName organizerStatus accountStatus')
    .lean()

  try {
    const EventRegistration = (await import('../models/EventRegistration.js')).default
    const regCounts = await EventRegistration.aggregate([
      { $match: { status: { $in: ['registered', 'confirmed'] } } },
      { $group: { _id: '$event', count: { $sum: 1 } } },
    ])
    const countMap = Object.fromEntries(regCounts.map((r) => [String(r._id), r.count]))
    for (const e of events) {
      e.attendeesCount = countMap[String(e._id)] || 0
    }
  } catch {
    // fallback gracefully
  }

  // Add approved invite count for invite-only events
  for (const event of events) {
    if (!event.isInviteOnly) continue

    const approvedEmails = (event.invitedEmails || [])
      .filter(inv => (typeof inv === 'string' ? inv : inv?.email) && (typeof inv === 'string' ? 'accepted' : inv?.status) === 'accepted')
      .map(inv => typeof inv === 'string' ? inv : inv.email)

    if (approvedEmails.length === 0) {
      event.approvedInviteCount = 0
      continue
    }

    const users = await User.find({ email: { $in: approvedEmails } }).select('_id').lean()
    const userIds = users.map(u => u._id)

    const EventRegistration = (await import('../models/EventRegistration.js')).default
    const registeredCount = await EventRegistration.countDocuments({
      event: event._id,
      attendee: { $in: userIds },
      status: { $ne: 'cancelled' }
    })

    event.approvedInviteCount = registeredCount
  }

  publicEventsCache = events
  publicEventsCacheTime = Date.now()
  return events
}

export const listEvents = asyncHandler(async (req, res) => {
  const { mine, all } = req.query
  const filter = {}

  if (mine === 'true' && req.user) {
    filter.organizer = req.user._id
  } else if (all === 'true' && req.user && ['admin'].includes(req.user.role)) {
    // no status filter — admin oversight sees everything
  } else {
    // Stale-while-revalidate for public events: response in <2ms
    const now = Date.now()
    if (publicEventsCache) {
      res.json({ events: publicEventsCache })
      if (now - publicEventsCacheTime >= PUBLIC_EVENTS_CACHE_TTL_MS) {
        refreshPublicEvents().catch(() => {})
      }
      return
    }

    const events = await refreshPublicEvents()
    return res.json({ events })
  }

  const events = await Event.find(filter)
    .sort({ startDate: 1 })
    .populate('organizer', 'name companyName organizerStatus accountStatus')
    .lean()

  res.json({ events })
})

export const getEvent = asyncHandler(async (req, res) => {
  const { id } = req.params
  let event = null
  if (mongoose.isValidObjectId(id)) {
    event = await Event.findById(id).populate('organizer', 'name companyName organizerStatus accountStatus')
  } else {
    event = await Event.findOne({ slug: id }).populate('organizer', 'name companyName organizerStatus accountStatus')
  }
  if (!event) throw new HttpError(404, 'Event not found')

  const isOwnerOrAdmin = req.user && (req.user.role === 'admin' || String(event.organizer?._id || event.organizer) === String(req.user._id))
  if (event.status !== 'published' && !isOwnerOrAdmin) {
    throw new HttpError(404, 'Event not found')
  }

  // If organizer is not strictly active and approved (or admin), hide event from public user site
  if (!isOwnerOrAdmin) {
    const org = event.organizer
    const isApprovedOrg = org && org.accountStatus === 'active' && (org.role === 'admin' || org.organizerStatus === 'approved')
    if (!isApprovedOrg) {
      throw new HttpError(404, 'Event unavailable')
    }
  }

  // Calculate registration count for real attendee display
  const registrationCount = await EventRegistration.countDocuments({ event: event._id, status: { $ne: 'cancelled' } })

  res.json({ event: { ...event.toObject(), registrationCount } })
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

  invalidateApprovedOrganizersCache()

  res.status(201).json({ event })
})

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id)
  if (!event) throw new HttpError(404, 'Event not found')

  const isOwner = String(event.organizer) === String(req.user._id)
  if (!isOwner && req.user.role !== 'admin') throw new HttpError(403, 'You cannot modify this event')

  const wasPublished = event.status === 'published'
  const oldStartDate = event.startDate ? new Date(event.startDate) : null
  const oldVenue = event.venue || ''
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

  // Venue/date changes → notify booth exhibitors (approved/pending applications)
  const venueChanged = String(oldVenue) !== String(event.venue || '')
  const dateChanged = oldStartDate && newStartDate && oldStartDate.getTime() !== newStartDate.getTime()
  if (wasPublished && event.status === 'published' && (venueChanged || dateChanged)) {
    ; (async () => {
      try {
        const ExhibitorApplication = (await import('../models/ExhibitorApplication.js')).default
        const User = (await import('../models/User.js')).default
        const Booth = (await import('../models/Booth.js')).default
        const { sendEmail } = await import('../services/emailService.js')
        const { env } = await import('../config/env.js')
        const apps = await ExhibitorApplication.find({
          event: event._id,
          status: { $in: ['approved', 'pending'] },
        }).select('exhibitor companyName requestedBooth').lean()
        const boothDocs = await Booth.find({ _id: { $in: apps.map((a) => a.requestedBooth).filter(Boolean) } }).select('code').lean()
        const boothCode = (id) => boothDocs.find((b) => String(b._id) === String(id))?.code
        for (const app of apps) {
          const exhibitor = await User.findById(app.exhibitor).select('name email').lean()
          if (!exhibitor?.email) continue
          const changes = []
          if (dateChanged) changes.push(`Date: ${oldStartDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} → ${newStartDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`)
          if (venueChanged) changes.push(`Venue: ${oldVenue || 'TBA'} → ${event.venue || 'TBA'}`)
          const booth = app.requestedBooth ? `Booth ${boothCode(app.requestedBooth) || ''}`.trim() : ''
          await sendEmail({
            to: exhibitor.email,
            subject: `Event Update — ${event.title}${booth ? ` (${booth})` : ''}`,
            html: `<div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;background:#0E1A26;color:#E5DAC8;border-radius:16px;padding:32px">
              <p style="color:#C88A48;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase">Encore · Exhibitor Notice</p>
              <h2 style="color:#fff;margin:8px 0 16px">${event.title} — Schedule/Venue Updated</h2>
              <p>Hello <strong>${exhibitor.name || app.companyName}</strong>, the event you have a booth application for has been updated:</p>
              <ul style="line-height:1.9">${changes.map((c) => `<li>${c}</li>`).join('')}</ul>
              ${booth ? `<p>Your booth assignment <strong>${booth}</strong> is unchanged — please update your logistics accordingly.</p>` : ''}
              <p style="color:#9fb3c8;font-size:13px;margin-top:20px">Questions? Contact the organizer via the platform.</p>
            </div>`,
            text: `Event Update — ${event.title}\nHello ${exhibitor.name || app.companyName},\n${changes.join('\n')}\n${booth ? `Booth: ${booth} (unchanged)` : ''}`,
          })
        }
      } catch (err) {
        console.error('[event.update] exhibitor venue/date email failed:', err.message)
      }
    })()
  }

  // Invalidate public events cache whenever status changes (publish, unpublish, cancel, etc.)
  if (oldStatus !== event.status) {
    invalidateApprovedOrganizersCache()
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

export const getWaitlistCount = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id)
  if (!event) throw new HttpError(404, 'Event not found')

  const totalInLine = event.waitlistEntries?.length || 0
  const currentTicket = event.waitlistNumber || 1285
  // Show the highest waitlist number (latest ticket) in the queue
  const entries = event.waitlistEntries || []
  const highestNumber = entries.length > 0 ? Math.max(...entries.map(e => e.waitlistNumber || 0)) : currentTicket
  const nowServing = highestNumber

  res.json({
    totalInLine,
    nowServing,
    waitlistNumber: currentTicket,
  })
})

// In-memory request deduplication for waitlist joins (prevents duplicate rapid requests)
const waitlistRequestDedup = new Map()
const DEDUP_TTL = 30000 // 30 seconds

export const joinWaitlist = asyncHandler(async (req, res) => {
  const { email, name = '' } = req.body
  
  // Validate email format
  if (!email || !isValidEmail(email)) throw new HttpError(400, 'Valid email required')
  
  // Sanitize inputs
  const cleanEmail = sanitizeEmail(email)
  const cleanName = sanitizeString(name, 100)

  const eventId = req.params.id
  if (!isValidObjectId(eventId)) throw new HttpError(400, 'Invalid event ID')

  const event = await Event.findById(eventId)
  if (!event) throw new HttpError(404, 'Event not found')

  // If user is logged in, use their authenticated email instead of request body
  const requestEmail = req.user?.email?.trim().toLowerCase() || cleanEmail

  // Request deduplication: prevent duplicate rapid requests (skip in test mode)
  if (process.env.NODE_ENV !== 'test') {
    const dedupKey = `${event._id}:${requestEmail}`
    const now = Date.now()
    if (waitlistRequestDedup.has(dedupKey)) {
      const lastRequest = waitlistRequestDedup.get(dedupKey)
      if (now - lastRequest < DEDUP_TTL) {
        throw new HttpError(429, 'Please wait before submitting another request.')
      }
    }
    waitlistRequestDedup.set(dedupKey, now)
    // Cleanup old entries periodically
    if (waitlistRequestDedup.size > 1000) {
      for (const [key, time] of waitlistRequestDedup.entries()) {
        if (now - time > DEDUP_TTL) waitlistRequestDedup.delete(key)
      }
    }
  }

  // Backend enforcement: Only attendees can join waitlist
  // Check role even if not logged in (look up by email)
  let userWithEmail = null
  try {
    userWithEmail = await User.findOne({ email: requestEmail }).select('_id role').lean()
    if (userWithEmail && userWithEmail.role && userWithEmail.role !== 'attendee') {
      throw new HttpError(403, `Waitlist access is restricted to attendee accounts only. Your account role is "${userWithEmail.role}". Please use an attendee account to join the waitlist.`)
    }
  } catch (err) {
    // Re-throw HttpError, wrap other errors
    if (err.status) throw err
    console.error('[waitlist] Error checking user role:', err.message)
    throw new HttpError(500, 'Unable to verify account. Please try again later.')
  }

  // Check if already registered as an attendee for this event (cancelled registrations may rejoin)
  if (userWithEmail) {
    const existingReg = await EventRegistration.findOne({
      event: event._id,
      attendee: userWithEmail._id,
      status: { $ne: 'cancelled' },
    })
    if (existingReg) {
      throw new HttpError(409, 'You are already registered for this event. Attendees cannot join the waitlist.')
    }
  }

  const existingEntry = event.waitlistEntries?.find(
    (e) => e.email.toLowerCase() === requestEmail
  )

  if (existingEntry) {
    console.log('[waitlist] Email already on waitlist:', requestEmail, 'status:', existingEntry.status, 'ticket:', existingEntry.waitlistNumber)
    // Even if already on waitlist, check if they're now registered for the event
    if (userWithEmail) {
      const existingReg = await EventRegistration.findOne({
        event: event._id,
        attendee: userWithEmail._id,
        status: { $ne: 'cancelled' },
      })
      if (existingReg) {
        throw new HttpError(409, 'You are already registered for this event. Registered attendees cannot join the waitlist.')
      }
    }

    // If declined, allow reapply by resetting to pending
    if (existingEntry.status === 'declined') {
      existingEntry.status = 'pending'
      existingEntry.joinedAt = new Date()
      await event.save()
      const nextNumber = existingEntry.waitlistNumber
      const entriesCount = event.waitlistEntries.length
      const { waitlistReservedEmail, sendEmail: sendWaitlistEmail } = await import('../services/emailService.js')
      const wlMail = waitlistReservedEmail({ ticketNumber: nextNumber, position: entriesCount, eventTitle: event.title })
      console.log('[waitlist] re-allowing declined user:', requestEmail, 'ticket', nextNumber)
      sendWaitlistEmail({ to: requestEmail, subject: wlMail.subject, html: wlMail.html, text: wlMail.text }).catch((err) => {
        console.error('[waitlist] email send failed:', err.message)
      })
      return res.json({
        entry: existingEntry,
        alreadyJoined: false,
        reactivated: true,
        waitlistNumber: nextNumber,
        position: entriesCount,
        totalInLine: event.waitlistEntries.length,
        nowServing: (() => {
          const entries = event.waitlistEntries || []
          return entries.length > 0 ? Math.max(...entries.map(e => e.waitlistNumber || 0)) : (event.waitlistNumber || 1285)
        })(),
      })
    }
    return res.json({
      entry: existingEntry,
      alreadyJoined: true,
      waitlistNumber: existingEntry.waitlistNumber,
      position: existingEntry.position,
      totalInLine: event.waitlistEntries.length,
      nowServing: (() => {
        const entries = event.waitlistEntries || []
        return entries.length > 0 ? Math.max(...entries.map(e => e.waitlistNumber || 0)) : (event.waitlistNumber || 1285)
      })(),
      message: existingEntry.status === 'pending' 
        ? `You are already on the waitlist with ticket #${existingEntry.waitlistNumber}. Your position is #${existingEntry.position}.`
        : `Your waitlist status is "${existingEntry.status}". Ticket #${existingEntry.waitlistNumber}.`,
    })
  }

  const nextNumber = (event.waitlistNumber || 1284) + 1
  const entriesCount = (event.waitlistEntries?.length || 0) + 1
  const newEntry = {
    email: requestEmail,
    name: cleanName,
    waitlistNumber: nextNumber,
    position: entriesCount,
    joinedAt: new Date(),
    status: 'pending',
    boosted: false,
  }

  if (!event.waitlistEntries) event.waitlistEntries = []
  event.waitlistEntries.push(newEntry)
  event.waitlistNumber = nextNumber
  await event.save()

  const { waitlistReservedEmail, sendEmail: sendWaitlistEmail } = await import('../services/emailService.js')
  const wlMail = waitlistReservedEmail({ ticketNumber: nextNumber, position: entriesCount, eventTitle: event.title })
  console.log('[waitlist] sending email to', requestEmail, 'ticket', nextNumber)
  // Fire-and-forget: OTP already does this, but waitlist email still awaited
  sendWaitlistEmail({ to: requestEmail, subject: wlMail.subject, html: wlMail.html, text: wlMail.text }).catch((err) => {
    console.error('[waitlist] email send failed:', err.message)
  })
  console.log('[waitlist] email fired (fire-and-forget)')

  // Notify the organizer that someone joined the waitlist (invite-only approval queue)
  try {
    const { notify } = await import('../services/notificationService.js')
    await notify({
      recipient: event.organizer,
      type: 'organizer.waitlist',
      title: 'New waitlist request',
      message: `${name || cleanEmail} joined the waitlist for "${event.title}" (position #${entriesCount}). Review and approve or decline.`,
      relatedEntityType: 'event',
      relatedEntityId: event._id,
    })
  } catch { /* notification is best-effort */ }

  res.status(201).json({
    entry: newEntry,
    waitlistNumber: nextNumber,
    position: entriesCount,
    totalInLine: event.waitlistEntries.length,
    nowServing: nextNumber, // After joining, show the new ticket number
  })
})

export const boostWaitlist = asyncHandler(async (req, res) => {
  const { email } = req.body
  if (!email || !isValidEmail(email)) throw new HttpError(400, 'Valid email required')

  const eventId = req.params.id
  if (!isValidObjectId(eventId)) throw new HttpError(400, 'Invalid event ID')

  const event = await Event.findById(eventId)
  if (!event) throw new HttpError(404, 'Event not found')

  const cleanEmail = sanitizeEmail(email)

  // Row-level security: Only the attendee themselves or event owner/admin can boost
  const isOwnerOrAdmin = req.user && (req.user.role === 'admin' || String(event.organizer?._id || event.organizer) === String(req.user._id))
  const isSelf = req.user && req.user.email?.toLowerCase() === cleanEmail

  if (!isOwnerOrAdmin && !isSelf) {
    throw new HttpError(403, 'You can only boost your own waitlist entry or the event owner/admin can boost entries.')
  }

  const entry = event.waitlistEntries?.find((e) => e.email.toLowerCase() === cleanEmail)
  if (!entry) throw new HttpError(404, 'Waitlist entry not found')

  if (!entry.boosted) {
    entry.position = Math.max(1, entry.position - 1)
    entry.boosted = true
    await event.save()
  }

  res.json({ newPosition: entry.position, boosted: entry.boosted })
})

export const getWaitlist = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id)
  if (!event) throw new HttpError(404, 'Event not found')

  const isOwnerOrAdmin = req.user && (req.user.role === 'admin' || String(event.organizer?._id || event.organizer) === String(req.user._id))
  if (!isOwnerOrAdmin) throw new HttpError(403, 'Only the event organizer can view the waitlist')

  const entries = (event.waitlistEntries || [])
    .slice()
    .sort((a, b) => (a.position || 0) - (b.position || 0))
    .map((e) => ({
      email: e.email,
      name: e.name || '',
      waitlistNumber: e.waitlistNumber,
      position: e.position,
      status: e.status || 'pending',
      joinedAt: e.joinedAt,
      boosted: Boolean(e.boosted),
    }))

  res.json({ entries, totalInLine: entries.length, waitlistNumber: event.waitlistNumber || 0 })
})

export const declineWaitlist = asyncHandler(async (req, res) => {
  const eventId = req.params.id
  if (!isValidObjectId(eventId)) throw new HttpError(400, 'Invalid event ID')

  const emailParam = req.params.email
  if (!emailParam || !isValidEmail(emailParam)) throw new HttpError(400, 'Invalid email parameter')

  const event = await Event.findById(eventId)
  if (!event) throw new HttpError(404, 'Event not found')

  const isOwnerOrAdmin = req.user && (req.user.role === 'admin' || String(event.organizer?._id || event.organizer) === String(req.user._id))
  if (!isOwnerOrAdmin) throw new HttpError(403, 'Only the event organizer can manage the waitlist')

  const cleanEmail = sanitizeEmail(emailParam)
  const entry = event.waitlistEntries?.find((e) => e.email.toLowerCase() === cleanEmail)
  if (!entry) throw new HttpError(404, 'Waitlist entry not found')

  entry.status = 'declined'
  await event.save()

  try {
    const { notify } = await import('../services/notificationService.js')
    const applicant = await User.findOne({ email: cleanEmail }).select('_id').lean()
    if (applicant?._id) {
      await notify({
        recipient: applicant._id,
        type: 'attendee.waitlist',
        title: 'Waitlist request declined',
        message: `Your waitlist request for "${event.title}" was declined by the organizer.`,
        relatedEntityType: 'event',
        relatedEntityId: event._id,
      })
    }
  } catch { /* best-effort */ }

  res.json({ message: 'Waitlist entry declined', status: 'declined' })
})

export const approveWaitlist = asyncHandler(async (req, res) => {
  const eventId = req.params.id
  if (!isValidObjectId(eventId)) throw new HttpError(400, 'Invalid event ID')

  const emailParam = req.params.email
  if (!emailParam || !isValidEmail(emailParam)) throw new HttpError(400, 'Invalid email parameter')

  const event = await Event.findById(eventId)
  if (!event) throw new HttpError(404, 'Event not found')

  const isOwnerOrAdmin = req.user && (req.user.role === 'admin' || String(event.organizer?._id || event.organizer) === String(req.user._id))
  if (!isOwnerOrAdmin) throw new HttpError(403, 'Only the event organizer can manage the waitlist')

  const cleanEmail = sanitizeEmail(emailParam)
  const entry = event.waitlistEntries?.find((e) => e.email.toLowerCase() === cleanEmail)
  if (entry) {
    entry.status = 'approved'
  }

  if (!event.invitedEmails) event.invitedEmails = []
  const existingInvite = event.invitedEmails.find((inv) => inv.email.toLowerCase() === cleanEmail)
  if (existingInvite) {
    existingInvite.status = 'accepted'
  } else {
    event.invitedEmails.push({
      email: cleanEmail,
      invitedBy: req.user._id,
      invitedAt: new Date(),
      status: 'accepted',
    })
  }
  await event.save()

  const { waitlistApprovedEmail, sendEmail: sendInviteEmail } = await import('../services/emailService.js')
  const { env: wlEnv } = await import('../config/env.js')
  const inviteMail = waitlistApprovedEmail({ eventTitle: event.title, eventId: event._id, clientUrl: wlEnv.clientUrl, email: cleanEmail })
  console.log('[waitlist approve] sending invite to', cleanEmail)
  sendInviteEmail({ to: cleanEmail, subject: inviteMail.subject, html: inviteMail.html, text: inviteMail.text }).catch((err) => {
    console.error('[waitlist approve] email send failed:', err.message)
  })
  console.log('[waitlist approve] email fired (fire-and-forget)')

  res.json({ message: 'Waitlist approved and invitation email dispatched', status: 'approved' })
})

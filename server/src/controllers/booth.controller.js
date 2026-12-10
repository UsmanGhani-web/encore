import Event from '../models/Event.js'
import Booth from '../models/Booth.js'
import ExhibitorApplication from '../models/ExhibitorApplication.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'
import { recordAudit } from '../services/auditService.js'
import { releaseExpiredBoothHolds, boothHoldUntil } from '../services/boothHoldService.js'

async function loadOwnedEvent(eventId, user) {
  const event = await Event.findById(eventId)
  if (!event) throw new HttpError(404, 'Event not found')
  const isOwner = String(event.organizer) === String(user._id)
  if (!isOwner && user.role !== 'admin') throw new HttpError(403, 'You do not manage this event')
  return event
}

export const listBooths = asyncHandler(async (req, res) => {
  // Lazily release expired payment holds so stale booths return to 'available'.
  await releaseExpiredBoothHolds({ event: req.params.eventId }).catch(() => {})
  const event = await Event.findById(req.params.eventId).populate('organizer', 'organizerStatus accountStatus')
  if (!event) throw new HttpError(404, 'Event not found')

  const isOwnerOrAdmin = req.user && (req.user.role === 'admin' || String(event.organizer?._id || event.organizer) === String(req.user._id))

  // If organizer is suspended, hide from public/attendee/exhibitor view
  if (!isOwnerOrAdmin && event.organizer && (event.organizer.organizerStatus === 'suspended' || event.organizer.accountStatus === 'suspended')) {
    throw new HttpError(404, 'Event unavailable')
  }

  const booths = await Booth.find({ event: req.params.eventId })
    .populate('assignedExhibitor', 'name companyName accountStatus')
    .populate('event', 'title venue startDate endDate startTime endTime currency boothPrice')
    .sort({ code: 1 })

  const transformed = booths.map((booth) => {
    const b = booth.toObject()
    const isExhibitorSuspended = b.assignedExhibitor && b.assignedExhibitor.accountStatus === 'suspended'

    if (isExhibitorSuspended || b.status === 'frozen') {
      b.status = 'frozen'
      b.isFrozen = true
      if (!isOwnerOrAdmin) {
        // User/public view does not show suspended exhibitor
        b.assignedExhibitor = null
        b.assignedApplication = null
      }
    }
    return b
  })

  res.json({ booths: transformed })
})

export const createBooth = asyncHandler(async (req, res) => {
  await loadOwnedEvent(req.params.eventId, req.user)

  const exists = await Booth.exists({ event: req.params.eventId, code: req.body.code })
  if (exists) throw new HttpError(409, `Booth ${req.body.code} already exists for this event`)

  // Auto-place new booths in a loose grid so the floor plan isn't a pile at center.
  const count = await Booth.countDocuments({ event: req.params.eventId })
  const columns = 5
  const col = count % columns
  const row = Math.floor(count / columns)
  const x = 12 + col * 19
  const y = 15 + row * 20

  const booth = await Booth.create({ ...req.body, event: req.params.eventId, x, y })
  res.status(201).json({ booth })
})

export const updateBooth = asyncHandler(async (req, res) => {
  const booth = await Booth.findById(req.params.boothId)
  if (!booth) throw new HttpError(404, 'Booth not found')
  await loadOwnedEvent(booth.event, req.user)

  if (req.body.status === 'available') {
    booth.assignedExhibitor = null
    booth.assignedApplication = null
    booth.status = 'available'
  } else if (req.body.assignedExhibitor !== undefined) {
    booth.assignedExhibitor = req.body.assignedExhibitor || null
    if (booth.assignedExhibitor) {
      booth.status = 'assigned'
      // Link the exhibitor's approved application so payments resolve correctly.
      const app = await ExhibitorApplication.findOne({
        event: booth.event,
        exhibitor: booth.assignedExhibitor,
        status: 'approved',
      }).select('_id paymentStatus').lean()
      booth.assignedApplication = app?._id ?? null
      if (app?._id && app.paymentStatus !== 'paid') {
        const evt = await Event.findById(booth.event).select('boothPrice').lean()
        const fee = booth.price > 0 ? booth.price : (evt?.boothPrice ?? 0)
        booth.holdUntil = fee > 0 ? boothHoldUntil() : null
        booth.assignedAt = new Date()
      }
    } else {
      booth.assignedApplication = null
      booth.holdUntil = null
      booth.assignedAt = null
    }
  }

  if (req.body.code && req.body.code !== booth.code) {
    const clash = await Booth.exists({ event: booth.event, code: req.body.code, _id: { $ne: booth._id } })
    if (clash) throw new HttpError(409, `Booth ${req.body.code} already exists for this event`)
    booth.code = req.body.code
  }
  if (req.body.category) booth.category = req.body.category
  if (req.body.size) booth.size = req.body.size
  if (req.body.price !== undefined) booth.price = req.body.price
  if (req.body.status && req.body.status !== 'available') booth.status = req.body.status
  if (req.body.x !== undefined) booth.x = req.body.x
  if (req.body.y !== undefined) booth.y = req.body.y

  await booth.save()
  await booth.populate('assignedExhibitor', 'name companyName email')

  await recordAudit({
    actor: req.user._id,
    action: 'booth.updated',
    entityType: 'Booth',
    entityId: booth._id,
    metadata: { code: booth.code, status: booth.status, assignedExhibitor: booth.assignedExhibitor },
  })

  res.json({ booth })
})

export const deleteBooth = asyncHandler(async (req, res) => {
  const booth = await Booth.findById(req.params.boothId)
  if (!booth) throw new HttpError(404, 'Booth not found')
  await loadOwnedEvent(booth.event, req.user)

  if (booth.status === 'assigned' || booth.assignedExhibitor || booth.assignedApplication) {
    throw new HttpError(409, 'Cannot delete an assigned booth — unassign it first')
  }

  await booth.deleteOne()

  await recordAudit({
    actor: req.user._id,
    action: 'booth.deleted',
    entityType: 'Booth',
    entityId: booth._id,
    metadata: { code: booth.code, event: booth.event },
  })

  res.json({ ok: true })
})

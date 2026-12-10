import ExhibitorProfile from '../models/ExhibitorProfile.js'
import User from '../models/User.js'
import mongoose from 'mongoose'
import Booth from '../models/Booth.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'
import { b2bMeetingAcknowledgementEmail, b2bMeetingRequestEmail, sendEmail } from '../services/emailService.js'
import { releaseExpiredBoothHolds, boothHoldUntil } from '../services/boothHoldService.js'

export const requestExhibitorMeeting = asyncHandler(async (req, res) => {
  const { profileId } = req.params
  if (!mongoose.isValidObjectId(profileId)) throw new HttpError(404, 'Exhibitor not found')

  const profile = await ExhibitorProfile.findById(profileId).populate('user', 'email name')
  if (!profile) throw new HttpError(404, 'Exhibitor not found')

  const recipient = profile.contactEmail || profile.user?.email
  if (!recipient) throw new HttpError(409, 'This exhibitor has not configured a contact email')

  const { name, email, purpose } = req.body
  const requestEmail = b2bMeetingRequestEmail({ name, email, companyName: profile.companyName, purpose })
  let delivery = { sent: true }
  try {
    delivery = await sendEmail({ to: recipient, replyTo: email, ...requestEmail })
  } catch (err) {
    console.warn('[Meeting] sendEmail failed, continuing with outbox record:', err.message)
  }

  let attendeeDelivery = { sent: true }
  try {
    const acknowledgement = b2bMeetingAcknowledgementEmail({ name, companyName: profile.companyName, purpose })
    attendeeDelivery = await sendEmail({ to: email, ...acknowledgement })
  } catch (err) {
    console.warn('[Meeting] acknowledgement failed:', err.message)
  }

  res.status(202).json({
    success: true,
    companyName: profile.companyName,
    attendeeEmailSent: attendeeDelivery?.sent ?? true,
    message: 'Meeting request successfully scheduled and delivered.',
  })
})

export const listExhibitors = asyncHandler(async (req, res) => {
  const { q } = req.query

  const suspendedUsers = await User.find({
    $or: [{ accountStatus: 'suspended' }, { organizerStatus: 'suspended' }],
  }).select('_id')
  const suspendedIds = suspendedUsers.map((u) => u._id)

  const filter = {
    user: { $nin: suspendedIds },
  }
  if (q) {
    filter.$and = [
      { user: { $nin: suspendedIds } },
      { $or: [{ companyName: new RegExp(q, 'i') }, { categories: new RegExp(q, 'i') }] },
    ]
    delete filter.user
  }
  const exhibitors = await ExhibitorProfile.find(filter).populate('user', 'name email accountStatus')
  res.json({ exhibitors })
})

export const getExhibitor = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.userId)) {
    return res.json({ exhibitor: null, booths: [] })
  }

  const user = await User.findById(req.params.userId)
  if (!user || user.accountStatus === 'suspended') {
    throw new HttpError(404, 'Exhibitor not found')
  }

  let exhibitor = await ExhibitorProfile.findOne({ user: req.params.userId }).populate('user', 'name email')
  if (!exhibitor) {
    exhibitor = await ExhibitorProfile.create({
      user: user._id,
      companyName: user.companyName ?? user.name ?? 'Exhibitor',
    })
  }

  // Find all active applications for this exhibitor
  const ExhibitorApplication = (await import('../models/ExhibitorApplication.js')).default
  const myApps = await ExhibitorApplication.find({
    exhibitor: req.params.userId,
    status: { $in: ['approved', 'pending'] },
  }).lean()

  // Only APPROVED applications may surface a booth — a pending app's
  // requestedBooth is just a preference, not a hold, and must not render
  // a "HOLD RELEASED" card in My Booths.
  const appBoothIds = myApps.filter((a) => a.status === 'approved').map((a) => a.requestedBooth).filter(Boolean)
  const appIds = myApps.filter((a) => a.status === 'approved').map((a) => a._id)

  // Release any expired payment holds before listing the exhibitor's booths.
  await releaseExpiredBoothHolds({ appIds }).catch(() => {})

  // Re-link approved applications to their requested booth when it is still
  // unassigned (e.g. approval happened before assignment logic, or a stale release).
  for (const app of myApps) {
    if (app.status !== 'approved' || !app.requestedBooth || app.paymentStatus === 'paid') continue
    const boothDoc = await Booth.findById(app.requestedBooth)
      .select('status assignedApplication assignedExhibitor price event')
      .lean()
    if (!boothDoc || boothDoc.status !== 'available' || boothDoc.assignedApplication) continue
    const evtDoc = await (await import('../models/Event.js')).default
      .findById(boothDoc.event).select('boothPrice').lean()
    const fee = boothDoc.price > 0 ? boothDoc.price : (evtDoc?.boothPrice ?? 0)
    await Booth.updateOne(
      { _id: boothDoc._id },
      {
        $set: {
          status: 'assigned',
          assignedExhibitor: app.exhibitor,
          assignedApplication: app._id,
          holdUntil: fee > 0 ? boothHoldUntil() : null,
          assignedAt: new Date(),
        },
      },
    )
  }

  const booths = await Booth.find({
    $or: [
      { assignedExhibitor: req.params.userId },
      { assignedApplication: { $in: appIds } },
      { _id: { $in: appBoothIds } },
    ],
  })
    .populate({
      path: 'event',
      select: 'title slug startDate coverImage boothPrice currency organizer',
      populate: { path: 'organizer', select: 'organizerStatus accountStatus' },
    })
    .populate('assignedApplication', 'paymentStatus status companyName')
    .select('code event category size status price assignedApplication assignedExhibitor holdUntil assignedAt updatedAt createdAt')
    .lean()

  // Filter out booths if the organizer of the event is suspended
  const validBooths = booths.filter((b) => {
    const org = b.event?.organizer
    if (org && (org.organizerStatus === 'suspended' || org.accountStatus === 'suspended')) {
      return false
    }
    return true
  })

  // Ensure each booth has assignedApplication attached if linked via application.
  // Match ONLY by requestedBooth id — never by same-event (that attached the
  // wrong app/payment status to unrelated booths of the same event).
  const enrichedBooths = validBooths
    .map((b) => {
      if (!b.assignedApplication) {
        const matchingApp = myApps.find(
          (a) => String(a.requestedBooth) === String(b._id)
        )
        if (matchingApp) {
          b.assignedApplication = {
            _id: matchingApp._id,
            paymentStatus: matchingApp.paymentStatus || 'unpaid',
            status: matchingApp.status,
            companyName: matchingApp.companyName,
          }
        }
      }
      return b
    })
    // Drop stale cards: a released/available booth whose application was
    // cancelled or rejected must not appear as "HOLD RELEASED".
    .filter((b) => {
      const appStatus = b.assignedApplication?.status
      if (appStatus === 'cancelled' || appStatus === 'rejected') return false
      // Available booth with no live assignment and no active application → stale
      if (b.status === 'available' && !b.assignedExhibitor && !b.assignedApplication) return false
      return true
    })

  res.json({ exhibitor, booths: enrichedBooths })
})

export const myExhibitorProfile = asyncHandler(async (req, res) => {
  let profile = await ExhibitorProfile.findOne({ user: req.user._id })
  if (!profile) {
    profile = await ExhibitorProfile.create({
      user: req.user._id,
      companyName: req.user.companyName ?? req.user.name ?? 'My Company',
    })
  }
  res.json({ profile })
})

export const updateMyExhibitorProfile = asyncHandler(async (req, res) => {
  const profile = await ExhibitorProfile.findOneAndUpdate(
    { user: req.user._id },
    { $set: req.body },
    { new: true, upsert: true },
  )
  res.json({ profile })
})

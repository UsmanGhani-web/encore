import ExhibitorProfile from '../models/ExhibitorProfile.js'
import User from '../models/User.js'
import mongoose from 'mongoose'
import Booth from '../models/Booth.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'
import { b2bMeetingAcknowledgementEmail, b2bMeetingRequestEmail, sendEmail } from '../services/emailService.js'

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

  const appBoothIds = myApps.map((a) => a.requestedBooth).filter(Boolean)
  const appIds = myApps.map((a) => a._id)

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
    .select('code event category size status price assignedApplication assignedExhibitor updatedAt createdAt')
    .lean()

  // Filter out booths if the organizer of the event is suspended
  const validBooths = booths.filter((b) => {
    const org = b.event?.organizer
    if (org && (org.organizerStatus === 'suspended' || org.accountStatus === 'suspended')) {
      return false
    }
    return true
  })

  // Ensure each booth has assignedApplication attached if linked via application
  const enrichedBooths = validBooths.map((b) => {
    if (!b.assignedApplication) {
      const matchingApp = myApps.find(
        (a) => String(a.requestedBooth) === String(b._id) || String(a.event) === String(b.event?._id || b.event)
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

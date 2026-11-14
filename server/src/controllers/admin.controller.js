import User from '../models/User.js'
import AuditLog from '../models/AuditLog.js'
import Event from '../models/Event.js'
import ExhibitorApplication from '../models/ExhibitorApplication.js'
import Booth from '../models/Booth.js'
import Session from '../models/Session.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'
import { notify } from '../services/notificationService.js'
import { recordAudit } from '../services/auditService.js'

export const listUsers = asyncHandler(async (req, res) => {
  const { role } = req.query
  const filter = role ? { role } : {}
  const users = await User.find(filter).select('-passwordHash').sort({ createdAt: -1 })
  res.json({ users })
})

export const setUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) throw new HttpError(404, 'User not found')
  if (user.role === 'admin') throw new HttpError(400, 'Admin accounts cannot be modified here')

  user.accountStatus = req.body.accountStatus
  await user.save()

  // When exhibitor account is suspended, freeze their assigned booths; unfreeze when activated
  if (user.role === 'exhibitor') {
    if (user.accountStatus === 'suspended') {
      await Booth.updateMany({ assignedExhibitor: user._id }, { status: 'frozen' })
    } else if (user.accountStatus === 'active') {
      await Booth.updateMany({ assignedExhibitor: user._id, status: 'frozen' }, { status: 'assigned' })
    }
  }

  await recordAudit({
    actor: req.user._id,
    action: user.accountStatus === 'suspended' ? 'user.suspended' : 'user.activated',
    entityType: 'User',
    entityId: user._id,
    metadata: { name: user.name, email: user.email },
  })

  res.json({ user })
})

export const setOrganizerStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user || user.role !== 'organizer') throw new HttpError(404, 'Organizer not found')

  user.organizerStatus = req.body.organizerStatus
  await user.save()

  await notify({
    recipient: user._id,
    type: `organizer.${user.organizerStatus}`,
    title:
      user.organizerStatus === 'approved'
        ? 'Your organizer account has been approved'
        : 'Your organizer account status has changed',
    message:
      user.organizerStatus === 'approved'
        ? 'You can now create and publish events on Encore.'
        : `Your organizer status is now: ${user.organizerStatus}.`,
    relatedEntityType: 'User',
    relatedEntityId: user._id,
  })

  await recordAudit({
    actor: req.user._id,
    action: `organizer.${user.organizerStatus}`,
    entityType: 'User',
    entityId: user._id,
    metadata: { name: user.name, email: user.email },
  })

  res.json({ user })
})

export const listAllEvents = asyncHandler(async (req, res) => {
  const events = await Event.find().populate('organizer', 'name companyName email').sort({ createdAt: -1 })
  res.json({ events })
})

export const listAuditLogs = asyncHandler(async (req, res) => {
  const logs = await AuditLog.find().populate('actor', 'name role').sort({ createdAt: -1 }).limit(200)
  res.json({ logs })
})

export const listAllApplications = asyncHandler(async (req, res) => {
  const applications = await ExhibitorApplication.find()
    .populate('event', 'title')
    .populate('exhibitor', 'name email companyName')
    .sort({ createdAt: -1 })
    .limit(300)
  res.json({ applications })
})

export const listAllBooths = asyncHandler(async (req, res) => {
  const booths = await Booth.find()
    .populate('event', 'title')
    .populate('assignedExhibitor', 'name companyName')
    .sort({ createdAt: -1 })
    .limit(300)
  res.json({ booths })
})

export const listAllSessions = asyncHandler(async (req, res) => {
  const sessions = await Session.find().populate('event', 'title').sort({ startTime: -1 }).limit(300)
  res.json({ sessions })
})

export const platformStats = asyncHandler(async (req, res) => {
  const [totalUsers, organizers, pendingOrganizers, publishedEvents, allEvents] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'organizer' }),
    User.countDocuments({ role: 'organizer', organizerStatus: 'pending' }),
    Event.countDocuments({ status: 'published' }),
    Event.countDocuments(),
  ])

  res.json({
    totalUsers,
    organizers,
    pendingOrganizers,
    publishedEvents,
    allEvents,
  })
})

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
import { sendEmail } from '../services/emailService.js'
import { env } from '../config/env.js'
import { invalidateApprovedOrganizersCache } from './event.controller.js'

let adminUsersCache = null
let adminUsersCacheTime = 0
let adminAuditLogsCache = null
let adminAuditLogsCacheTime = 0
let adminPendingOrgCache = null
let adminPendingOrgCacheTime = 0
let adminStatsCache = null
let adminStatsCacheTime = 0
const ADMIN_CACHE_TTL_MS = 10000

export function invalidateAdminCaches() {
  adminUsersCache = null
  adminUsersCacheTime = 0
  adminAuditLogsCache = null
  adminAuditLogsCacheTime = 0
  adminPendingOrgCache = null
  adminPendingOrgCacheTime = 0
  adminStatsCache = null
  adminStatsCacheTime = 0
}

export const listUsers = asyncHandler(async (req, res) => {
  const { role } = req.query
  const now = Date.now()
  if (!role && adminUsersCache && now - adminUsersCacheTime < ADMIN_CACHE_TTL_MS) {
    return res.json({ users: adminUsersCache })
  }

  const filter = role ? { role } : {}
  // Exclude avatar (may be base64, up to 667 KB) and sensitive OTP fields from list view to keep response small
  const users = await User.find(filter)
    .select('name email role organizerStatus accountStatus companyName createdAt updatedAt')
    .sort({ createdAt: -1 })
    .lean()

  if (!role) {
    adminUsersCache = users
    adminUsersCacheTime = now
  }

  res.json({ users })
})

export const setUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) throw new HttpError(404, 'User not found')
  if (user.role === 'admin') throw new HttpError(400, 'Admin accounts cannot be modified here')

  const prevStatus = user.accountStatus
  user.accountStatus = req.body.accountStatus
  await user.save()
  invalidateAdminCaches()

  // When exhibitor account is suspended, freeze their assigned booths; unfreeze when activated
  if (user.role === 'exhibitor') {
    if (user.accountStatus === 'suspended') {
      await Booth.updateMany({ assignedExhibitor: user._id }, { status: 'frozen' })
    } else if (user.accountStatus === 'active') {
      await Booth.updateMany({ assignedExhibitor: user._id, status: 'frozen' }, { status: 'assigned' })
    }
  }

  // When organizer is suspended, cancel their published events' visibility
  if (user.role === 'organizer') {
    invalidateApprovedOrganizersCache()
    if (user.accountStatus === 'suspended') {
      // Mark organizer events as hidden by suspending the organizer (events filter handles this)
      // Also cancel pending applications for their events
      const orgEvents = await Event.find({ organizer: user._id }).select('_id')
      const eventIds = orgEvents.map((e) => e._id)
      if (eventIds.length > 0) {
        await ExhibitorApplication.updateMany(
          { event: { $in: eventIds }, status: 'pending' },
          { status: 'rejected', reviewNotes: 'Organizer account suspended.' }
        )
      }
    }
  }

  // Send email notification to the user about their account status change
  try {
    const { sendEmail: se } = await import('../services/emailService.js')
    const isSuspended = user.accountStatus === 'suspended'
    const subject = isSuspended
      ? 'Your Encore Account Has Been Suspended'
      : 'Your Encore Account Has Been Reactivated'
    const html = `
      <div style="font-family:sans-serif;max-width:560px;margin:auto;background:#0A1117;color:#E5DAC8;padding:32px;border-radius:16px;">
        <h2 style="color:${isSuspended ? '#F87171' : '#DF9638'};margin:0 0 16px;">
          ${isSuspended ? '⚠️ Account Suspended' : '✅ Account Reactivated'}
        </h2>
        <p>Hello <strong>${user.name}</strong>,</p>
        <p>${isSuspended
          ? 'Your Encore account has been temporarily suspended by our compliance team. If you believe this is a mistake, you can submit an appeal via the login page.'
          : 'Your Encore account has been reactivated. You can now sign in and resume your activities on the platform.'
        }</p>
        ${isSuspended ? `<p><a href="${env.clientUrl}/login" style="color:#DF9638;">Submit an Appeal →</a></p>` : `<p><a href="${env.clientUrl}/login" style="color:#DF9638;">Sign In Now →</a></p>`}
        <p style="color:#9CA3AF;font-size:12px;margin-top:24px;">Encore Compliance Team</p>
      </div>
    `
    await se({ to: user.email, subject, html, text: `${subject}\n\nHello ${user.name},\n${isSuspended ? 'Your Encore account has been suspended. Submit an appeal at: ' + env.clientUrl + '/login' : 'Your Encore account has been reactivated. Sign in at: ' + env.clientUrl + '/login'}` })
  } catch (err) {
    console.warn('[admin] status change email failed:', err.message)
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
  invalidateApprovedOrganizersCache()
  invalidateAdminCaches()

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
  const events = await Event.find().populate('organizer', 'name companyName email').sort({ createdAt: -1 }).lean()
  res.json({ events })
})

export const listAuditLogs = asyncHandler(async (req, res) => {
  const now = Date.now()
  const forceRefresh = req.query.refresh === '1'
  if (!forceRefresh && adminAuditLogsCache && now - adminAuditLogsCacheTime < ADMIN_CACHE_TTL_MS) {
    return res.json({ logs: adminAuditLogsCache })
  }

  const logs = await AuditLog.find().populate('actor', 'name role').sort({ createdAt: -1 }).limit(200).lean()
  adminAuditLogsCache = logs
  adminAuditLogsCacheTime = now
  res.json({ logs })
})

export const listPendingOrganizers = asyncHandler(async (req, res) => {
  const now = Date.now()
  if (adminPendingOrgCache && now - adminPendingOrgCacheTime < ADMIN_CACHE_TTL_MS) {
    return res.json({ organizers: adminPendingOrgCache })
  }

  const organizers = await User.find({ role: 'organizer', organizerStatus: 'pending' })
    .select('-passwordHash')
    .sort({ createdAt: -1 })
    .lean()
  adminPendingOrgCache = organizers
  adminPendingOrgCacheTime = now
  res.json({ organizers })
})

export const listAllApplications = asyncHandler(async (req, res) => {
  const applications = await ExhibitorApplication.find()
    .populate('event', 'title')
    .populate('exhibitor', 'name email companyName')
    .sort({ createdAt: -1 })
    .limit(300)
    .lean()
  res.json({ applications })
})

export const listAllBooths = asyncHandler(async (req, res) => {
  const booths = await Booth.find()
    .populate('event', 'title')
    .populate('assignedExhibitor', 'name companyName')
    .sort({ createdAt: -1 })
    .limit(300)
    .lean()
  res.json({ booths })
})

export const listAllSessions = asyncHandler(async (req, res) => {
  const sessions = await Session.find().populate('event', 'title').sort({ startTime: -1 }).limit(300).lean()
  res.json({ sessions })
})

export const platformStats = asyncHandler(async (req, res) => {
  const now = Date.now()
  if (adminStatsCache && now - adminStatsCacheTime < ADMIN_CACHE_TTL_MS) {
    return res.json(adminStatsCache)
  }

  const [totalUsers, organizers, pendingOrganizers, publishedEvents, allEvents] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'organizer' }),
    User.countDocuments({ role: 'organizer', organizerStatus: 'pending' }),
    Event.countDocuments({ status: 'published' }),
    Event.countDocuments(),
  ])

  const stats = {
    totalUsers,
    organizers,
    pendingOrganizers,
    publishedEvents,
    allEvents,
  }
  adminStatsCache = stats
  adminStatsCacheTime = now

  res.json(stats)
})

// Database backup - exports all collections as JSON for admin download
export const backupDatabase = asyncHandler(async (req, res) => {
  const reqUser = req.user
  if (!reqUser || reqUser.role !== 'admin') {
    throw new HttpError(403, 'Only administrators can download database backups')
  }

  // Get all collection names from models
  const collections = {
    users: User,
    events: Event,
    exhibitorApplications: ExhibitorApplication,
    booths: Booth,
    sessions: Session,
    auditLogs: AuditLog,
  }

  const backup = {
    timestamp: new Date().toISOString(),
    exportedBy: reqUser.email,
    version: '1.0.0',
    data: {},
  }

  // Export each collection (omit sensitive credential hashes from user export)
  for (const [name, Model] of Object.entries(collections)) {
    try {
      const query = name === 'users'
        ? Model.find().select('-passwordHash -otpHash -otpExpiresAt -resetPasswordTokenHash -resetPasswordExpiresAt')
        : Model.find()
      backup.data[name] = await query.lean()
    } catch (err) {
      backup.data[name] = { error: err.message }
    }
  }

  await recordAudit({
    actor: reqUser._id,
    action: 'admin.backup.downloaded',
    entityType: 'Database',
    metadata: { collections: Object.keys(collections) },
  }).catch(() => {})

  // Generate filename with timestamp
  const filename = `encore-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`

  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
  res.json(backup)
})

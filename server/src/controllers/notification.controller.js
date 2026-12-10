import Notification from '../models/Notification.js'
import User from '../models/User.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'

const broadcastRoles = {
  all: ['attendee', 'user', 'organizer', 'exhibitor'],
  attendees: ['attendee', 'user'],
  organizers: ['organizer'],
  exhibitors: ['exhibitor'],
}

export const broadcastNotifications = asyncHandler(async (req, res) => {
  const { title, message, audience } = req.body
  const recipients = await User.find({
    role: { $in: broadcastRoles[audience] },
    // Missing status on older accounts means active (same as requireAuth).
    accountStatus: { $ne: 'suspended' },
  }).select('_id').lean()

  const allTargetIds = new Set(recipients.map(({ _id }) => String(_id)))
  // Also deliver an official copy to the admin who dispatched the announcement
  if (req.user?._id) {
    allTargetIds.add(String(req.user._id))
  }

  if (allTargetIds.size > 0) {
    await Notification.insertMany(Array.from(allTargetIds).map((userId) => ({
      recipient: userId,
      type: 'admin.broadcast',
      title,
      message,
      senderRole: req.user?.role || 'admin',
      sender: req.user?._id || null,
    })))
  }

  res.status(201).json({ success: true, recipientCount: recipients.length })
})

export const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(100).lean()
  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, readAt: null })
  res.json({ notifications, unreadCount })
})

export const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { $set: { readAt: new Date() } },
    { new: true },
  )
  res.json({ notification })
})

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, readAt: null }, { $set: { readAt: new Date() } })
  res.json({ success: true })
})

export const updateNotification = asyncHandler(async (req, res) => {
  const { id } = req.params
  const { title, message } = req.body

  const filter = { _id: id }
  if (req.user.role !== 'admin') {
    filter.recipient = req.user._id
  }

  const notification = await Notification.findOne(filter)
  if (!notification) throw new HttpError(404, 'Notification not found')

  if (title) notification.title = title
  if (message !== undefined) notification.message = message
  await notification.save()

  res.json({ success: true, notification })
})

export const deleteNotification = asyncHandler(async (req, res) => {
  const { id } = req.params
  const filter = { _id: id }
  if (req.user.role !== 'admin') {
    filter.recipient = req.user._id
  }
  const deleted = await Notification.findOneAndDelete(filter)
  if (!deleted) throw new HttpError(404, 'Notification not found')
  res.json({ success: true, message: 'Notification deleted' })
})

export const clearAllNotifications = asyncHandler(async (req, res) => {
  const filter = { recipient: req.user._id }
  if (req.query.all === 'true') {
    await Notification.deleteMany(filter)
  } else {
    // Clear read notifications by default
    await Notification.deleteMany({ ...filter, readAt: { $ne: null } })
  }
  res.json({ success: true, message: 'Notifications cleared' })
})

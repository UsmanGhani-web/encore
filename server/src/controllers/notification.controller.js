import Notification from '../models/Notification.js'
import User from '../models/User.js'
import { asyncHandler } from '../utils/asyncHandler.js'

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

  if (recipients.length > 0) {
    await Notification.insertMany(recipients.map(({ _id }) => ({
      recipient: _id,
      type: 'admin.broadcast',
      title,
      message,
    })))
  }

  res.status(201).json({ success: true, recipientCount: recipients.length })
})

export const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(100)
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

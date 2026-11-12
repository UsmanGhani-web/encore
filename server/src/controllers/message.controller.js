import Event from '../models/Event.js'
import Message from '../models/Message.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'
import { notify } from '../services/notificationService.js'

async function resolveThread(eventId, exhibitorId, user) {
  const event = await Event.findById(eventId)
  if (!event) throw new HttpError(404, 'Event not found')

  const isOrganizer = String(event.organizer) === String(user._id) || user.role === 'admin'
  const isExhibitor = user.role === 'exhibitor' && String(user._id) === String(exhibitorId)
  if (!isOrganizer && !isExhibitor) throw new HttpError(403, 'You are not part of this conversation')

  return { event, organizerId: event.organizer, isOrganizer }
}

export const listThreads = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'exhibitor' ? { exhibitor: req.user._id } : { organizer: req.user._id }

  const messages = await Message.find(filter)
    .sort({ createdAt: -1 })
    .populate('event', 'title')
    .populate('exhibitor', 'name companyName')
    .populate('organizer', 'name companyName')

  const threads = new Map()
  for (const m of messages) {
    const key = `${m.event._id}:${m.exhibitor._id}`
    if (!threads.has(key)) {
      threads.set(key, {
        event: m.event,
        exhibitor: m.exhibitor,
        organizer: m.organizer,
        lastMessage: m.body,
        lastMessageAt: m.createdAt,
        unread: 0,
      })
    }
    const recipientField = req.user.role === 'exhibitor' ? 'organizer' : 'exhibitor'
    if (!m.readAt && String(m.sender) !== String(req.user._id) && m[recipientField]) {
      threads.get(key).unread += 1
    }
  }

  res.json({ threads: Array.from(threads.values()) })
})

export const getThread = asyncHandler(async (req, res) => {
  const { eventId, exhibitorId } = req.params
  await resolveThread(eventId, exhibitorId, req.user)

  const messages = await Message.find({ event: eventId, exhibitor: exhibitorId })
    .sort({ createdAt: 1 })
    .populate('sender', 'name role')

  await Message.updateMany(
    { event: eventId, exhibitor: exhibitorId, sender: { $ne: req.user._id }, readAt: null },
    { $set: { readAt: new Date() } },
  )

  res.json({ messages })
})

export const sendMessage = asyncHandler(async (req, res) => {
  const { eventId, exhibitorId } = req.params
  const { event, organizerId } = await resolveThread(eventId, exhibitorId, req.user)

  const message = await Message.create({
    event: event._id,
    exhibitor: exhibitorId,
    organizer: organizerId,
    sender: req.user._id,
    body: req.body.body,
  })

  const recipient = req.user.role === 'exhibitor' ? organizerId : exhibitorId
  await notify({
    recipient,
    type: 'message.received',
    title: `New message — ${event.title}`,
    message: req.body.body.slice(0, 140),
    relatedEntityType: 'Message',
    relatedEntityId: message._id,
  })

  res.status(201).json({ message })
})

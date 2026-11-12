import Event from '../models/Event.js'
import Announcement from '../models/Announcement.js'
import EventRegistration from '../models/EventRegistration.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'
import { notify } from '../services/notificationService.js'

async function loadOwnedEvent(eventId, user) {
  const event = await Event.findById(eventId)
  if (!event) throw new HttpError(404, 'Event not found')
  const isOwner = String(event.organizer) === String(user._id)
  if (!isOwner && user.role !== 'admin') throw new HttpError(403, 'You do not manage this event')
  return event
}

export const listAnnouncements = asyncHandler(async (req, res) => {
  const announcements = await Announcement.find({ event: req.params.eventId }).sort({ createdAt: -1 })
  res.json({ announcements })
})

export const createAnnouncement = asyncHandler(async (req, res) => {
  const event = await loadOwnedEvent(req.params.eventId, req.user)

  const announcement = await Announcement.create({
    event: event._id,
    author: req.user._id,
    title: req.body.title,
    message: req.body.message,
  })

  const registrations = await EventRegistration.find({ event: event._id, status: 'registered' })
  await Promise.all(
    registrations.map((r) =>
      notify({
        recipient: r.attendee,
        type: 'event.announcement',
        title: `${event.title}: ${announcement.title}`,
        message: announcement.message,
        relatedEntityType: 'Announcement',
        relatedEntityId: announcement._id,
      }),
    ),
  )

  res.status(201).json({ announcement })
})

import Event from '../models/Event.js'
import Session from '../models/Session.js'
import SessionRegistration from '../models/SessionRegistration.js'
import Bookmark from '../models/Bookmark.js'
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

async function findOverlap(eventId, room, startTime, endTime, excludeId) {
  if (!room) return null
  const query = {
    event: eventId,
    room,
    status: 'scheduled',
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  }
  if (excludeId) query._id = { $ne: excludeId }
  return Session.findOne(query)
}

export const listSessions = asyncHandler(async (req, res) => {
  const sessions = await Session.find({ event: req.params.eventId }).sort({ startTime: 1 })

  let registeredIds = []
  let bookmarkedIds = []
  if (req.user) {
    const sessionIds = sessions.map((s) => s._id)
    const [regs, marks] = await Promise.all([
      SessionRegistration.find({ session: { $in: sessionIds }, attendee: req.user._id }),
      Bookmark.find({ session: { $in: sessionIds }, user: req.user._id }),
    ])
    registeredIds = regs.map((r) => String(r.session))
    bookmarkedIds = marks.map((m) => String(m.session))
  }

  const sessionsWithCounts = await Promise.all(
    sessions.map(async (s) => {
      const registeredCount = await SessionRegistration.countDocuments({ session: s._id })
      return {
        ...s.toObject(),
        registeredCount,
        isRegistered: registeredIds.includes(String(s._id)),
        isBookmarked: bookmarkedIds.includes(String(s._id)),
      }
    }),
  )

  res.json({ sessions: sessionsWithCounts })
})

export const createSession = asyncHandler(async (req, res) => {
  await loadOwnedEvent(req.params.eventId, req.user)

  const overlap = await findOverlap(req.params.eventId, req.body.room, req.body.startTime, req.body.endTime)
  if (overlap) {
    throw new HttpError(409, `This overlaps with "${overlap.title}" already scheduled in ${req.body.room}`)
  }

  const session = await Session.create({ ...req.body, event: req.params.eventId })
  res.status(201).json({ session })
})

export const updateSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.sessionId)
  if (!session) throw new HttpError(404, 'Session not found')
  await loadOwnedEvent(session.event, req.user)

  const room = req.body.room ?? session.room
  const startTime = req.body.startTime ?? session.startTime
  const endTime = req.body.endTime ?? session.endTime

  const overlap = await findOverlap(session.event, room, startTime, endTime, session._id)
  if (overlap) {
    throw new HttpError(409, `This overlaps with "${overlap.title}" already scheduled in ${room}`)
  }

  const timeChanged =
    (req.body.startTime && new Date(req.body.startTime).getTime() !== session.startTime.getTime()) ||
    (req.body.endTime && new Date(req.body.endTime).getTime() !== session.endTime.getTime())
  const cancelled = req.body.status === 'cancelled' && session.status !== 'cancelled'

  Object.assign(session, req.body)
  await session.save()

  if (timeChanged || cancelled) {
    const registrations = await SessionRegistration.find({ session: session._id })
    await Promise.all(
      registrations.map((r) =>
        notify({
          recipient: r.attendee,
          type: cancelled ? 'session.cancelled' : 'session.rescheduled',
          title: cancelled ? `Session cancelled: ${session.title}` : `Session updated: ${session.title}`,
          message: cancelled
            ? 'This session has been cancelled by the organizer.'
            : 'The time for this session has changed — check your schedule.',
          relatedEntityType: 'Session',
          relatedEntityId: session._id,
        }),
      ),
    )
  }

  res.json({ session })
})

export const deleteSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.sessionId)
  if (!session) throw new HttpError(404, 'Session not found')
  await loadOwnedEvent(session.event, req.user)

  session.status = 'cancelled'
  await session.save()

  const registrations = await SessionRegistration.find({ session: session._id })
  await Promise.all(
    registrations.map((r) =>
      notify({
        recipient: r.attendee,
        type: 'session.cancelled',
        title: `Session cancelled: ${session.title}`,
        message: 'This session has been cancelled by the organizer.',
        relatedEntityType: 'Session',
        relatedEntityId: session._id,
      }),
    ),
  )

  res.json({ session })
})

export const registerForSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.sessionId)
  if (!session) throw new HttpError(404, 'Session not found')
  if (session.status !== 'scheduled') throw new HttpError(400, 'This session is not open for registration')

  const count = await SessionRegistration.countDocuments({ session: session._id })
  if (count >= session.capacity) throw new HttpError(400, 'This session is full')

  try {
    await SessionRegistration.create({ session: session._id, attendee: req.user._id })
  } catch (err) {
    if (err.code === 11000) throw new HttpError(409, 'You are already registered for this session')
    throw err
  }

  res.status(201).json({ registered: true })
})

export const unregisterFromSession = asyncHandler(async (req, res) => {
  await SessionRegistration.deleteOne({ session: req.params.sessionId, attendee: req.user._id })
  res.json({ registered: false })
})

export const bookmarkSession = asyncHandler(async (req, res) => {
  try {
    await Bookmark.create({ session: req.params.sessionId, user: req.user._id })
  } catch (err) {
    if (err.code !== 11000) throw err
  }
  res.status(201).json({ bookmarked: true })
})

export const unbookmarkSession = asyncHandler(async (req, res) => {
  await Bookmark.deleteOne({ session: req.params.sessionId, user: req.user._id })
  res.json({ bookmarked: false })
})

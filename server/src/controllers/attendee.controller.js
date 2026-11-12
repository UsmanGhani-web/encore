import SessionRegistration from '../models/SessionRegistration.js'
import Bookmark from '../models/Bookmark.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const mySchedule = asyncHandler(async (req, res) => {
  const [registrations, bookmarks] = await Promise.all([
    SessionRegistration.find({ attendee: req.user._id }).populate({
      path: 'session',
      populate: { path: 'event', select: 'title' },
    }),
    Bookmark.find({ user: req.user._id }).populate({
      path: 'session',
      populate: { path: 'event', select: 'title' },
    }),
  ])

  res.json({
    registeredSessions: registrations.map((r) => r.session).filter(Boolean),
    bookmarkedSessions: bookmarks.map((b) => b.session).filter(Boolean),
  })
})

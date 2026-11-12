import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'
import EventBookmark from '../models/EventBookmark.js'

export const toggleBookmark = asyncHandler(async (req, res) => {
  const { eventId } = req.params

  const existing = await EventBookmark.findOne({
    user: req.user._id,
    event: eventId,
  })

  if (existing) {
    await EventBookmark.deleteOne({ _id: existing._id })
    res.json({ bookmarked: false })
  } else {
    const bookmark = await EventBookmark.create({
      user: req.user._id,
      event: eventId,
    })
    res.status(201).json({ bookmarked: true, bookmark })
  }
})

export const isBookmarked = asyncHandler(async (req, res) => {
  const bookmark = await EventBookmark.findOne({
    user: req.user._id,
    event: req.params.eventId,
  })
  res.json({ bookmarked: Boolean(bookmark) })
})

export const listBookmarks = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query
  const skip = (Number(page) - 1) * Number(limit)

  const [bookmarks, total] = await Promise.all([
    EventBookmark.find({ user: req.user._id })
      .populate('event', 'title slug coverImage startDate endDate venue')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    EventBookmark.countDocuments({ user: req.user._id }),
  ])

  res.json({
    bookmarks,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  })
})

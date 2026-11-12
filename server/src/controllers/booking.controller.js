import mongoose from 'mongoose'
import Booking from '../models/Booking.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'

/**
 * GET /api/bookings/mine
 * Every booking (seat + booth) the current user owns, newest first,
 * plus a per-event `bothBooked` flag: true when the user holds at least
 * one CONFIRMED seat booking AND one CONFIRMED booth booking for the event.
 */
export const myBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('event', 'title startDate endDate coverImage status')
    .populate('seat', 'code category type section')
    .populate('seat.section', 'code name')
    .populate('booth', 'code category status')
    .sort({ createdAt: -1 })

  // Per-event rollup for the "Both booked" badge.
  const perEvent = new Map()
  for (const b of bookings) {
    if (b.state !== 'confirmed' || !b.event?._id) continue
    const key = String(b.event._id)
    const agg = perEvent.get(key) ?? { seat: false, booth: false }
    if (b.resource === 'seat') agg.seat = true
    if (b.resource === 'booth') agg.booth = true
    perEvent.set(key, agg)
  }

  const enriched = bookings.map((b) => {
    const agg = perEvent.get(String(b.event?._id))
    return {
      ...b.toObject(),
      bothBooked: Boolean(agg?.seat && agg?.booth),
    }
  })

  res.json({ bookings: enriched })
})

/** GET /api/bookings/:id — owner or admin only */
export const getBooking = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid booking id')
  const booking = await Booking.findById(req.params.id)
    .populate('event', 'title startDate endDate coverImage status')
    .populate('seat', 'code category type')
    .populate('booth', 'code category status')
  if (!booking) throw new HttpError(404, 'Booking not found')
  if (String(booking.user) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new HttpError(403, 'Not your booking')
  }
  res.json({ booking })
})

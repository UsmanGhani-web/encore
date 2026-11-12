import Booking from '../models/Booking.js'
import Payment from '../models/Payment.js'
import Seat from '../models/Seat.js'
import SeatHoldLock from '../models/SeatHoldLock.js'

export async function removeSeatHoldLock(eventId, ownerKey, seatId) {
  const lock = await SeatHoldLock.findOneAndUpdate(
    { event: eventId, ownerKey, $or: [{ seats: seatId }, { seat: seatId }] },
    { $pull: { seats: seatId } },
    { new: true },
  )
  if (!lock || lock.seats.length === 0) {
    if (lock) await SeatHoldLock.deleteOne({ _id: lock._id })
    else await SeatHoldLock.deleteOne({ event: eventId, ownerKey, seat: seatId })
  }
}

/** Release expired seat locks and fail their unfinished payment attempts. */
export async function expireVenueSeatHolds(now = new Date()) {
  const expiredBookings = await Booking.find({
    resource: 'seat',
    state: { $in: ['held', 'expired'] },
    holdUntil: { $lte: now },
  }).select('_id event seat').lean()

  const expiredBookingIds = expiredBookings.map((booking) => booking._id)
  const expiredSeatIds = expiredBookings.map((booking) => booking.seat).filter(Boolean)

  const [seatResult, bookingResult, paymentResult] = await Promise.all([
    Seat.updateMany(
      { status: 'pending', holdUntil: { $lte: now } },
      { $set: { status: 'available', holdUntil: null, holdBy: null, holdTokenHash: null } },
    ),
    Booking.updateMany(
      { _id: { $in: expiredBookingIds }, state: 'held', holdUntil: { $lte: now } },
      { $set: { state: 'expired' } },
    ),
    Payment.updateMany(
      { booking: { $in: expiredBookingIds }, status: 'pending' },
      { $set: { status: 'failed', description: 'Seat hold expired before payment completed' } },
    ),
  ])

  return {
    released: seatResult.modifiedCount,
    expiredBookings: bookingResult.modifiedCount,
    failedPayments: paymentResult.modifiedCount,
    expiredSeatIds,
  }
}

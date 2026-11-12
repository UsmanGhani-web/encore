import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  bookingFind: vi.fn(),
  bookingUpdate: vi.fn(),
  paymentUpdate: vi.fn(),
  seatUpdate: vi.fn(),
}))

vi.mock('../src/models/Booking.js', () => ({
  default: { find: mocks.bookingFind, updateMany: mocks.bookingUpdate },
}))
vi.mock('../src/models/Payment.js', () => ({ default: { updateMany: mocks.paymentUpdate } }))
vi.mock('../src/models/Seat.js', () => ({ default: { updateMany: mocks.seatUpdate } }))

import { expireVenueSeatHolds } from '../src/services/venueHoldService.js'

describe('expireVenueSeatHolds', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.bookingFind.mockReturnValue({
      select: () => ({ lean: async () => [{ _id: 'booking-1', seat: 'seat-1' }] }),
    })
    mocks.bookingUpdate.mockResolvedValue({ modifiedCount: 1 })
    mocks.paymentUpdate.mockResolvedValue({ modifiedCount: 1 })
    mocks.seatUpdate.mockResolvedValue({ modifiedCount: 1 })
  })

  it('releases seats, expires held bookings, and fails unpaid attempts at the server cutoff', async () => {
    const cutoff = new Date('2026-11-02T12:00:00.000Z')
    const result = await expireVenueSeatHolds(cutoff)

    expect(mocks.bookingFind).toHaveBeenCalledWith({
      resource: 'seat',
      state: { $in: ['held', 'expired'] },
      holdUntil: { $lte: cutoff },
    })
    expect(mocks.seatUpdate).toHaveBeenCalledWith(
      { status: 'pending', holdUntil: { $lte: cutoff } },
      { $set: { status: 'available', holdUntil: null, holdBy: null, holdTokenHash: null } },
    )
    expect(mocks.bookingUpdate).toHaveBeenCalledWith(
      { _id: { $in: ['booking-1'] }, state: 'held', holdUntil: { $lte: cutoff } },
      { $set: { state: 'expired' } },
    )
    expect(mocks.paymentUpdate).toHaveBeenCalledWith(
      { booking: { $in: ['booking-1'] }, status: 'pending' },
      { $set: { status: 'failed', description: 'Seat hold expired before payment completed' } },
    )
    expect(result).toMatchObject({ released: 1, expiredBookings: 1, failedPayments: 1 })
  })
})

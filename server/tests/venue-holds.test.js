import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import mongoose from 'mongoose'
import request from 'supertest'
import app from '../src/app.js'
import Event from '../src/models/Event.js'
import Seat from '../src/models/Seat.js'
import Booking from '../src/models/Booking.js'
import Payment from '../src/models/Payment.js'
import SeatHoldLock from '../src/models/SeatHoldLock.js'
import { expireVenueSeatHolds } from '../src/services/venueHoldService.js'
import { connectTestDb, cleanTestDb, disconnectTestDb } from './testDb.js'
import { registerUser } from './helpers.js'

beforeAll(connectTestDb)
afterEach(cleanTestDb)
afterAll(disconnectTestDb)

async function createPricedEvent(organizerId) {
  return Event.create({
    title: 'Venue Hold Test',
    slug: `venue-hold-${new mongoose.Types.ObjectId().toString()}`,
    startDate: new Date('2027-06-01T10:00:00Z'),
    endDate: new Date('2027-06-01T12:00:00Z'),
    organizer: organizerId,
    ticketPrice: 35,
  })
}

describe('venue seat holds', () => {
  it('creates a server-timed 10-minute hold and rejects another attendee', async () => {
    const first = await registerUser({ name: 'First Guest', email: 'hold-first@test.dev' })
    const second = await registerUser({ name: 'Second Guest', email: 'hold-second@test.dev' })
    const event = await createPricedEvent(first.user.id)
    const layoutResponse = await request(app).get(`/api/venue/${event._id}/layout`)
    expect(layoutResponse.status).toBe(200)
    const seat = layoutResponse.body.seats.find((item) => item.type === 'seat')

    const start = Date.now()
    const holdResponse = await request(app)
      .post(`/api/venue/${event._id}/hold`)
      .set('Authorization', `Bearer ${first.token}`)
      .send({ seatId: seat._id, holdMinutes: 1 })

    expect(holdResponse.status).toBe(200)
    expect(new Date(holdResponse.body.holdUntil).getTime() - start).toBeGreaterThan(599_000)

    const retry = await request(app)
      .post(`/api/venue/${event._id}/hold`)
      .set('Authorization', `Bearer ${first.token}`)
      .send({ seatId: seat._id, holdMinutes: 1 })
    expect(retry.body.bookingId).toBe(holdResponse.body.bookingId)
    expect(retry.body.holdUntil).toBe(holdResponse.body.holdUntil)

    const competingHold = await request(app)
      .post(`/api/venue/${event._id}/hold`)
      .set('Authorization', `Bearer ${second.token}`)
      .send({ seatId: seat._id })
    expect(competingHold.status).toBe(409)
  })

  it('lets a guest hold a seat before sign-in and claim it within the hold window', async () => {
    const attendee = await registerUser({ name: 'Guest Hold Owner', email: 'guest-hold-owner@test.dev' })
    const event = await createPricedEvent(attendee.user.id)
    const layoutResponse = await request(app).get(`/api/venue/${event._id}/layout`)
    const seat = layoutResponse.body.seats.find((item) => item.type === 'seat')
    const guestHoldToken = 'f'.repeat(64)

    const hold = await request(app)
      .post(`/api/venue/${event._id}/hold`)
      .send({ seatId: seat._id, guestHoldToken })
    expect(hold.status).toBe(200)
    expect(hold.body.guestHoldToken).not.toBe(guestHoldToken)
    const issuedGuestHoldToken = hold.body.guestHoldToken
    expect((await Booking.findById(hold.body.bookingId)).user).toBeNull()

    const restored = await request(app)
      .post(`/api/venue/${event._id}/guest-hold`)
      .send({ guestHoldToken: issuedGuestHoldToken })
    expect(restored.status).toBe(200)
    expect(restored.body.seat.code).toBe(seat.code)

    const claimed = await request(app)
      .post(`/api/venue/${event._id}/claim-hold`)
      .set('Authorization', `Bearer ${attendee.token}`)
      .send({ guestHoldToken: issuedGuestHoldToken })
    expect(claimed.status).toBe(200)
    expect(String((await Booking.findById(hold.body.bookingId)).user)).toBe(String(attendee.user.id))
  })

  it('lets a guest hold a seating sheet and transfers every held seat after sign-in', async () => {
    const attendee = await registerUser({ name: 'Guest Sheet Owner', email: 'guest-sheet-owner@test.dev' })
    const event = await createPricedEvent(attendee.user.id)
    const layoutResponse = await request(app).get(`/api/venue/${event._id}/layout`)
    const seats = layoutResponse.body.seats.filter((item) => item.type === 'seat').slice(0, 3)
    const guestHoldToken = 'b'.repeat(64)

    const hold = await request(app)
      .post(`/api/venue/${event._id}/hold-seats`)
      .send({ seatIds: seats.map((seat) => seat._id), guestHoldToken })
    expect(hold.status).toBe(200)
    expect(hold.body.bookingIds).toHaveLength(3)
    expect(hold.body.guestHoldToken).not.toBe(guestHoldToken)

    const claimed = await request(app)
      .post(`/api/venue/${event._id}/claim-hold`)
      .set('Authorization', `Bearer ${attendee.token}`)
      .send({ guestHoldToken: hold.body.guestHoldToken })
    expect(claimed.status).toBe(200)
    expect(claimed.body.bookingIds).toHaveLength(3)
    expect(await Booking.countDocuments({ _id: { $in: claimed.body.bookingIds }, user: attendee.user.id, state: 'held' })).toBe(3)
    expect(await Seat.countDocuments({ _id: { $in: seats.map((seat) => seat._id) }, holdBy: attendee.user.id, status: 'pending' })).toBe(3)
  })

  it('uses a database lock to prevent parallel holds by the same attendee', async () => {
    const attendee = await registerUser({ name: 'Parallel Hold Owner', email: 'parallel-hold-owner@test.dev' })
    const event = await createPricedEvent(attendee.user.id)
    const layoutResponse = await request(app).get(`/api/venue/${event._id}/layout`)
    const seats = layoutResponse.body.seats.filter((item) => item.type === 'seat').slice(0, 2)

    const results = await Promise.all(seats.map((seat) => request(app)
      .post(`/api/venue/${event._id}/hold`)
      .set('Authorization', `Bearer ${attendee.token}`)
      .send({ seatId: seat._id })))

    expect(results.map((result) => result.status).sort()).toEqual([200, 409])
    expect(await SeatHoldLock.countDocuments({ event: event._id, ownerKey: `user:${attendee.user.id}` })).toBe(1)
  })

  it('creates payable bookings for every seat in a sheet hold and fixes expiry at ten minutes', async () => {
    const attendee = await registerUser({ name: 'Sheet Hold Owner', email: 'sheet-hold-owner@test.dev' })
    const event = await createPricedEvent(attendee.user.id)
    const layoutResponse = await request(app).get(`/api/venue/${event._id}/layout`)
    const seats = layoutResponse.body.seats.filter((item) => item.type === 'seat').slice(0, 2)

    const invalidDuration = await request(app)
      .post(`/api/venue/${event._id}/hold-seats`)
      .set('Authorization', `Bearer ${attendee.token}`)
      .send({ seatIds: seats.map((seat) => seat._id), durationMinutes: 15 })
    expect(invalidDuration.status).toBe(400)

    const start = Date.now()
    const hold = await request(app)
      .post(`/api/venue/${event._id}/hold-seats`)
      .set('Authorization', `Bearer ${attendee.token}`)
      .send({ seatIds: seats.map((seat) => seat._id) })
    expect(hold.status).toBe(200)
    expect(hold.body.bookingIds).toHaveLength(2)
    expect(new Date(hold.body.holdUntil).getTime() - start).toBeGreaterThan(599_000)
    const bookings = await Booking.find({ _id: { $in: hold.body.bookingIds } })
    expect(bookings).toHaveLength(2)
    expect(bookings.every((booking) => booking.state === 'held' && booking.price === event.ticketPrice)).toBe(true)

    const paymentIntent = await request(app)
      .post('/api/payments/intent')
      .set('Authorization', `Bearer ${attendee.token}`)
      .send({ targetType: 'booking', targetId: hold.body.bookingIds[0], method: 'card' })
    expect(paymentIntent.status).toBe(201)
  })

  it('does not let a guest claim create a second active hold for the signed-in account', async () => {
    const attendee = await registerUser({ name: 'Claim Conflict Owner', email: 'claim-conflict-owner@test.dev' })
    const event = await createPricedEvent(attendee.user.id)
    const layoutResponse = await request(app).get(`/api/venue/${event._id}/layout`)
    const seats = layoutResponse.body.seats.filter((item) => item.type === 'seat').slice(0, 2)
    const guestHoldToken = 'a'.repeat(64)

    const guestHold = await request(app).post(`/api/venue/${event._id}/hold`).send({ seatId: seats[0]._id, guestHoldToken })
    const signedInHold = await request(app)
      .post(`/api/venue/${event._id}/hold`)
      .set('Authorization', `Bearer ${attendee.token}`)
      .send({ seatId: seats[1]._id })
    expect(guestHold.status).toBe(200)
    expect(signedInHold.status).toBe(200)

    const claimed = await request(app)
      .post(`/api/venue/${event._id}/claim-hold`)
      .set('Authorization', `Bearer ${attendee.token}`)
      .send({ guestHoldToken: guestHold.body.guestHoldToken })
    expect(claimed.status).toBe(409)
  })

  it('expires abandoned holds, fails pending payment, and rejects late payment', async () => {
    const attendee = await registerUser({ name: 'Hold Owner', email: 'hold-owner@test.dev' })
    const event = await createPricedEvent(attendee.user.id)
    const layoutResponse = await request(app).get(`/api/venue/${event._id}/layout`)
    const seat = layoutResponse.body.seats.find((item) => item.type === 'seat')
    const holdResponse = await request(app)
      .post(`/api/venue/${event._id}/hold`)
      .set('Authorization', `Bearer ${attendee.token}`)
      .send({ seatId: seat._id })
    const intentResponse = await request(app)
      .post('/api/payments/intent')
      .set('Authorization', `Bearer ${attendee.token}`)
      .send({ targetType: 'booking', targetId: holdResponse.body.bookingId, method: 'card' })

    expect(intentResponse.status).toBe(201)
    const expiredAt = new Date(Date.now() - 1000)
    await Promise.all([
      Booking.updateOne({ _id: holdResponse.body.bookingId }, { $set: { holdUntil: expiredAt } }),
      Seat.updateOne({ _id: seat._id }, { $set: { holdUntil: expiredAt } }),
    ])

    const cleanup = await expireVenueSeatHolds()
    expect(cleanup.expiredBookings).toBe(1)
    expect(cleanup.failedPayments).toBe(1)
    expect((await Seat.findById(seat._id)).status).toBe('available')
    expect((await Booking.findById(holdResponse.body.bookingId)).state).toBe('expired')
    expect((await Payment.findById(intentResponse.body.payment._id)).status).toBe('failed')

    const latePayment = await request(app)
      .post(`/api/payments/${intentResponse.body.payment._id}/pay`)
      .set('Authorization', `Bearer ${attendee.token}`)
      .send({ method: 'card' })
    expect(latePayment.status).toBe(409)
  })
})

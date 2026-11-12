import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import { connectTestDb, cleanTestDb, disconnectTestDb } from './testDb.js'
import { registerUser, createAdmin, approveOrganizer } from './helpers.js'

beforeAll(connectTestDb)
afterEach(cleanTestDb)
afterAll(disconnectTestDb)

async function makePublishedEvent(n) {
  const { token: organizerToken, user: organizer } = await registerUser({
    name: 'Avery',
    email: `sorg${n}@test.dev`,
    role: 'organizer',
  })
  const { token: adminToken } = await createAdmin({ email: `sadmin${n}@test.dev` })
  await approveOrganizer(adminToken, organizer.id)

  const eventRes = await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${organizerToken}`)
    .send({ title: `Session Expo ${n}`, startDate: '2027-04-01', endDate: '2027-04-03' })
  const eventId = eventRes.body.event._id
  await request(app).patch(`/api/events/${eventId}`).set('Authorization', `Bearer ${organizerToken}`).send({ status: 'published' })

  return { organizerToken, eventId }
}

describe('sessions', () => {
  it('rejects a session that overlaps another in the same room', async () => {
    const { organizerToken, eventId } = await makePublishedEvent(1)

    const first = await request(app)
      .post(`/api/events/${eventId}/sessions`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ title: 'Keynote', room: 'Main Hall', startTime: '2027-04-01T09:00:00Z', endTime: '2027-04-01T10:00:00Z' })
    expect(first.status).toBe(201)

    const overlapping = await request(app)
      .post(`/api/events/${eventId}/sessions`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ title: 'Workshop', room: 'Main Hall', startTime: '2027-04-01T09:30:00Z', endTime: '2027-04-01T10:30:00Z' })
    expect(overlapping.status).toBe(409)
  })

  it('allows a non-overlapping session in the same room', async () => {
    const { organizerToken, eventId } = await makePublishedEvent(2)

    await request(app)
      .post(`/api/events/${eventId}/sessions`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ title: 'Keynote', room: 'Main Hall', startTime: '2027-04-01T09:00:00Z', endTime: '2027-04-01T10:00:00Z' })

    const res = await request(app)
      .post(`/api/events/${eventId}/sessions`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ title: 'Panel', room: 'Main Hall', startTime: '2027-04-01T10:00:00Z', endTime: '2027-04-01T11:00:00Z' })
    expect(res.status).toBe(201)
  })

  it('enforces session capacity for attendee registration', async () => {
    const { organizerToken, eventId } = await makePublishedEvent(3)

    const sessionRes = await request(app)
      .post(`/api/events/${eventId}/sessions`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ title: 'Tiny Workshop', room: 'Studio', capacity: 1, startTime: '2027-04-01T09:00:00Z', endTime: '2027-04-01T10:00:00Z' })
    const sessionId = sessionRes.body.session._id

    const { token: attendeeA } = await registerUser({ name: 'Attendee A', email: 'satt1@test.dev', role: 'attendee' })
    const { token: attendeeB } = await registerUser({ name: 'Attendee B', email: 'satt2@test.dev', role: 'attendee' })

    const regA = await request(app).post(`/api/events/${eventId}/sessions/${sessionId}/register`).set('Authorization', `Bearer ${attendeeA}`)
    expect(regA.status).toBe(201)

    const regB = await request(app).post(`/api/events/${eventId}/sessions/${sessionId}/register`).set('Authorization', `Bearer ${attendeeB}`)
    expect(regB.status).toBe(400)
  })
})

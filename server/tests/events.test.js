import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import { connectTestDb, cleanTestDb, disconnectTestDb } from './testDb.js'
import { registerUser, createAdmin, approveOrganizer } from './helpers.js'

beforeAll(connectTestDb)
afterEach(cleanTestDb)
afterAll(disconnectTestDb)

const futureEvent = {
  title: 'Future Tech Expo',
  startDate: '2027-01-10',
  endDate: '2027-01-12',
}

describe('events', () => {
  it('blocks event creation until the organizer is approved', async () => {
    const { token } = await registerUser({ name: 'Avery', email: 'avery1@test.dev', role: 'organizer' })
    const res = await request(app).post('/api/events').set('Authorization', `Bearer ${token}`).send(futureEvent)
    expect(res.status).toBe(403)
  })

  it('allows event creation once an admin approves the organizer', async () => {
    const { token, user } = await registerUser({ name: 'Avery', email: 'avery2@test.dev', role: 'organizer' })
    const { token: adminToken } = await createAdmin({ email: 'admin2@test.dev' })

    await approveOrganizer(adminToken, user.id)

    const res = await request(app).post('/api/events').set('Authorization', `Bearer ${token}`).send(futureEvent)
    expect(res.status).toBe(201)
    expect(res.body.event.status).toBe('draft')
  })

  it('only lists published events publicly', async () => {
    const { token, user } = await registerUser({ name: 'Avery', email: 'avery3@test.dev', role: 'organizer' })
    const { token: adminToken } = await createAdmin({ email: 'admin3@test.dev' })
    await approveOrganizer(adminToken, user.id)

    const created = await request(app).post('/api/events').set('Authorization', `Bearer ${token}`).send(futureEvent)
    const eventId = created.body.event._id

    const beforePublish = await request(app).get('/api/events')
    expect(beforePublish.body.events.find((e) => e._id === eventId)).toBeUndefined()

    await request(app).patch(`/api/events/${eventId}`).set('Authorization', `Bearer ${token}`).send({ status: 'published' })

    const afterPublish = await request(app).get('/api/events')
    expect(afterPublish.body.events.find((e) => e._id === eventId)).toBeTruthy()
  })

  it('rejects an end date before the start date', async () => {
    const { token, user } = await registerUser({ name: 'Avery', email: 'avery4@test.dev', role: 'organizer' })
    const { token: adminToken } = await createAdmin({ email: 'admin4@test.dev' })
    await approveOrganizer(adminToken, user.id)

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Backwards Event', startDate: '2027-02-10', endDate: '2027-02-01' })
    expect(res.status).toBe(400)
  })
})

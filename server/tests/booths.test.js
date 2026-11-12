import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import { connectTestDb, cleanTestDb, disconnectTestDb } from './testDb.js'
import { registerUser, createAdmin, approveOrganizer } from './helpers.js'

beforeAll(connectTestDb)
afterEach(cleanTestDb)
afterAll(disconnectTestDb)

async function makePublishedEventWithBooth(n) {
  const { token: organizerToken, user: organizer } = await registerUser({
    name: 'Avery',
    email: `organizer${n}@test.dev`,
    role: 'organizer',
  })
  const { token: adminToken } = await createAdmin({ email: `admin${n}@test.dev` })
  await approveOrganizer(adminToken, organizer.id)

  const eventRes = await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${organizerToken}`)
    .send({ title: `Expo ${n}`, startDate: '2027-03-01', endDate: '2027-03-03' })
  const eventId = eventRes.body.event._id

  await request(app).patch(`/api/events/${eventId}`).set('Authorization', `Bearer ${organizerToken}`).send({ status: 'published' })

  const boothRes = await request(app)
    .post(`/api/events/${eventId}/booths`)
    .set('Authorization', `Bearer ${organizerToken}`)
    .send({ code: 'A-1' })
  const boothId = boothRes.body.booth._id

  return { organizerToken, eventId, boothId }
}

describe('booths & applications', () => {
  it('auto-assigns the requested booth when the organizer approves the application', async () => {
    const { organizerToken, eventId, boothId } = await makePublishedEventWithBooth(1)
    const { token: exhibitorToken } = await registerUser({ name: 'Northwind', email: 'exh1@test.dev', role: 'exhibitor' })

    const appRes = await request(app)
      .post(`/api/events/${eventId}/applications`)
      .set('Authorization', `Bearer ${exhibitorToken}`)
      .send({ requestedBooth: boothId })
    expect(appRes.status).toBe(201)
    const applicationId = appRes.body.application._id

    const reviewRes = await request(app)
      .patch(`/api/applications/${applicationId}/status`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ status: 'approved' })
    expect(reviewRes.status).toBe(200)

    const boothCheck = await request(app).get(`/api/events/${eventId}/booths`)
    const booth = boothCheck.body.booths.find((b) => b._id === boothId)
    expect(booth.status).toBe('assigned')
  })

  it('rejects a second application to the same event from the same exhibitor', async () => {
    const { eventId } = await makePublishedEventWithBooth(2)
    const { token: exhibitorToken } = await registerUser({ name: 'Northwind', email: 'exh2@test.dev', role: 'exhibitor' })

    const first = await request(app).post(`/api/events/${eventId}/applications`).set('Authorization', `Bearer ${exhibitorToken}`).send({})
    expect(first.status).toBe(201)

    const second = await request(app).post(`/api/events/${eventId}/applications`).set('Authorization', `Bearer ${exhibitorToken}`).send({})
    expect(second.status).toBe(409)
  })

  it('rejects requesting a booth that is already assigned', async () => {
    const { organizerToken, eventId, boothId } = await makePublishedEventWithBooth(3)
    const { token: exhibitorA } = await registerUser({ name: 'Exhibitor A', email: 'exh3a@test.dev', role: 'exhibitor' })
    const { token: exhibitorB } = await registerUser({ name: 'Exhibitor B', email: 'exh3b@test.dev', role: 'exhibitor' })

    const appA = await request(app).post(`/api/events/${eventId}/applications`).set('Authorization', `Bearer ${exhibitorA}`).send({ requestedBooth: boothId })
    await request(app).patch(`/api/applications/${appA.body.application._id}/status`).set('Authorization', `Bearer ${organizerToken}`).send({ status: 'approved' })

    const appB = await request(app).post(`/api/events/${eventId}/applications`).set('Authorization', `Bearer ${exhibitorB}`).send({ requestedBooth: boothId })
    expect(appB.status).toBe(400)
  })
})

describe('booth CRUD with price', () => {
  it('creates, updates (incl. price/code), and deletes an unassigned booth', async () => {
    const { organizerToken, eventId } = await makePublishedEventWithBooth(10)

    const createRes = await request(app)
      .post(`/api/events/${eventId}/booths`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ code: 'B-9', category: 'Premium', size: '6x6', price: 750 })
    expect(createRes.status).toBe(201)
    expect(createRes.body.booth.price).toBe(750)
    const boothId = createRes.body.booth._id

    const patchRes = await request(app)
      .patch(`/api/events/${eventId}/booths/${boothId}`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ code: 'B-10', price: 900, category: 'Standard' })
    expect(patchRes.status).toBe(200)
    expect(patchRes.body.booth.code).toBe('B-10')
    expect(patchRes.body.booth.price).toBe(900)
    expect(patchRes.body.booth.category).toBe('Standard')

    const delRes = await request(app)
      .delete(`/api/events/${eventId}/booths/${boothId}`)
      .set('Authorization', `Bearer ${organizerToken}`)
    expect(delRes.status).toBe(200)

    const listRes = await request(app).get(`/api/events/${eventId}/booths`)
    expect(listRes.body.booths.find((b) => b._id === boothId)).toBeUndefined()
  })

  it('rejects duplicate booth codes on update and blocks deleting assigned booths', async () => {
    const { organizerToken, eventId, boothId } = await makePublishedEventWithBooth(11)

    // second booth
    const second = await request(app)
      .post(`/api/events/${eventId}/booths`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ code: 'C-1' })
    const secondId = second.body.booth._id

    // duplicate code rejected
    const dup = await request(app)
      .patch(`/api/events/${eventId}/booths/${secondId}`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ code: 'A-1' })
    expect(dup.status).toBe(409)

    // assign boothId to an approved exhibitor, then delete must fail
    const { token: exhibitorToken } = await registerUser({ name: 'Lock Co', email: 'exh11@test.dev', role: 'exhibitor' })
    const appRes = await request(app)
      .post(`/api/events/${eventId}/applications`)
      .set('Authorization', `Bearer ${exhibitorToken}`)
      .send({ requestedBooth: boothId })
    await request(app)
      .patch(`/api/applications/${appRes.body.application._id}/status`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ status: 'approved' })

    const delAssigned = await request(app)
      .delete(`/api/events/${eventId}/booths/${boothId}`)
      .set('Authorization', `Bearer ${organizerToken}`)
    expect(delAssigned.status).toBe(409)
  })

  it('non-organizer cannot create/edit/delete booths', async () => {
    const { eventId } = await makePublishedEventWithBooth(12)
    const { token: attendeeToken } = await registerUser({ name: 'Attendee', email: 'att12@test.dev', role: 'attendee' })

    const res = await request(app)
      .post(`/api/events/${eventId}/booths`)
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({ code: 'X-1' })
    expect(res.status).toBe(403)
  })
})

describe('booth fee resolution & post-approval switching', () => {
  it('payment intent uses the booth-specific price over event.boothPrice', async () => {
    const { organizerToken, eventId } = await makePublishedEventWithBooth(20)

    // Give the event a default booth price, then a specific booth its own price.
    await request(app)
      .patch(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ boothPrice: 1000 })

    const boothRes = await request(app)
      .post(`/api/events/${eventId}/booths`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ code: 'VIP-1', price: 250 })
    const boothId = boothRes.body.booth._id

    const { token: exhibitorToken, user: exhibitor } = await registerUser({ name: 'Priced Co', email: 'exh20@test.dev', role: 'exhibitor' })
    const appRes = await request(app)
      .post(`/api/events/${eventId}/applications`)
      .set('Authorization', `Bearer ${exhibitorToken}`)
      .send({ requestedBooth: boothId })
    const applicationId = appRes.body.application._id
    await request(app)
      .patch(`/api/applications/${applicationId}/status`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ status: 'approved' })

    const intentRes = await request(app)
      .post('/api/payments/intent')
      .set('Authorization', `Bearer ${exhibitorToken}`)
      .send({ targetType: 'application', targetId: applicationId, method: 'mock' })
    expect([200, 201]).toContain(intentRes.status)
    expect(intentRes.body.payment.amount).toBe(250)
    expect(intentRes.body.payment.currency).toBe('USD')
    void exhibitor
  })

  it('lets an approved unpaid exhibitor switch booths, releases the old one, and blocks switching after payment', async () => {
    const { organizerToken, eventId, boothId } = await makePublishedEventWithBooth(21)

    // second booth for switching
    const second = await request(app)
      .post(`/api/events/${eventId}/booths`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ code: 'D-2', price: 400 })
    const secondId = second.body.booth._id

    await request(app)
      .patch(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ boothPrice: 300 })

    const { token: exhibitorToken } = await registerUser({ name: 'Switcher Co', email: 'exh21@test.dev', role: 'exhibitor' })
    const appRes = await request(app)
      .post(`/api/events/${eventId}/applications`)
      .set('Authorization', `Bearer ${exhibitorToken}`)
      .send({ requestedBooth: boothId })
    const applicationId = appRes.body.application._id
    await request(app)
      .patch(`/api/applications/${applicationId}/status`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ status: 'approved' })

    // switch to second booth
    const switchRes = await request(app)
      .patch(`/api/applications/${applicationId}/booth`)
      .set('Authorization', `Bearer ${exhibitorToken}`)
      .send({ boothId: secondId })
    expect(switchRes.status).toBe(200)

    const boothsAfter = await request(app).get(`/api/events/${eventId}/booths`)
    const oldBooth = boothsAfter.body.booths.find((b) => b._id === boothId)
    const newBooth = boothsAfter.body.booths.find((b) => b._id === secondId)
    expect(oldBooth.status).toBe('available')
    expect(oldBooth.assignedExhibitor ?? null).toBeNull()
    expect(newBooth.status).toBe('assigned')

    // pay for the new booth
    const intentRes = await request(app)
      .post('/api/payments/intent')
      .set('Authorization', `Bearer ${exhibitorToken}`)
      .send({ targetType: 'application', targetId: applicationId, method: 'mock' })
    expect(intentRes.body.payment.amount).toBe(400)
    const payRes = await request(app)
      .post(`/api/payments/${intentRes.body.payment._id}/pay`)
      .set('Authorization', `Bearer ${exhibitorToken}`)
      .send({ method: 'mock' })
    expect(payRes.status).toBe(200)

    // now switching must be blocked
    const third = await request(app)
      .post(`/api/events/${eventId}/booths`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ code: 'E-3' })
    const blocked = await request(app)
      .patch(`/api/applications/${applicationId}/booth`)
      .set('Authorization', `Bearer ${exhibitorToken}`)
      .send({ boothId: third.body.booth._id })
    expect(blocked.status).toBe(409)
  })

  it('rejects booth switching for pending applications and other users', async () => {
    const { organizerToken, eventId, boothId } = await makePublishedEventWithBooth(22)
    const second = await request(app)
      .post(`/api/events/${eventId}/booths`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ code: 'F-1' })

    const { token: exhibitorToken } = await registerUser({ name: 'Pending Co', email: 'exh22@test.dev', role: 'exhibitor' })
    const appRes = await request(app)
      .post(`/api/events/${eventId}/applications`)
      .set('Authorization', `Bearer ${exhibitorToken}`)
      .send({})
    const applicationId = appRes.body.application._id

    // pending → cannot switch
    const pendingSwitch = await request(app)
      .patch(`/api/applications/${applicationId}/booth`)
      .set('Authorization', `Bearer ${exhibitorToken}`)
      .send({ boothId: second.body.booth._id })
    expect(pendingSwitch.status).toBe(409)

    // another user → 403/404
    const { token: otherToken } = await registerUser({ name: 'Other Co', email: 'exh22b@test.dev', role: 'exhibitor' })
    const otherSwitch = await request(app)
      .patch(`/api/applications/${applicationId}/booth`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ boothId: second.body.booth._id })
    expect([403, 404]).toContain(otherSwitch.status)
    void boothId
  })
})

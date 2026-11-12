import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import { connectTestDb, cleanTestDb, disconnectTestDb } from './testDb.js'
import { registerUser } from './helpers.js'

beforeAll(connectTestDb)
afterEach(cleanTestDb)
afterAll(disconnectTestDb)

describe('auth', () => {
  it('registers an attendee and returns a token', async () => {
    const { token, user } = await registerUser({ name: 'Maya', email: 'maya@test.dev', role: 'attendee' })
    expect(token).toBeTruthy()
    expect(user.role).toBe('attendee')
    expect(user).not.toHaveProperty('passwordHash')
  })

  it('rejects public registration with role=admin', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Hacker', email: 'hacker@test.dev', password: 'Password123', role: 'admin' })
    expect(res.status).toBe(400)
  })

  it('rejects duplicate email registration', async () => {
    await registerUser({ name: 'Maya', email: 'dupe@test.dev', role: 'attendee' })
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Maya 2', email: 'dupe@test.dev', password: 'Password123', role: 'attendee' })
    expect(res.status).toBe(409)
  })

  it('logs in with correct credentials — returns requiresOTP=true, rejects wrong password', async () => {
    await registerUser({ name: 'Maya', email: 'login@test.dev', role: 'attendee' })

    // Login now requires OTP — returns 200 with requiresOTP flag
    const good = await request(app).post('/api/auth/login').send({ email: 'login@test.dev', password: 'Password123' })
    expect(good.status).toBe(200)
    expect(good.body.requiresOTP).toBe(true)
    expect(good.body.userId).toBeTruthy()

    const bad = await request(app).post('/api/auth/login').send({ email: 'login@test.dev', password: 'WrongPass1' })
    expect(bad.status).toBe(401)
  })

  it('creates a pending exhibitor profile alongside an exhibitor account', async () => {
    const { token } = await registerUser({ name: 'Northwind', email: 'nw@test.dev', role: 'exhibitor', companyName: 'Northwind Robotics' })
    const res = await request(app).get('/api/exhibitors/me').set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.body.profile.companyName).toBe('Northwind Robotics')
  })

  it('new organizer accounts start as organizerStatus=pending', async () => {
    const { user } = await registerUser({ name: 'Avery', email: 'avery@test.dev', role: 'organizer' })
    expect(user.organizerStatus).toBe('pending')
  })
})

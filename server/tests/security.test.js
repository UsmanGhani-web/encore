import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import User from '../src/models/User.js'
import Notification from '../src/models/Notification.js'
import { connectTestDb, cleanTestDb, disconnectTestDb } from './testDb.js'
import { registerUser, createAdmin } from './helpers.js'
import jwt from 'jsonwebtoken'
import { JWT_SECRET, JWT_EXPIRES_IN } from '../src/config/jwt.js'
import { issueRefreshToken } from '../src/services/refreshToken.js'
import { setRefreshCookie } from '../src/utils/cookies.js'

beforeAll(connectTestDb)
afterEach(cleanTestDb)
afterAll(disconnectTestDb)

/** Helper: mint a JWT + refresh cookie directly for a user (bypasses OTP for tests) */
async function loginDirect(agent, user) {
  const token = jwt.sign({ sub: user._id.toString(), role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
  const { raw, maxAgeMs } = await issueRefreshToken(user._id)
  // We need to return the token and set a cookie on a fake response — instead
  // just use the token directly and test refresh via raw cookie manipulation.
  return { token, rawRefresh: raw, maxAgeMs }
}

describe('security — authentication & authorization boundaries', () => {
  it('rejects an unauthenticated request to a protected route', async () => {
    const res = await request(app).get('/api/auth/me')
    expect(res.status).toBe(401)
  })

  it('rejects a non-admin from an admin-only route even with a valid token', async () => {
    const { token } = await registerUser({ name: 'Rita', email: 'rita@test.dev', role: 'attendee' })
    const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(403)
  })

  it('does not let a forged/expired/garbage token authenticate', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer not.a.real.token')
    expect(res.status).toBe(401)
  })

  it('rejects a tampered token signed with the wrong secret', async () => {
    const jwtLib = (await import('jsonwebtoken')).default
    const forged = jwtLib.sign({ sub: '64b000000000000000000000', role: 'admin' }, 'wrong-secret')
    const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${forged}`)
    expect(res.status).toBe(401)
  })

  it('cannot gain Admin by posting role=admin during registration', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Eve', email: 'eve@test.dev', password: 'Password123', role: 'admin' })
    expect(res.status).toBe(400)
  })

  it('a user cannot read or mutate another user\u2019s notification by guessing its id', async () => {
    const a = await registerUser({ name: 'Alice', email: 'alice@test.dev', role: 'attendee' })
    const b = await registerUser({ name: 'Bob', email: 'bob@test.dev', role: 'attendee' })

    const aId = (await User.findOne({ email: 'alice@test.dev' }))._id
    const note = await Notification.create({ recipient: aId, type: 'info', title: 'Private note', message: 'secret' })

    // Bob presents Alice's notification id but his own token — no data returned.
    const res = await request(app)
      .patch(`/api/notifications/${note._id}/read`)
      .set('Authorization', `Bearer ${b.token}`)
    expect(res.status).toBe(200)
    expect(res.body.notification).toBeNull()

    // Alice's record is untouched.
    const after = await Notification.findById(note._id)
    expect(after.readAt).toBeNull()
  })
})

describe('security — input validation', () => {
  it('fails safely on an invalid login payload', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'not-an-email' })
    expect(res.status).toBe(400)
    expect(res.body.error.message).toBe('Validation failed')
  })

  it('rejects an over-long JSON body without crashing', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'x'.repeat(2000), email: 'big@test.dev', password: 'Password123', role: 'attendee' })
    expect(res.status).toBe(400)
  })
})

describe('security — refresh token lifecycle', () => {
  it('issues an httpOnly refresh cookie and rotates it on /refresh', async () => {
    // Create user directly and issue refresh token without OTP flow
    await registerUser({ name: 'Rot', email: 'rot@test.dev', role: 'attendee' })
    const user = await User.findOne({ email: 'rot@test.dev' })
    const { rawRefresh } = await loginDirect(null, user)

    const refresh1 = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', `encore_rt=${rawRefresh}`)
    expect(refresh1.status).toBe(200)
    expect(refresh1.body.token).toBeTruthy()

    // Check cookie header was set
    const setCookie = refresh1.headers['set-cookie']?.join(';') ?? ''
    expect(setCookie).toContain('encore_rt=')
    expect(setCookie.toLowerCase()).toContain('httponly')
  })

  it('rejects reuse of an already-rotated refresh token', async () => {
    await registerUser({ name: 'Rey', email: 'rey@test.dev', role: 'attendee' })
    const user = await User.findOne({ email: 'rey@test.dev' })
    const { rawRefresh } = await loginDirect(null, user)

    // First exchange (rotation) succeeds and marks the token as used.
    const first = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', `encore_rt=${rawRefresh}`)
    expect(first.status).toBe(200)

    // Replaying the SAME token (as a thief would) is detected and rejected.
    const replay = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', `encore_rt=${rawRefresh}`)
    expect(replay.status).toBe(204)
  })

  it('rejects /refresh when no cookie is present', async () => {
    const res = await request(app).post('/api/auth/refresh')
    expect(res.status).toBe(204)
  })

  it('logout clears the cookie and revokes the session', async () => {
    await registerUser({ name: 'Lou', email: 'lou@test.dev', role: 'attendee' })
    const user = await User.findOne({ email: 'lou@test.dev' })
    const { token, rawRefresh } = await loginDirect(null, user)

    const out = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`)
      .set('Cookie', `encore_rt=${rawRefresh}`)
    expect(out.status).toBe(200)

    // After logout the same cookie can no longer refresh (204 = no session).
    const after = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', `encore_rt=${rawRefresh}`)
    expect(after.status).toBe(204)
  })
})

describe('security — health & headers', () => {
  it('exposes a health endpoint', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('ok')
  })

  it('sets security headers including a restrictive CSP', async () => {
    const res = await request(app).get('/api/health')
    expect(res.headers['x-content-type-options']).toBe('nosniff')
    expect(res.headers['content-security-policy']).toContain("default-src 'none'")
    expect(res.headers['x-request-id']).toBeTruthy()
  })

  it('does not grant CORS headers to an untrusted origin', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'https://evil.example')
    expect(res.headers['access-control-allow-origin']).toBeUndefined()
  })
})

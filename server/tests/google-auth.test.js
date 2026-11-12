import { describe, it, expect, beforeAll, afterEach, afterAll, vi } from 'vitest'
import request from 'supertest'
import { connectTestDb, cleanTestDb, disconnectTestDb } from './testDb.js'

// env.js is evaluated at import time, so the OAuth env vars must be set before
// app.js (and its transitive config imports) are loaded. dotenv does not
// override already-set process.env values, so this wins over server/.env.
process.env.GOOGLE_CLIENT_ID = 'test-google-client-id'
process.env.GOOGLE_CLIENT_SECRET = 'test-google-secret'
process.env.PUBLIC_API_URL = 'http://localhost:4000'
process.env.CLIENT_URL = 'http://localhost:5173'

let app
let User
let ExhibitorProfile

const GOOGLE_PROFILE = {
  sub: 'google-sub-123',
  email: 'guser@test.dev',
  name: 'Google User',
  picture: 'https://example.com/pic.png',
  email_verified: true,
}

function mockGoogleFetch(profile = GOOGLE_PROFILE) {
  return vi.fn(async (url) => {
    const u = String(url)
    if (u === 'https://oauth2.googleapis.com/token') {
      return new Response(JSON.stringify({ access_token: 'ya29.test' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    if (u === 'https://www.googleapis.com/oauth2/v3/userinfo') {
      return new Response(JSON.stringify(profile), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    throw new Error(`unexpected fetch: ${u}`)
  })
}

function cookieValue(setCookie, name) {
  const header = setCookie.find((c) => c.startsWith(`${name}=`))
  return header ? header.slice(name.length + 1).split(';')[0] : null
}

function cookieHeader(setCookie, names) {
  return names.map((n) => `${n}=${cookieValue(setCookie, n)}`).join('; ')
}

async function startGoogleAuth(query = '') {
  const res = await request(app).get(`/api/auth/google${query}`)
  expect(res.status).toBe(302)
  const location = new URL(res.headers.location)
  expect(location.origin + location.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth')
  return { res, state: location.searchParams.get('state') }
}

beforeAll(async () => {
  ;({ default: app } = await import('../src/app.js'))
  ;({ default: User } = await import('../src/models/User.js'))
  ;({ default: ExhibitorProfile } = await import('../src/models/ExhibitorProfile.js'))
  await connectTestDb()
})

afterEach(async () => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  await cleanTestDb()
})

afterAll(disconnectTestDb)

describe('google oauth', () => {
  it('reports enabled config', async () => {
    const res = await request(app).get('/api/auth/google/config')
    expect(res.status).toBe(200)
    expect(res.body.enabled).toBe(true)
  })

  it('rejects callback with a mismatched state', async () => {
    await startGoogleAuth()
    const res = await request(app)
      .get('/api/auth/google/callback')
      .query({ code: 'abc', state: 'wrong-state' })
      .set('Cookie', 'google_oauth_state=some-other-state')
    expect(res.status).toBe(302)
    expect(res.headers.location).toContain('/login?oauthError=state')
  })

  it('creates a user, sets a session cookie, and refresh yields a token', async () => {
    vi.stubGlobal('fetch', mockGoogleFetch())

    const { res: start, state } = await startGoogleAuth('?role=exhibitor&returnTo=/exhibitor')
    expect(state).toBeTruthy()

    const cookies = start.headers['set-cookie']
    expect(cookieValue(cookies, 'google_oauth_state')).toBe(state)
    expect(cookieValue(cookies, 'google_oauth_role')).toBe('exhibitor')

    const cb = await request(app)
      .get('/api/auth/google/callback')
      .query({ code: 'auth-code', state })
      .set(
        'Cookie',
        cookieHeader(cookies, ['google_oauth_state', 'google_oauth_return', 'google_oauth_role']),
      )

    expect(cb.status).toBe(302)
    expect(cb.headers.location).toContain('http://localhost:5173/auth/google/callback')
    expect(cb.headers.location).toContain('returnTo=%2Fexhibitor')
    expect(cb.headers.location).toContain('token=')

    const rt = cookieValue(cb.headers['set-cookie'], 'encore_rt')
    expect(rt).toBeTruthy()
    // Host-only cookie: no Domain attribute may be present.
    const rtHeader = cb.headers['set-cookie'].find((c) => c.startsWith('encore_rt='))
    expect(rtHeader).not.toMatch(/domain=/i)

    const user = await User.findOne({ email: 'guser@test.dev' })
    expect(user).toBeTruthy()
    expect(user.googleId).toBe('google-sub-123')
    expect(user.role).toBe('exhibitor')
    expect(await ExhibitorProfile.exists({ user: user._id })).toBeTruthy()

    const refresh = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', `encore_rt=${rt}`)
    expect(refresh.status).toBe(200)
    expect(refresh.body.token).toBeTruthy()
    expect(refresh.body.user.email).toBe('guser@test.dev')
    expect(refresh.body.user).not.toHaveProperty('passwordHash')
  })

  it('links Google to an existing account with the same email', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Local User', email: 'link@test.dev', password: 'Password123', role: 'attendee' })

    vi.stubGlobal('fetch', mockGoogleFetch({ ...GOOGLE_PROFILE, email: 'link@test.dev', sub: 'google-sub-999' }))
    const { state } = await startGoogleAuth()

    const cb = await request(app)
      .get('/api/auth/google/callback')
      .query({ code: 'auth-code', state })
      .set('Cookie', `google_oauth_state=${state}; google_oauth_role=attendee`)

    expect(cb.status).toBe(302)
    expect(cb.headers.location).toContain('http://localhost:5173/auth/google/callback')
    expect(cb.headers.location).toContain('token=')

    const user = await User.findOne({ email: 'link@test.dev' })
    expect(user.googleId).toBe('google-sub-999')
  })

  it('redirects to login when Google returns an error', async () => {
    const res = await request(app).get('/api/auth/google/callback').query({ error: 'access_denied' })
    expect(res.status).toBe(302)
    expect(res.headers.location).toContain('/login?oauthError=cancelled')
  })

  it('redirects to login when the email is unverified', async () => {
    vi.stubGlobal(
      'fetch',
      mockGoogleFetch({ ...GOOGLE_PROFILE, email: 'unverified@test.dev', email_verified: false }),
    )
    const { state } = await startGoogleAuth()

    const cb = await request(app)
      .get('/api/auth/google/callback')
      .query({ code: 'auth-code', state })
      .set('Cookie', `google_oauth_state=${state}; google_oauth_role=attendee`)

    expect(cb.status).toBe(302)
    expect(cb.headers.location).toContain('/login?oauthError=unverified')
    expect(await User.findOne({ email: 'unverified@test.dev' })).toBeNull()
  })
})

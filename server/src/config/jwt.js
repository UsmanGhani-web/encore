import { env } from './env.js'

export const JWT_SECRET = env.jwtSecret
// Short-lived access token: valid long enough for a page load + a few API calls,
// short enough that a leaked token has a small blast radius. Refresh is handled
// by an opaque rotating token stored server-side (see services/refreshToken.js).
export const JWT_EXPIRES_IN = env.accessTokenTtl
export const REFRESH_TOKEN_TTL = env.refreshTokenTtl


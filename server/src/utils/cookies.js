import { env } from '../config/env.js'

// Name of the httpOnly cookie carrying the refresh token. It is never readable
// from JS, so it cannot be stolen by an XSS payload the way localStorage can.
export const REFRESH_COOKIE = 'encore_rt'

// Serialises and sets the refresh cookie.
//  - httpOnly: not accessible to client-side JavaScript.
//  - secure: only sent over HTTPS (disabled in dev for localhost).
//  - sameSite: 'lax' in dev, 'none' in production for cross-domain auth (Cloudflare Pages + Railway)
//  - path='/': sent to all routes so refresh works from any page.
// No Domain attribute: the cookie stays host-only, bound to the exact API host
// that issued it. An explicit Domain breaks whenever the API and client hosts
// differ, and browsers inconsistently reject Domain=localhost in development.
export function setRefreshCookie(res, raw, maxAgeMs) {
  res.cookie(REFRESH_COOKIE, raw, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
    maxAge: maxAgeMs,
  })
}

export function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
  })
}

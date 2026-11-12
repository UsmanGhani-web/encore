import crypto from 'node:crypto'
import RefreshToken from '../models/RefreshToken.js'
import { REFRESH_TOKEN_TTL } from '../config/jwt.js'

function parseTtlToMs(ttl) {
  const m = /^(\d+)([smhd])$/.exec(String(ttl))
  if (!m) return 7 * 24 * 60 * 60 * 1000
  const n = Number(m[1])
  const unit = { s: 1000, m: 60000, h: 3600000, d: 86400000 }[m[2]]
  return n * unit
}

const REFRESH_TTL_MS = parseTtlToMs(REFRESH_TOKEN_TTL)

function hashToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex')
}

// Issues a brand-new refresh-token family for a user. Returns the raw token
// (shown to the client exactly once) — only its hash is persisted.
export async function issueRefreshToken(userId) {
  const raw = crypto.randomBytes(48).toString('base64url')
  const family = crypto.randomUUID()
  await RefreshToken.create({
    user: userId,
    family,
    tokenHash: hashToken(raw),
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
  })
  return { raw, maxAgeMs: REFRESH_TTL_MS }
}

// Exchanges a raw refresh token for a fresh one (rotation). Detects replay of
// an already-rotated token and revokes the whole family as a precaution.
export async function rotateRefreshToken(raw) {
  const doc = await RefreshToken.findOne({ tokenHash: hashToken(raw) })
  if (!doc) return { error: 'invalid' }
  if (doc.revokedAt) return { error: 'revoked' }
  if (doc.expiresAt.getTime() < Date.now()) return { error: 'expired' }

  if (doc.rotatedAt) {
    // Reuse of a token that was already exchanged — assume theft and kill the chain.
    await RefreshToken.updateMany({ family: doc.family, revokedAt: null }, { revokedAt: new Date() })
    return { error: 'reused' }
  }

  doc.rotatedAt = new Date()
  await doc.save()

  const nextRaw = crypto.randomBytes(48).toString('base64url')
  await RefreshToken.create({
    user: doc.user,
    family: doc.family,
    tokenHash: hashToken(nextRaw),
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
  })

  return { raw: nextRaw, userId: doc.user, maxAgeMs: REFRESH_TTL_MS }
}

// Revokes every active refresh token for a user (logout / password change).
export async function revokeAllForUser(userId) {
  await RefreshToken.updateMany({ user: userId, revokedAt: null }, { revokedAt: new Date() })
}

// Revokes just the family a single raw token belongs to (used by logout).
export async function revokeByRawToken(raw) {
  const doc = await RefreshToken.findOne({ tokenHash: hashToken(raw) })
  if (!doc) return
  await RefreshToken.updateMany({ family: doc.family, revokedAt: null }, { revokedAt: new Date() })
}

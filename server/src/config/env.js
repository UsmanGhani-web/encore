import dotenv from 'dotenv'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// Resolve configuration relative to this file so startup works from either
// the repository root or the server directory. Keep support for the project's
// extensionless `server/env` file while preferring the conventional `server/.env`.
const serverDir = fileURLToPath(new URL('../..', import.meta.url))
const envPath = [path.join(serverDir, '.env'), path.join(serverDir, 'env')].find(existsSync)
if (envPath) dotenv.config({ path: envPath })

const nodeEnv = process.env.NODE_ENV ?? 'development'
const isProduction = nodeEnv === 'production'

// Fail fast in production when a forgeable/default credential would be used.
// A deploy that forgets JWT_SECRET must not boot with a publicly-known secret
// that would let anyone mint valid tokens (audit finding S1).
if (isProduction) {
  const missing = []
  if (!process.env.JWT_SECRET) missing.push('JWT_SECRET')
  if (!process.env.MONGO_URI) missing.push('MONGO_URI')
  if (missing.length > 0) {
    throw new Error(
      `[env] Missing required production environment variable(s): ${missing.join(', ')}. ` +
        'Set them before starting the server (see server/.env.example).',
    )
  }
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    throw new Error('[env] JWT_SECRET must be at least 32 characters in production.')
  }
}

// Comma-separated list of trusted browser origins allowed to call the API.
// e.g. CLIENT_ORIGIN="http://localhost:5173,https://app.encore.example"
const rawOrigins = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173'
const corsOrigins = rawOrigins
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

export const env = {
  nodeEnv,
  isProduction,
  port: Number(process.env.PORT ?? 4000),
  mongoUri: process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/encore',
  clientOrigin: corsOrigins[0] ?? 'http://localhost:5173',
  corsOrigins,
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
  // Public origin of this API, used as Google's OAuth redirect URI.
  apiUrl: (process.env.PUBLIC_API_URL ?? 'http://localhost:4000').replace(/\/+$/, ''),
  // Kept as a dev-only fallback; production requires a strong secret (see above).
  jwtSecret: process.env.JWT_SECRET ?? 'encore-dev-secret-change-in-production',
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL ?? '15m',
  refreshTokenTtl: process.env.REFRESH_TOKEN_TTL ?? '7d',
  smtp: {
    host: process.env.SMTP_HOST ?? '',
    port: Number(process.env.SMTP_PORT ?? 587),
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    from: process.env.SMTP_FROM ?? 'Encore <no-reply@encore.dev>',
  },
  // Google OAuth (optional — set GOOGLE_CLIENT_ID/SECRET to enable “Continue with Google”)
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID ?? '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
  },
}


import crypto from 'node:crypto'
import mongoose from 'mongoose'
import { connectDb } from '../config/db.js'
import User from '../models/User.js'
import { hashPassword } from '../utils/password.js'
import { env } from '../config/env.js'

const EMAIL = process.env.SEED_ADMIN_EMAIL ?? 'adminencore.dev@gmail.com'
const NAME = process.env.SEED_ADMIN_NAME ?? 'Encore Admin'

// In production the seed credentials MUST come from the environment — a
// hardcoded/default password would be a permanent backdoor, and logging it
// would leak the credential (audit finding S2). In development we allow a
// caller-supplied password or generate a random one that is never printed.
function resolvePassword() {
  const fromEnv = process.env.SEED_ADMIN_PASSWORD
  if (fromEnv) return fromEnv
  if (env.isProduction) {
    throw new Error('[seed] SEED_ADMIN_PASSWORD must be set in production.')
  }
  // Generate a strong random password for dev; print guidance, not the value.
  const devPassword = 'Dev-' + crypto.randomBytes(9).toString('base64url')
  console.log('[seed] generated a one-time dev admin password (set SEED_ADMIN_PASSWORD to choose your own).')
  return devPassword
}

async function run() {
  await connectDb()

  const password = resolvePassword()

  const existing = await User.findOne({ email: EMAIL })
  if (existing) {
    // Idempotent credential sync (dev recovery / rotation): when the operator
    // explicitly provides SEED_ADMIN_PASSWORD, enforce it on the existing
    // account instead of silently skipping it. Without it, an account created
    // with a generated one-time password is unrecoverable.
    if (process.env.SEED_ADMIN_PASSWORD) {
      existing.passwordHash = await hashPassword(password)
      await existing.save()
      console.log(`[seed] updated admin password (from SEED_ADMIN_PASSWORD): ${EMAIL}`)
    } else {
      console.log(`[seed] admin already exists: ${EMAIL}`)
    }
  } else {
    const passwordHash = await hashPassword(password)
    await User.create({ name: NAME, email: EMAIL, passwordHash, role: 'admin', accountStatus: 'active' })
    // Never log the password itself.
    console.log(`[seed] created admin account: ${EMAIL}`)
  }

  await mongoose.disconnect()
}

run().catch((err) => {
  console.error('[seed] failed:', err.message)
  process.exit(1)
})

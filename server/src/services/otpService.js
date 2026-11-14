import crypto from 'node:crypto'
import User from '../models/User.js'
import { sendEmail } from './emailService.js'

/**
 * Generate a cryptographically random 6-digit OTP code
 */
export function generateOTP() {
  return crypto.randomInt(100000, 1000000).toString()
}

/**
 * Hash an OTP string with SHA-256
 */
export function hashOTP(code) {
  return crypto.createHash('sha256').update(String(code).trim()).digest('hex')
}

/**
 * Check if account is locked
 */
export function isAccountLocked(user) {
  if (!user || !user.accountLockedUntil) return false
  return new Date(user.accountLockedUntil).getTime() > Date.now()
}

/**
 * Checks if a previous 15-minute lock has expired, and if so, releases the bucket.
 */
export async function checkAndReleaseLock(user) {
  if (!user) return false
  if (user.accountLockedUntil && new Date(user.accountLockedUntil).getTime() <= Date.now()) {
    await resetFailedAttempts(user._id)
    user.failedLoginAttempts = 0
    user.accountLockedUntil = null
    return true
  }
  return false
}

/**
 * Record a failed login/OTP attempt.
 * Token bucket of 3 attempts: locks the account for 15 minutes upon reaching 3 failed attempts.
 */
export async function recordFailedLogin(userId) {
  const user = await User.findById(userId)
  if (!user) return { attempts: 0, locked: false }

  // If a previous lock has expired, reset counter first
  if (user.accountLockedUntil && new Date(user.accountLockedUntil).getTime() <= Date.now()) {
    user.failedLoginAttempts = 0
    user.accountLockedUntil = null
  }

  const newAttempts = (user.failedLoginAttempts || 0) + 1
  const lockTriggered = newAttempts >= 3
  const lockedUntil = lockTriggered ? new Date(Date.now() + 15 * 60 * 1000) : null

  await User.findByIdAndUpdate(userId, {
    failedLoginAttempts: newAttempts,
    lastFailedLoginAt: new Date(),
    accountLockedUntil: lockedUntil,
  })

  return {
    attempts: newAttempts,
    locked: lockTriggered,
    lockedUntil,
    remainingAttempts: Math.max(0, 3 - newAttempts),
  }
}

/**
 * Reset failed login attempts on successful login / OTP verification
 */
export async function resetFailedAttempts(userId) {
  await User.findByIdAndUpdate(userId, {
    failedLoginAttempts: 0,
    lastFailedLoginAt: null,
    accountLockedUntil: null,
  })
}

/**
 * Send a 6-digit OTP to user's registered email.
 * Saves hashed OTP to DB with 2-minute validity.
 * Enforces a 60-second cooldown between requests.
 */
export async function sendOTP(userId, email, purpose = 'login verification', ignoreCooldown = false) {
  const existingUser = await User.findById(userId)
  if (existingUser && !ignoreCooldown && existingUser.lastOtpSentAt) {
    const elapsed = Date.now() - new Date(existingUser.lastOtpSentAt).getTime()
    if (elapsed < 60 * 1000) {
      const waitSeconds = Math.ceil((60 * 1000 - elapsed) / 1000)
      throw new Error(`Please wait ${waitSeconds} seconds before requesting a new code.`)
    }
  }

  const rawOtp = generateOTP()
  const hashedOtp = hashOTP(rawOtp)
  const otpExpires = new Date(Date.now() + 5 * 60 * 1000) // 5 minutes

  // Immediately overwrites previous OTP so previous code becomes invalid
  await User.findByIdAndUpdate(userId, {
    otp: hashedOtp,
    otpExpires,
    lastOtpSentAt: new Date(),
  })

  const subject = `🔐 Your Encore ${purpose === 'login' ? 'Login' : 'Verification'} Code: ${rawOtp}`
  const html = `
    <div style="background-color: #070D14; color: #E5DAC8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 40px 28px; border-radius: 20px; border: 1px solid rgba(255,255,255,0.08);">
      <div style="text-align: center; margin-bottom: 30px;">
        <span style="font-size: 24px; font-weight: 900; letter-spacing: 0.15em; color: #E5DAC8;">✦ ENCORE ✦</span>
        <p style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.2em; color: #DF9638; margin-top: 4px; font-weight: 700;">Security & Two-Factor Authentication</p>
      </div>

      <div style="background: rgba(14, 26, 38, 0.8); border: 1px solid rgba(223, 150, 56, 0.3); border-radius: 16px; padding: 32px 24px; text-align: center; margin-bottom: 26px;">
        <p style="font-size: 14px; color: rgba(255,255,255,0.7); margin-bottom: 16px; line-height: 1.5;">
          Use the 6-digit verification code below to complete your sign-in to the Encore platform.
        </p>

        <div style="display: inline-block; background: #070D14; border: 2px solid #DF9638; border-radius: 14px; padding: 16px 36px; margin: 12px 0;">
          <span style="font-family: 'Courier New', Courier, monospace; font-size: 38px; font-weight: 900; letter-spacing: 10px; color: #DF9638;">
            ${rawOtp}
          </span>
        </div>

        <p style="font-size: 12px; color: rgba(229, 218, 200, 0.6); margin-top: 14px;">
          ⏱ This code expires in <strong style="color: #E5DAC8;">5 minutes</strong>.
        </p>
      </div>

      <div style="border-top: 1px solid rgba(255,255,255,0.06); padding-top: 20px; text-align: center; font-size: 11px; color: rgba(255,255,255,0.4);">
        <p style="margin: 0 0 6px;">If you did not request this code, your account credentials may have been entered. Please change your password immediately.</p>
        <p style="margin: 0; font-family: monospace;">Encrypted TLS 1.3 · Encore Enterprise Security</p>
      </div>
    </div>
  `
  const text = `Your Encore verification code is ${rawOtp}. Valid for 5 minutes.`

  await sendEmail({ to: email, subject, html, text })
  return rawOtp
}

/**
 * Verify OTP code against DB record.
 */
export async function verifyOTP(userId, otpCode) {
  const user = await User.findById(userId)
  if (!user) throw new Error('User not found')

  if (!user.otp || !user.otpExpires) {
    throw new Error('No active verification code found. Please request a new code.')
  }

  if (new Date(user.otpExpires).getTime() < Date.now()) {
    await User.findByIdAndUpdate(userId, { otp: null, otpExpires: null })
    throw new Error('Verification code has expired. Please request a new code.')
  }

  const hashedInput = hashOTP(otpCode)
  // Support both SHA-256 hash or raw match (during migration)
  const isValid = user.otp === hashedInput || user.otp === String(otpCode).trim()

  if (!isValid) {
    throw new Error('Invalid verification code. Please check and try again.')
  }

  // Clear OTP on successful verification
  await User.findByIdAndUpdate(userId, { otp: null, otpExpires: null })
  return true
}

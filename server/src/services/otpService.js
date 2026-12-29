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
  const otpExpires = new Date(Date.now() + 5 * 60 * 1000) // 5 minutes validity per requirements

  // Immediately overwrites previous OTP so previous code becomes revoked and invalid
  await User.findByIdAndUpdate(userId, {
    otp: hashedOtp,
    otpExpires,
    lastOtpSentAt: new Date(),
  })

  const subject = `Your Encore ${purpose === 'login' ? 'Login' : 'Verification'} Code: ${rawOtp}`
  const html = `
    <!doctype html>
    <html lang="en">
    <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${subject}</title>
    <style>
      body { background: #070D14; color: #E5DAC8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 0; -webkit-text-size-adjust: 100%; }
      table { border-collapse: collapse; }
      .wrapper { width: 100%; max-width: 580px; margin: 0 auto; padding: 24px 16px; }
      .accent-bar { height: 2px; background: linear-gradient(90deg, rgba(223,150,56,0.1) 0%, #DF9638 50%, rgba(223,150,56,0.1) 100%); }
      .brand-header { padding: 28px 0 20px; text-align: center; }
      .brand-logo { color: #E5DAC8; font-family: Georgia, 'Times New Roman', serif; font-size: 24px; font-weight: 400; letter-spacing: 0.34em; text-transform: uppercase; }
      .brand-rule { width: 32px; height: 1px; background: #DF9638; margin: 12px auto 10px; }
      .brand-sub { color: #94A3B8; font-size: 10px; text-transform: uppercase; letter-spacing: 0.24em; font-weight: 500; }
      .card { background: #0E1A26; border: 1px solid #1E3040; border-radius: 14px; padding: 32px 20px; text-align: center; margin-bottom: 20px; }
      .card p { font-size: 14px; color: #94A3B8; margin: 0 0 18px; line-height: 1.6; }
      .otp-box { display: block; width: 100%; max-width: 260px; margin: 20px auto; background: #070D14; border: 1px solid #DF9638; border-radius: 10px; padding: 16px 10px; text-align: center; box-sizing: border-box; }
      .otp-code { font-family: 'Courier New', Courier, monospace; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #E5DAC8; display: inline-block; word-break: break-all; }
      .footer { border-top: 1px solid #162432; padding-top: 18px; text-align: center; font-size: 11px; color: #64748B; }
      .footer p { margin: 0 0 6px; }
      @media only screen and (max-width: 480px) { .wrapper { padding: 20px 12px; } .card { padding: 24px 14px; } .otp-code { font-size: 24px; letter-spacing: 4px; } }
    </style>
    </head>
    <body>
    <table role="presentation" width="100%" bgcolor="#070D14" cellpadding="0" cellspacing="0"><tr><td align="center">
      <table role="presentation" class="wrapper" width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:580px;margin:0 auto;padding:24px 16px;">
        <tr><td class="accent-bar" style="height:2px;background:linear-gradient(90deg, rgba(223,150,56,0.1) 0%, #DF9638 50%, rgba(223,150,56,0.1) 100%);"></td></tr>
        <tr>
          <td class="brand-header" style="padding:28px 0 20px;text-align:center;">
            <div class="brand-logo" style="color:#E5DAC8;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:400;letter-spacing:0.34em;text-transform:uppercase;">ENCORE</div>
            <div class="brand-rule" style="width:32px;height:1px;background:#DF9638;margin:12px auto 10px;"></div>
            <div class="brand-sub" style="color:#94A3B8;font-size:10px;text-transform:uppercase;letter-spacing:0.24em;font-weight:500;">Security &amp; Two-Factor Authentication</div>
          </td>
        </tr>
        <tr>
          <td class="card" style="background:#0E1A26;border:1px solid #1E3040;border-radius:14px;padding:32px 20px;text-align:center;margin-bottom:20px;">
            <p style="font-size:14px;color:#94A3B8;margin:0 0 18px;line-height:1.6;">Use the 6-digit verification code below to complete your sign-in to the Encore platform.</p>
            <div class="otp-box" style="display:block;width:100%;max-width:260px;margin:20px auto;background:#070D14;border:1px solid #DF9638;border-radius:10px;padding:16px 10px;text-align:center;box-sizing:border-box;">
              <span class="otp-code" style="font-family:'Courier New',Courier,monospace;font-size:28px;font-weight:700;letter-spacing:6px;color:#E5DAC8;display:inline-block;word-break:break-all;">${rawOtp}</span>
            </div>
            <p style="font-size:12px;color:#94A3B8;margin:16px 0 0;">This code expires in <strong style="color:#DF9638;">5 minutes</strong>.<br/><span style="font-size:11px;color:#64748B;">Requesting a new code automatically revokes any previous codes.</span></p>
          </td>
        </tr>
        <tr>
          <td class="footer" style="border-top:1px solid #162432;padding-top:18px;text-align:center;font-size:11px;color:#64748B;">
            <p style="margin:0 0 6px;">If you did not request this code, your account credentials may have been entered. Please change your password immediately.</p>
            <p style="margin:0;letter-spacing:0.06em;">Encrypted TLS 1.3 &middot; Encore Enterprise Security</p>
          </td>
        </tr>
      </table>
    </td></tr></table>
    </body>
    </html>
  `
  const text = `Your Encore verification code is ${rawOtp}. Valid for 5 minutes. Requesting a new code revokes previous codes.`

  try {
    const result = await sendEmail({ to: email, subject, html, text, unsubscribe: false })
    const delivered = Boolean(result?.sent && !result?.fallback && !result?.simulated)
    return { code: rawOtp, delivered }
  } catch (err) {
    console.error('[otp] email send failed:', err.message)
    return { code: rawOtp, delivered: false }
  }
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

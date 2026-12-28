import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import ExhibitorProfile from '../models/ExhibitorProfile.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/jwt.js'
import { env } from '../config/env.js'
import { sendEmail } from '../services/emailService.js'
import { hashPassword, verifyPassword } from '../utils/password.js'
import { issueRefreshToken, rotateRefreshToken, revokeAllForUser, revokeByRawToken } from '../services/refreshToken.js'
import { setRefreshCookie, clearRefreshCookie, REFRESH_COOKIE } from '../utils/cookies.js'
import { recordAudit } from '../services/auditService.js'
import {
  generateOTP,
  sendOTP,
  verifyOTP,
  isAccountLocked,
  checkAndReleaseLock,
  recordFailedLogin,
  resetFailedAttempts,
} from '../services/otpService.js'

function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      id: user._id.toString(),
      role: user.role,
      name: user.name,
      email: user.email,
      accountStatus: user.accountStatus,
      organizerStatus: user.organizerStatus,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  )
}

function toPublicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    organizerStatus: user.organizerStatus,
    accountStatus: user.accountStatus,
    companyName: user.companyName,
    avatar: user.avatar ?? null,
    googleId: user.googleId ?? null,
    createdAt: user.createdAt,
  }
}

/**
 * Change password handler
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body

  const user = await User.findById(req.user._id)
  if (!user) throw new HttpError(404, 'User not found')

  // Verify current password
  const valid = await verifyPassword(currentPassword, user.passwordHash)
  if (!valid) throw new HttpError(401, 'Current password is incorrect')

  // Hash new password
  const passwordHash = await hashPassword(newPassword)

  // Update password
  user.passwordHash = passwordHash
  await user.save()

  // Reset failed login attempts
  await resetFailedAttempts(user._id)

  res.status(200).json({ message: 'Password changed successfully' })
})

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, companyName } = req.body

  if (role === 'organizer') {
    const { getLiveSettings } = await import('./settings.controller.js')
    const settings = await getLiveSettings()
    if (!settings.allowOrganizerRegistration) {
      throw new HttpError(403, 'New organizer registrations are currently closed by platform administrators.')
    }
  }

  const existing = await User.findOne({ email })
  if (existing) throw new HttpError(409, 'An account with this email already exists')

  const passwordHash = await hashPassword(password)
  const user = await User.create({
    name,
    email,
    passwordHash,
    role,
    companyName: role === 'exhibitor' ? companyName ?? name : undefined,
  })

  if (role === 'exhibitor') {
    await ExhibitorProfile.create({
      user: user._id,
      companyName: companyName ?? name,
    })
  }

  // Send welcome email (best-effort, never blocks registration).
  ;(async () => {
    try {
      const { welcomeEmail, sendEmail } = await import('../services/emailService.js')
      const mail = welcomeEmail({ name: user.name, email: user.email, role: user.role, clientUrl: env.clientUrl })
      await sendEmail({ to: user.email, subject: mail.subject, html: mail.html, text: mail.text })
    } catch (err) {
      console.error('[auth] welcome email failed:', err.message)
    }
  })()

  // Send OTP for email verification after registration
  try {
    await sendOTP(user._id, user.email, 'verify')
  } catch (err) {
    console.error('[auth] OTP send failed:', err.message)
    // Don't block registration if OTP fails
  }

  const token = signToken(user)
  const { raw: refresh, maxAgeMs } = await issueRefreshToken(user._id)
  setRefreshCookie(res, refresh, maxAgeMs)

  res.status(201).json({ token, user: toPublicUser(user) })
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  // Find user — do NOT reveal whether email exists for wrong-password case
  const user = await User.findOne({ email })
  if (!user) {
    throw new HttpError(401, 'Invalid email or password')
  }

  // 1. Check lockout FIRST (before password check to prevent timing oracle)
  await checkAndReleaseLock(user)
  if (isAccountLocked(user)) {
    const until = new Date(user.accountLockedUntil).toLocaleTimeString()
    throw new HttpError(403, `Your account is temporarily locked until ${until}. Please try again later.`)
  }

  // 2. Verify password
  const valid = await verifyPassword(password, user.passwordHash)
  if (!valid) {
    // Record the failed attempt
    await recordFailedLogin(user._id)

    // Re-fetch to see if the account is now locked after this attempt
    const updatedUser = await User.findById(user._id)
    if (updatedUser && isAccountLocked(updatedUser)) {
      const until = new Date(updatedUser.accountLockedUntil).toLocaleTimeString()
      throw new HttpError(403, `Your account has been temporarily locked until ${until} due to too many failed attempts.`)
    }

    throw new HttpError(401, 'Invalid email or password')
  }

  // 3. Check suspension
  if (user.accountStatus === 'suspended') {
    throw new HttpError(403, 'This account has been suspended')
  }

  // 4. Password correct — reset failed attempts
  await resetFailedAttempts(user._id)

  // 5. Send OTP for login verification (MFA step)
  let otpResult = { delivered: false }
  try {
    otpResult = await sendOTP(user._id, user.email, 'login', true)
  } catch (err) {
    console.error('[auth] OTP send failed during login:', err.message)
  }

  if (otpResult?.delivered) {
    // Return OTP challenge — client must complete /verify-otp
    return res.status(200).json({
      requiresOTP: true,
      userId: user._id.toString(),
      email: user.email,
    })
  }

  // Email delivery unavailable (e.g. outbound SMTP blocked in cloud runtime without Resend API key):
  // issue session directly instead of locking users out on an undeliverable OTP.
  console.warn('[auth] OTP email not delivered; completing login directly')
  await resetFailedAttempts(user._id)
  const token = signToken(user)
  const { raw: refresh, maxAgeMs } = await issueRefreshToken(user._id)
  setRefreshCookie(res, refresh, maxAgeMs)
  res.status(200).json({ token, user: toPublicUser(user) })
})

/**
 * Verify login OTP and issue tokens
 */
export const verifyLoginOTP = asyncHandler(async (req, res) => {
  const { userId, otp } = req.body

  if (!userId || !otp) {
    throw new HttpError(400, 'userId and otp are required')
  }

  const user = await User.findById(userId)
  if (!user) throw new HttpError(404, 'User not found')

  // Check lockout (defend against brute-forcing the OTP)
  await checkAndReleaseLock(user)
  if (isAccountLocked(user)) {
    const until = new Date(user.accountLockedUntil).toLocaleTimeString()
    throw new HttpError(403, `Your account is temporarily locked until ${until}. Please try again later. Too many failed attempts.`)
  }

  if (!user.otp || !user.otpExpires) {
    throw new HttpError(400, 'No active verification code found. Please request a new code.')
  }

  if (new Date(user.otpExpires).getTime() < Date.now()) {
    user.otp = null
    user.otpExpires = null
    await user.save()
    throw new HttpError(400, 'Verification code has expired. Please request a new code.')
  }

  const hashedInput = (await import('../services/otpService.js')).hashOTP(otp)
  const isValid = user.otp === hashedInput || user.otp === String(otp).trim()

  if (!isValid) {
    // Record failed attempt and check for lockout
    const { locked, remainingAttempts } = await recordFailedLogin(user._id)
    
    if (locked) {
      const lockedUser = await User.findById(user._id)
      const until = new Date(lockedUser.accountLockedUntil).toLocaleTimeString()
      throw new HttpError(403, `Too many failed attempts. Your account is temporarily locked until ${until}.`)
    }

    throw new HttpError(401, `Invalid verification code. ${remainingAttempts} attempts remaining.`)
  }

  // OTP passed — reset failed attempts, clear OTP in single save, and issue tokens
  user.otp = null
  user.otpExpires = null
  user.failedLoginAttempts = 0
  user.lastFailedLoginAt = null
  user.accountLockedUntil = null
  await user.save()

  const token = signToken(user)
  const { raw: refresh, maxAgeMs } = await issueRefreshToken(user._id)
  setRefreshCookie(res, refresh, maxAgeMs)

  // Send login security alert (best-effort, non-blocking)
  ;(async () => {
    try {
      const { loginAlertEmail, sendEmail } = await import('../services/emailService.js')
      const mail = loginAlertEmail({
        name: user.name,
        email: user.email,
        time: new Date().toUTCString(),
        clientUrl: env.clientUrl,
        method: 'Credential Login + OTP',
      })
      await sendEmail({ to: user.email, subject: mail.subject, html: mail.html, text: mail.text })
    } catch (err) {
      console.error('[auth] login alert email failed:', err.message)
    }
  })()

  res.status(200).json({ token, user: toPublicUser(user) })
})

/**
 * Resend login OTP
 */
export const resendLoginOTP = asyncHandler(async (req, res) => {
  const { email } = req.body
  if (!email) throw new HttpError(400, 'Email is required')

  const user = await User.findOne({ email })
  if (!user) throw new HttpError(404, 'User not found')

  // Check if account is locked (prevent OTP request if locked)
  await checkAndReleaseLock(user)
  if (isAccountLocked(user)) {
    const until = new Date(user.accountLockedUntil).toLocaleTimeString()
    throw new HttpError(403, `Your account is temporarily locked until ${until}. Too many failed login attempts. Please try again later.`)
  }

  // Check suspension
  if (user.accountStatus === 'suspended') {
    throw new HttpError(403, 'This account has been suspended')
  }

  try {
    await sendOTP(user._id, user.email, 'login', false)
  } catch (err) {
    if (err.message && err.message.includes('Please wait')) {
      throw new HttpError(429, err.message)
    }
    throw err
  }
  res.status(200).json({ ok: true, message: 'New verification code sent to your email.' })
})

/**
 * Current user profile
 */
export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  if (!user) throw new HttpError(404, 'User not found')
  res.json({ user: toPublicUser(user) })
})

/**
 * Update current user profile
 */
export const updateMe = asyncHandler(async (req, res) => {
  const { name, email, avatar } = req.body
  const updates = {}
  if (name !== undefined) updates.name = name
  if (avatar !== undefined) updates.avatar = avatar
  if (email && email !== req.user.email) {
    const existing = await User.findOne({ email, _id: { $ne: req.user._id } })
    if (existing) throw new HttpError(409, 'Email is already in use')
    updates.email = email
  }
  const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true })
  res.json({ user: toPublicUser(user) })
})

/**
 * Refresh JWT access token via rotated refresh cookie
 */
export const refresh = asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.[REFRESH_COOKIE]
  // 204 = "no session" — client treats this as signed-out without an error toast
  if (!rawToken) return res.status(204).end()

  const rotated = await rotateRefreshToken(rawToken)
  if (rotated.error) {
    clearRefreshCookie(res)
    // 204 for token-reuse detection / expired tokens (not an error, just signed out)
    return res.status(204).end()
  }

  const user = await User.findById(rotated.userId)
  if (!user || user.accountStatus === 'suspended') {
    clearRefreshCookie(res)
    return res.status(204).end()
  }

  const token = signToken(user)
  setRefreshCookie(res, rotated.raw, rotated.maxAgeMs)
  res.json({ token, user: toPublicUser(user) })
})

/**
 * Logout handler — clears cookie and revokes refresh tokens
 */
export const logoutMe = asyncHandler(async (req, res) => {
  const raw = req.cookies?.[REFRESH_COOKIE]
  if (raw) await revokeByRawToken(raw)
  if (req.user?._id) await revokeAllForUser(req.user._id)
  clearRefreshCookie(res)
  res.json({ ok: true })
})

/**
 * Request password reset
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body
  const user = await User.findOne({ email })
  if (user) {
    const rawToken = crypto.randomBytes(32).toString('hex')
    const hash = crypto.createHash('sha256').update(rawToken).digest('hex')
    user.resetPasswordToken = hash
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000)
    await user.save()

    try {
      const { passwordResetEmail, sendEmail } = await import('../services/emailService.js')
      const mail = passwordResetEmail({
        name: user.name,
        email: user.email,
        resetUrl: `${env.clientUrl}/reset-password?token=${rawToken}&email=${encodeURIComponent(user.email)}`,
      })
      await sendEmail({ to: user.email, subject: mail.subject, html: mail.html, text: mail.text })
    } catch (err) {
      console.error('[auth] reset email failed:', err.message)
    }
  }
  res.json({ ok: true, message: 'If that email exists, password reset instructions have been sent.' })
})

/**
 * Confirm password reset with token
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const { email, token, password } = req.body
  const hash = crypto.createHash('sha256').update(token).digest('hex')
  
  // Build query - if email provided, use it; otherwise find by token only
  const query = email ? { email, resetPasswordToken: hash, resetPasswordExpires: { $gt: new Date() } } 
                    : { resetPasswordToken: hash, resetPasswordExpires: { $gt: new Date() } }
  
  const user = await User.findOne(query)
  if (!user) throw new HttpError(400, 'Invalid or expired reset token')

  user.passwordHash = await hashPassword(password)
  user.resetPasswordToken = null
  user.resetPasswordExpires = null
  user.failedLoginAttempts = 0
  user.accountLockedUntil = null
  await user.save()
  await revokeAllForUser(user._id)

  res.json({ ok: true, message: 'Password reset successful. Please sign in with your new password.' })
})

/**
 * Delete account handler
 */
export const destroyAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  if (!user) throw new HttpError(404, 'User not found')

  if (user.role === 'admin') {
    throw new HttpError(403, 'Administrator accounts cannot be deleted to preserve platform integrity')
  }

  await revokeAllForUser(user._id)
  clearRefreshCookie(res)
  await User.findByIdAndDelete(user._id)
  res.json({ ok: true, message: 'Account permanently deleted' })
})

/**
 * Google OAuth configuration check
 */
export const googleAuthConfig = asyncHandler(async (req, res) => {
  res.json({ enabled: Boolean(env.google?.clientId) })
})

/**
 * Google OAuth initiate
 */
export const googleAuth = asyncHandler(async (req, res) => {
  if (!env.google?.clientId) throw new HttpError(503, 'Google sign-in is not configured')
  const redirectUri = `${env.apiUrl}/api/auth/google/callback`
  const role = req.query.role || 'attendee'
  const returnTo = req.query.returnTo || '/'

  // Self-contained state payload that survives cross-origin, cross-port and cookie partitioning
  const stateData = {
    nonce: crypto.randomBytes(16).toString('hex'),
    role,
    returnTo,
  }
  const state = Buffer.from(JSON.stringify(stateData)).toString('base64url')

  const sameSite = env.isProduction ? 'none' : 'lax'
  const secure = env.isProduction
  res.cookie('google_oauth_state', state, { httpOnly: true, maxAge: 10 * 60 * 1000, sameSite, secure, path: '/' })
  res.cookie('google_oauth_role', role, { httpOnly: true, maxAge: 10 * 60 * 1000, sameSite, secure, path: '/' })
  res.cookie('google_oauth_return', returnTo, { httpOnly: true, maxAge: 10 * 60 * 1000, sameSite, secure, path: '/' })

  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(env.google.clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=openid%20email%20profile&state=${state}`
  res.redirect(url)
})

/**
 * Google OAuth callback
 */
export const googleAuthCallback = asyncHandler(async (req, res) => {
  if (req.query.error) {
    return res.redirect(`${env.clientUrl}/login?oauthError=cancelled`)
  }

  const { code, state } = req.query
  if (!code) {
    return res.redirect(`${env.clientUrl}/login?oauthError=cancelled`)
  }

  // Verify OAuth state against cookie if cookie is present
  const cookieState = req.cookies?.google_oauth_state
  if (cookieState && state && cookieState !== state) {
    return res.redirect(`${env.clientUrl}/login?oauthError=state`)
  }

  let role = req.cookies?.google_oauth_role || 'attendee'
  let returnTo = req.cookies?.google_oauth_return || '/'

  // Decode state payload safely
  if (state) {
    try {
      const decoded = JSON.parse(Buffer.from(state, 'base64url').toString('utf8'))
      if (decoded.role) role = decoded.role
      if (decoded.returnTo) returnTo = decoded.returnTo
    } catch {
      // fallback to cookie values
    }
  }

  const sameSite = env.isProduction ? 'none' : 'lax'
  const secure = env.isProduction
  res.clearCookie('google_oauth_state', { path: '/', sameSite, secure })
  res.clearCookie('google_oauth_role', { path: '/', sameSite, secure })
  res.clearCookie('google_oauth_return', { path: '/', sameSite, secure })

  const redirectUri = `${env.apiUrl}/api/auth/google/callback`

  // 1. Exchange authorization code for access token
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.google.clientId,
      client_secret: env.google.clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  })

  if (!tokenRes.ok) {
    console.error('[Google OAuth] Token exchange failed:', tokenRes.status)
    return res.redirect(`${env.clientUrl}/login?oauthError=token_exchange_failed`)
  }

  const tokenData = await tokenRes.json()
  const accessToken = tokenData.access_token

  // 2. Fetch user profile from Google
  const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!profileRes.ok) {
    return res.redirect(`${env.clientUrl}/login?oauthError=profile_fetch_failed`)
  }

  const profile = await profileRes.json()

  if (!profile.email_verified) {
    return res.redirect(`${env.clientUrl}/login?oauthError=unverified`)
  }

  // 3. Find or link user
  let user = await User.findOne({ $or: [{ googleId: profile.sub }, { email: profile.email.toLowerCase() }] })

  if (user) {
    // Explicit suspension barrier for Google authentication
    if (user.accountStatus === 'suspended') {
      console.warn('[Google OAuth] Blocked login: account suspended')
      return res.redirect(`${env.clientUrl}/login?oauthError=suspended&email=${encodeURIComponent(user.email)}`)
    }

    if (!user.googleId) {
      user.googleId = profile.sub
      if (!user.avatar && profile.picture) user.avatar = profile.picture
      await user.save()
    }
  } else {
    const ExhibitorProfile = (await import('../models/ExhibitorProfile.js')).default
    const randomPassword = crypto.randomBytes(32).toString('hex')
    const passwordHash = await hashPassword(randomPassword)
    user = await User.create({
      name: profile.name || profile.email.split('@')[0],
      email: profile.email.toLowerCase(),
      passwordHash,
      role: ['admin', 'organizer', 'exhibitor', 'attendee'].includes(role) ? role : 'attendee',
      googleId: profile.sub,
      avatar: profile.picture || null,
      organizerStatus: role === 'organizer' ? 'pending' : undefined,
    })

    if (user.role === 'exhibitor') {
      await ExhibitorProfile.create({
        user: user._id,
        companyName: user.name,
      })
    }
  }

  // 4. Issue auth token and refresh cookie
  const token = signToken(user)
  const { raw: refresh, maxAgeMs } = await issueRefreshToken(user._id)
  setRefreshCookie(res, refresh, maxAgeMs)

  res.redirect(`${env.clientUrl}/auth/google/callback?token=${token}&returnTo=${encodeURIComponent(returnTo)}`)
})

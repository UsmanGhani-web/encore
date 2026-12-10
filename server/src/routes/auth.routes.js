import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import {
  register,
  login,
  refresh,
  logoutMe,
  me,
  updateMe,
  changePassword,
  forgotPassword,
  resetPassword,
  googleAuth,
  googleAuthCallback,
  googleAuthConfig,
  destroyAccount,
  verifyLoginOTP,
  resendLoginOTP,
} from '../controllers/auth.controller.js'
import { validateBody } from '../middleware/validate.js'
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateMeSchema,
  changePasswordSchema,
} from '../validators/authValidators.js'
import { requireAuth } from '../middleware/auth.js'
import {
  loginLimiter,
  otpLimiter,
  registerLimiter,
  passwordResetLimiter,
  createTokenBucketMiddleware,
  extractIP,
  extractEmail,
  extractIPAndEmail,
} from '../utils/tokenBucket.js'

const router = Router()

// Only the credential-guessable endpoints get the strict limiter — /me is
// called on every page load/refresh and must not be throttled like login is.
const isDev = process.env.NODE_ENV !== 'production'
const isTest = process.env.NODE_ENV === 'test'
const credentialLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: isTest ? 10000 : (isDev ? 1000 : 30) })
// /refresh is called on every app load + whenever an access token lapses, so it
// gets a looser budget than login but is still bounded against cookie stuffing.
const refreshLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: isTest ? 10000 : (isDev ? 5000 : 120) })

// Token bucket middleware for stricter rate limiting with burst control
const loginTokenBucket = createTokenBucketMiddleware(loginLimiter, extractIPAndEmail, { tokens: 1 })
const otpTokenBucket = createTokenBucketMiddleware(otpLimiter, extractIPAndEmail, { tokens: 1 })
const registerTokenBucket = createTokenBucketMiddleware(registerLimiter, extractIP, { tokens: 1 })
const passwordResetTokenBucket = createTokenBucketMiddleware(passwordResetLimiter, extractEmail, { tokens: 1 })

router.post('/register', registerTokenBucket, credentialLimiter, validateBody(registerSchema), register)
router.post('/login', loginTokenBucket, credentialLimiter, validateBody(loginSchema), login)
router.post('/verify-otp', loginTokenBucket, credentialLimiter, verifyLoginOTP)
router.post('/resend-otp', loginTokenBucket, credentialLimiter, resendLoginOTP) // Same as login - shares the attempt bucket
router.post('/refresh', refreshLimiter, refresh)
router.post('/logout', logoutMe)
router.post('/forgot-password', passwordResetTokenBucket, credentialLimiter, validateBody(forgotPasswordSchema), forgotPassword)
router.post('/reset-password', passwordResetTokenBucket, credentialLimiter, validateBody(resetPasswordSchema), resetPassword)
router.get('/me', requireAuth, me)
router.patch('/me', requireAuth, validateBody(updateMeSchema), updateMe)
router.delete('/me', requireAuth, logoutMe)
router.delete('/me/account', requireAuth, destroyAccount)
router.post('/change-password', requireAuth, credentialLimiter, validateBody(changePasswordSchema), changePassword)

// Google OAuth (redirect-based; enabled when GOOGLE_CLIENT_ID/SECRET are set)
router.get('/google', googleAuth)
router.get('/google/config', googleAuthConfig)
router.get('/google/callback', googleAuthCallback)

export default router

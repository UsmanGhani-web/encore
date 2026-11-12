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

const router = Router()

// Only the credential-guessable endpoints get the strict limiter — /me is
// called on every page load/refresh and must not be throttled like login is.
const credentialLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 })
// /refresh is called on every app load + whenever an access token lapses, so it
// gets a looser budget than login but is still bounded against cookie stuffing.
const refreshLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 120 })

router.post('/register', credentialLimiter, validateBody(registerSchema), register)
router.post('/login', credentialLimiter, validateBody(loginSchema), login)
router.post('/verify-otp', credentialLimiter, verifyLoginOTP)
router.post('/resend-otp', credentialLimiter, resendLoginOTP)
router.post('/refresh', refreshLimiter, refresh)
router.post('/logout', logoutMe)
router.post('/forgot-password', credentialLimiter, validateBody(forgotPasswordSchema), forgotPassword)
router.post('/reset-password', credentialLimiter, validateBody(resetPasswordSchema), resetPassword)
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

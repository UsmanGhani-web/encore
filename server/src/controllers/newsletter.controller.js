import { asyncHandler } from '../utils/asyncHandler.js'
import { newsletterWelcomeEmail, sendEmail } from '../services/emailService.js'

export const subscribeToNewsletter = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase()
  
  // Best-effort welcome email dispatch
  try {
    const mail = newsletterWelcomeEmail({ email })
    await sendEmail({ to: email, ...mail })
  } catch (err) {
    console.warn('[newsletter] email dispatch caught:', err.message)
  }

  res.status(200).json({
    success: true,
    message: 'Subscription confirmed! Welcome to the Encore global executive dispatch.',
  })
})

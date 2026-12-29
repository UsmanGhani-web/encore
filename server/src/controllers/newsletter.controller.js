import { asyncHandler } from '../utils/asyncHandler.js'
import NewsletterSubscriber from '../models/NewsletterSubscriber.js'
import { newsletterWelcomeEmail, sendEmail } from '../services/emailService.js'

export const subscribeToNewsletter = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase()

  const existing = await NewsletterSubscriber.findOne({ email })
  if (existing && existing.status === 'subscribed') {
    return res.status(409).json({
      success: false,
      alreadySubscribed: true,
      error: { message: 'This email is already registered in the newsletter.' },
    })
  }

  let reactivated = false
  if (existing) {
    existing.status = 'subscribed'
    existing.subscribedAt = new Date()
    existing.unsubscribedAt = null
    await existing.save()
    reactivated = true
  } else {
    try {
      await NewsletterSubscriber.create({ email, status: 'subscribed' })
    } catch (err) {
      if (err?.code === 11000) {
        return res.status(409).json({
          success: false,
          alreadySubscribed: true,
          error: { message: 'This email is already registered in the newsletter.' },
        })
      }
      throw err
    }
  }

  // Dispatch welcome email only for newly subscribed or reactivated users
  try {
    const mail = newsletterWelcomeEmail({ email })
    await sendEmail({ to: email, ...mail })
  } catch (err) {
    console.warn('[newsletter] email dispatch caught:', err.message)
  }

  res.status(reactivated ? 200 : 201).json({
    success: true,
    reactivated,
    message: reactivated
      ? 'Welcome back! Your newsletter subscription has been reactivated.'
      : 'Subscription confirmed! Welcome to the Encore global executive dispatch.',
  })
})

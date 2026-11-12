import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { validateBody } from '../middleware/validate.js'
import { newsletterSubscribeSchema } from '../validators/newsletterValidators.js'
import { subscribeToNewsletter } from '../controllers/newsletter.controller.js'

const router = Router()

const subscribeLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5 })
router.post('/', subscribeLimiter, validateBody(newsletterSubscribeSchema), subscribeToNewsletter)

export default router

import { Router } from 'express'
import { requireAuth, requireRole, attachUserIfPresent } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import { createFeedbackSchema, respondFeedbackSchema } from '../validators/feedbackValidators.js'
import { createFeedback, listAllFeedback, respondToFeedback } from '../controllers/feedback.controller.js'

const router = Router()

// Public or authenticated contact & feedback submissions
router.post('/', attachUserIfPresent, validateBody(createFeedbackSchema), createFeedback)
router.get('/', requireAuth, requireRole('admin'), listAllFeedback)
router.patch('/:id', requireAuth, requireRole('admin'), validateBody(respondFeedbackSchema), respondToFeedback)

export default router

import { Router } from 'express'
import { requireAuth, requireRole, attachUserIfPresent } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import { createFeedbackSchema, respondFeedbackSchema } from '../validators/feedbackValidators.js'
import {
  createFeedback,
  listAllFeedback,
  listMyFeedback,
  respondToFeedback,
  updateFeedbackMessage,
  deleteFeedback,
} from '../controllers/feedback.controller.js'

const router = Router()

// Public or authenticated contact & feedback submissions
router.post('/', attachUserIfPresent, validateBody(createFeedbackSchema), createFeedback)
router.get('/mine', requireAuth, listMyFeedback)
router.get('/', requireAuth, requireRole('admin'), listAllFeedback)
router.patch('/:id/message', requireAuth, updateFeedbackMessage)
router.patch('/:id', requireAuth, requireRole('admin'), validateBody(respondFeedbackSchema), respondToFeedback)
router.delete('/:id', requireAuth, deleteFeedback)

export default router

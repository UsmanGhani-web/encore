import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import { reviewApplicationSchema } from '../validators/applicationValidators.js'
import {
  myApplications,
  reviewApplication,
  cancelMyApplication,
  changeMyBooth,
  updateMyApplication,
  resubmitMyApplication,
  deleteMyApplication,
} from '../controllers/application.controller.js'

const router = Router()

router.get('/mine', requireAuth, myApplications)
router.patch('/:applicationId', requireAuth, requireRole('exhibitor'), updateMyApplication)
router.post('/:applicationId/resubmit', requireAuth, requireRole('exhibitor'), resubmitMyApplication)
router.delete('/:applicationId', requireAuth, requireRole('exhibitor', 'admin'), deleteMyApplication)
router.post('/:applicationId/cancel', requireAuth, requireRole('exhibitor'), cancelMyApplication)
router.patch('/:applicationId/booth', requireAuth, requireRole('exhibitor'), changeMyBooth)
router.patch(
  '/:applicationId/status',
  requireAuth,
  requireRole('organizer', 'admin'),
  validateBody(reviewApplicationSchema),
  reviewApplication,
)

export default router

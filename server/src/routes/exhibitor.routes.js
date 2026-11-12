import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import { exhibitorMeetingRequestSchema, updateExhibitorProfileSchema } from '../validators/exhibitorValidators.js'
import {
  listExhibitors,
  getExhibitor,
  myExhibitorProfile,
  updateMyExhibitorProfile,
  requestExhibitorMeeting,
} from '../controllers/exhibitor.controller.js'

const router = Router()

router.get('/', listExhibitors)
router.post('/:profileId/meeting-requests', validateBody(exhibitorMeetingRequestSchema), requestExhibitorMeeting)
router.get('/me', requireAuth, requireRole('exhibitor'), myExhibitorProfile)
router.patch('/me', requireAuth, requireRole('exhibitor'), validateBody(updateExhibitorProfileSchema), updateMyExhibitorProfile)
router.get('/:userId', getExhibitor)

export default router

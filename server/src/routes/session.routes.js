import { Router } from 'express'
import { requireAuth, requireRole, attachUserIfPresent } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import { createSessionSchema, updateSessionSchema } from '../validators/sessionValidators.js'
import {
  listSessions,
  createSession,
  updateSession,
  deleteSession,
  registerForSession,
  unregisterFromSession,
  bookmarkSession,
  unbookmarkSession,
} from '../controllers/session.controller.js'

const router = Router({ mergeParams: true })

router.get('/', attachUserIfPresent, listSessions)
router.post('/', requireAuth, requireRole('organizer', 'admin'), validateBody(createSessionSchema), createSession)
router.patch('/:sessionId', requireAuth, requireRole('organizer', 'admin'), validateBody(updateSessionSchema), updateSession)
router.delete('/:sessionId', requireAuth, requireRole('organizer', 'admin'), deleteSession)

router.post('/:sessionId/register', requireAuth, requireRole('attendee', 'user'), registerForSession)
router.delete('/:sessionId/register', requireAuth, requireRole('attendee', 'user'), unregisterFromSession)
router.post('/:sessionId/bookmark', requireAuth, requireRole('attendee', 'user'), bookmarkSession)
router.delete('/:sessionId/bookmark', requireAuth, requireRole('attendee', 'user'), unbookmarkSession)

export default router

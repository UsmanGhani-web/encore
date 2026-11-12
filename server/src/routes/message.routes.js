import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import { listThreads, getThread, sendMessage } from '../controllers/message.controller.js'

const router = Router()

const sendSchema = z.object({ body: z.string().trim().min(1).max(4000) })

router.get('/threads', requireAuth, requireRole('organizer', 'exhibitor'), listThreads)
router.get('/:eventId/:exhibitorId', requireAuth, requireRole('organizer', 'exhibitor', 'admin'), getThread)
router.post('/:eventId/:exhibitorId', requireAuth, requireRole('organizer', 'exhibitor'), validateBody(sendSchema), sendMessage)

export default router

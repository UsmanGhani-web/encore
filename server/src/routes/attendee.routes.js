import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { mySchedule } from '../controllers/attendee.controller.js'

const router = Router()

router.get('/schedule', requireAuth, requireRole('attendee', 'user', 'admin'), mySchedule)

export default router

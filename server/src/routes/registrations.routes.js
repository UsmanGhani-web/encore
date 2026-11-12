import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { myRegistrations, getRegistrationById } from '../controllers/registration.controller.js'

const router = Router()

router.get('/mine', requireAuth, requireRole('attendee', 'user'), myRegistrations)
router.get('/:id', getRegistrationById)

export default router

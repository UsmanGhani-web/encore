import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { registerForEvent, cancelEventRegistration } from '../controllers/registration.controller.js'

const router = Router({ mergeParams: true })

// Any signed-in platform user may attend an event, regardless of their workspace role.
router.post('/', requireAuth, registerForEvent)
router.delete('/', requireAuth, cancelEventRegistration)

export default router

import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import { createApplicationSchema } from '../validators/applicationValidators.js'
import { listApplicationsForEvent, createApplication } from '../controllers/application.controller.js'

const router = Router({ mergeParams: true })

router.get('/', requireAuth, requireRole('organizer', 'admin'), listApplicationsForEvent)
router.post('/', requireAuth, requireRole('exhibitor'), validateBody(createApplicationSchema), createApplication)

export default router

import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import { createBoothSchema, updateBoothSchema } from '../validators/boothValidators.js'
import { listBooths, createBooth, updateBooth, deleteBooth } from '../controllers/booth.controller.js'

const router = Router({ mergeParams: true })

router.get('/', listBooths)
router.post('/', requireAuth, requireRole('organizer', 'admin'), validateBody(createBoothSchema), createBooth)
router.patch('/:boothId', requireAuth, requireRole('organizer', 'admin'), validateBody(updateBoothSchema), updateBooth)
router.delete('/:boothId', requireAuth, requireRole('organizer', 'admin'), deleteBooth)

export default router

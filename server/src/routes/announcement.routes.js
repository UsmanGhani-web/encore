import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import { z } from 'zod'
import { listAnnouncements, createAnnouncement } from '../controllers/announcement.controller.js'

const router = Router({ mergeParams: true })

const announcementSchema = z.object({
  title: z.string().trim().min(3).max(140),
  message: z.string().trim().min(3).max(2000),
})

router.get('/', listAnnouncements)
router.post('/', requireAuth, requireRole('organizer', 'admin'), validateBody(announcementSchema), createAnnouncement)

export default router

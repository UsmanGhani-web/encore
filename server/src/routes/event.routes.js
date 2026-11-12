import { Router } from 'express'
import { requireAuth, requireRole, attachUserIfPresent } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import { createEventSchema, updateEventSchema } from '../validators/eventValidators.js'
import {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  eventStats,
} from '../controllers/event.controller.js'
import boothRoutes from './booth.routes.js'
import sessionRoutes from './session.routes.js'
import applicationRoutes from './application.routes.js'
import registrationRoutes from './registration.routes.js'
import announcementRoutes from './announcement.routes.js'
import { listEventRegistrations } from '../controllers/registration.controller.js'
import { uploadCover } from '../middleware/upload.js'
import { uploadEventCover } from '../controllers/upload.controller.js'
import bookmarkRoutes from './bookmark.routes.js'

const router = Router()

router.get('/', attachUserIfPresent, listEvents)
router.get('/:id', attachUserIfPresent, getEvent)
router.post('/', requireAuth, requireRole('organizer'), validateBody(createEventSchema), createEvent)
router.patch('/:id', requireAuth, requireRole('organizer', 'admin'), validateBody(updateEventSchema), updateEvent)
router.delete('/:id', requireAuth, requireRole('organizer', 'admin'), deleteEvent)
router.get('/:id/stats', requireAuth, eventStats)
router.get('/:eventId/registrations', requireAuth, requireRole('organizer', 'admin'), listEventRegistrations)
router.post('/:eventId/cover', requireAuth, requireRole('organizer', 'admin'), uploadCover.single('file'), uploadEventCover)
router.use('/:eventId/bookmarks', bookmarkRoutes)

router.use('/:eventId/booths', boothRoutes)
router.use('/:eventId/sessions', sessionRoutes)
router.use('/:eventId/applications', applicationRoutes)
router.use('/:eventId/register', registrationRoutes)
router.use('/:eventId/announcements', announcementRoutes)

export default router

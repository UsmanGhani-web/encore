import { Router } from 'express'
import rateLimit from 'express-rate-limit'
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
  getWaitlistCount,
  getWaitlist,
  joinWaitlist,
  boostWaitlist,
  approveWaitlist,
  declineWaitlist,
} from '../controllers/event.controller.js'
import boothRoutes from './booth.routes.js'
import sessionRoutes from './session.routes.js'
import applicationRoutes from './application.routes.js'
import registrationRoutes from './registration.routes.js'
import announcementRoutes from './announcement.routes.js'
import { listEventRegistrations } from '../controllers/registration.controller.js'
import { uploadCover, scanUploadedFile } from '../middleware/upload.js'
import { uploadEventCover } from '../controllers/upload.controller.js'
import bookmarkRoutes from './bookmark.routes.js'

const router = Router()

// Rate limiting for waitlist operations (prevent abuse)
const isTest = process.env.NODE_ENV === 'test'
const waitlistLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: isTest ? 10000 : 10, // 10 waitlist joins per 15 minutes per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many waitlist requests — please slow down.' },
})

const boostLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: isTest ? 10000 : 5, // 5 boosts per 15 minutes per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many boost requests — please slow down.' },
})

router.get('/', attachUserIfPresent, listEvents)
router.get('/:id', attachUserIfPresent, getEvent)
router.get('/:id/waitlist-count', attachUserIfPresent, getWaitlistCount)
router.post('/:id/waitlist', waitlistLimiter, attachUserIfPresent, joinWaitlist)
router.post('/:id/waitlist/boost', boostLimiter, requireAuth, boostWaitlist)
router.patch('/:id/waitlist/:email/approve', requireAuth, requireRole('organizer', 'admin'), approveWaitlist)
router.patch('/:id/waitlist/:email/decline', requireAuth, requireRole('organizer', 'admin'), declineWaitlist)
router.get('/:id/waitlist', requireAuth, requireRole('organizer', 'admin'), getWaitlist)
router.post('/', requireAuth, requireRole('organizer'), validateBody(createEventSchema), createEvent)
router.patch('/:id', requireAuth, requireRole('organizer', 'admin'), validateBody(updateEventSchema), updateEvent)
router.delete('/:id', requireAuth, requireRole('organizer', 'admin'), deleteEvent)
router.get('/:id/stats', requireAuth, eventStats)
router.get('/:eventId/registrations', requireAuth, requireRole('organizer', 'admin'), listEventRegistrations)
router.post('/:eventId/cover', requireAuth, requireRole('organizer', 'admin'), uploadCover.single('file'), scanUploadedFile, uploadEventCover)
router.use('/:eventId/bookmarks', bookmarkRoutes)

router.use('/:eventId/booths', boothRoutes)
router.use('/:eventId/sessions', sessionRoutes)
router.use('/:eventId/applications', applicationRoutes)
router.use('/:eventId/register', registrationRoutes)
router.use('/:eventId/announcements', announcementRoutes)

export default router

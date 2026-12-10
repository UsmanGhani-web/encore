import { Router } from 'express'
import { requireAuth, requireRole, attachUserIfPresent } from '../middleware/auth.js'
import {
  getVenueLayout,
  getPublicVenue,
  holdSeat,
  getGuestSeatHold,
  claimGuestSeatHold,
  releaseSeat,
  getAvailability,
  upsertLayout,
  cleanupExpiredHolds,
  holdSeats,
  confirmBooking,
} from '../controllers/venue.controller.js'
import { listAllBooths } from '../controllers/admin.controller.js'

const router = Router()

// Public venue info — matches legacy frontend path GET /api/venues
router.get('/', attachUserIfPresent, getPublicVenue)

// Venue booths compatibility endpoint
router.get('/booths', listAllBooths)

// Public: view layout + availability
router.get('/:eventId/layout', attachUserIfPresent, getVenueLayout)
router.get('/:eventId/availability', attachUserIfPresent, getAvailability)

// Authenticated: hold / release
router.post('/:eventId/hold', attachUserIfPresent, holdSeat)
router.post('/:eventId/guest-hold', getGuestSeatHold)
router.post('/:eventId/claim-hold', requireAuth, claimGuestSeatHold)
router.post('/:eventId/release', attachUserIfPresent, releaseSeat)
router.post('/:eventId/confirm', requireAuth, confirmBooking)

// Multiple seats hold (booking flow)
router.post('/:eventId/hold-seats', attachUserIfPresent, holdSeats)

// Admin/organizer: manage layout
router.post('/:eventId/layout', requireAuth, requireRole('organizer', 'admin'), upsertLayout)

// System: expire stale holds (cron)
router.post('/cleanup-expired-holds', requireAuth, requireRole('admin'), cleanupExpiredHolds)

// Public compatibility route (matches legacy frontend path /api/venues)
router.get('/me', attachUserIfPresent, (req, res) => {
  if (req.user) {
    res.json({ venue: { name: 'Encore', location: 'Convention Center', capacity: 5000, address: '123 Event Way', boothCount: 50 } })
  } else {
    res.status(401).json({ error: { message: 'Authentication required' } })
  }
})

export default router

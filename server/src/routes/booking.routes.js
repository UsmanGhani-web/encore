import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { myBookings, getBooking } from '../controllers/booking.controller.js'

const router = Router()

router.get('/mine', requireAuth, myBookings)
router.get('/:id', requireAuth, getBooking)

export default router
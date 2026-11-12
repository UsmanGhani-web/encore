import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import {
  createPaymentIntent,
  payPayment,
  myPayments,
  getPayment,
} from '../controllers/payment.controller.js'

const router = Router()

// Authenticated: intent → pay → status
router.get('/mine', requireAuth, myPayments)
router.post('/intent', requireAuth, createPaymentIntent)
router.post('/:id/pay', requireAuth, payPayment)
router.get('/:id', requireAuth, getPayment)

export default router
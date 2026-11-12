import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import { createReviewSchema, updateReviewSchema } from '../validators/reviewValidators.js'
import {
  createReview,
  listReviewsByEvent,
  listReviews,
  updateReview,
  deleteReview,
} from '../controllers/review.controller.js'

const router = Router()

// Public: list reviews for an event
router.get('/events/:eventId', listReviewsByEvent)
// Public: list all reviews
router.get('/', listReviews)
// Authenticated
router.post('/', requireAuth, validateBody(createReviewSchema), createReview)
router.patch('/:reviewId', requireAuth, validateBody(updateReviewSchema), updateReview)
router.delete('/:reviewId', requireAuth, deleteReview)

export default router

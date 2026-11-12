import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'
import Review from '../models/Review.js'

export const createReview = asyncHandler(async (req, res) => {
  const { eventId, rating, title, body } = req.body
  if (!eventId || !rating) throw new HttpError(400, 'Event and rating are required')
  if (rating < 1 || rating > 5) throw new HttpError(400, 'Rating must be between 1 and 5')

  const review = await Review.create({
    event: eventId,
    author: req.user._id,
    rating,
    title: title?.trim() || undefined,
    body: body?.trim() || undefined,
  })

  res.status(201).json({ review })
})

export const listReviewsByEvent = asyncHandler(async (req, res) => {
  const { eventId } = req.params
  const { page = 1, limit = 20, verified = 'false' } = req.query

  const filter = { event: eventId }
  if (verified === 'true') filter.isVerified = true

  const skip = (Number(page) - 1) * Number(limit)

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Review.countDocuments(filter),
  ])

  res.json({
    reviews,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  })
})

export const listReviews = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, verified = 'false' } = req.query
  const filter = {}
  if (verified === 'true') filter.isVerified = true

  const skip = (Number(page) - 1) * Number(limit)

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('author', 'name avatar')
      .populate('event', 'title slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Review.countDocuments(filter),
  ])

  res.json({
    reviews,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  })
})

export const updateReview = asyncHandler(async (req, res) => {
  const { reviewId } = req.params
  const { rating, title, body } = req.body

  const review = await Review.findById(reviewId)
  if (!review) throw new HttpError(404, 'Review not found')
  if (String(review.author) !== String(req.user._id)) throw new HttpError(403, 'Not your review')

  if (rating !== undefined) {
    if (rating < 1 || rating > 5) throw new HttpError(400, 'Rating must be between 1 and 5')
    review.rating = rating
  }
  if (title !== undefined) review.title = title.trim()
  if (body !== undefined) review.body = body.trim()

  await review.save()
  res.json({ review: await Review.findById(reviewId).populate('author', 'name avatar') })
})

export const deleteReview = asyncHandler(async (req, res) => {
  const { reviewId } = req.params
  const review = await Review.findById(reviewId)
  if (!review) throw new HttpError(404, 'Review not found')
  if (String(review.author) !== String(req.user._id)) throw new HttpError(403, 'Not your review')

  await Review.deleteOne({ _id: reviewId })
  res.json({ ok: true })
})

import Joi from 'joi'

export const createReviewSchema = Joi.object({
  eventId: Joi.string().length(24).required(),
  rating: Joi.number().integer().min(1).max(5).required(),
  title: Joi.string().max(120).allow(''),
  body: Joi.string().max(2000).allow(''),
})

export const updateReviewSchema = Joi.object({
  rating: Joi.number().integer().min(1).max(5).optional(),
  title: Joi.string().max(120).allow(''),
  body: Joi.string().max(2000).allow(''),
})

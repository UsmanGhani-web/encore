import { z } from 'zod'

export const createFeedbackSchema = z.object({
  name: z.string().trim().max(120).optional().default(''),
  email: z.string().trim().email().max(254).optional().or(z.literal('')),
  phone: z.string().trim().max(50).optional().default(''),
  category: z.string().trim().max(60).optional().default('general'),
  subject: z.string().trim().min(2).max(200),
  message: z.string().trim().min(2).max(4000),
})

export const respondFeedbackSchema = z.object({
  status: z.enum(['open', 'in_progress', 'resolved']),
  response: z.string().trim().max(4000).optional().default(''),
})

import { z } from 'zod'

export const createApplicationSchema = z.object({
  message: z.string().trim().max(2000).optional().default(''),
  requestedBooth: z.string().trim().length(24).optional().nullable(),
})

export const reviewApplicationSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  reviewNotes: z.string().trim().max(2000).optional().default(''),
})

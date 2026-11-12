import { z } from 'zod'

export const createBoothSchema = z.object({
  code: z.string().trim().min(1).max(20),
  category: z.string().trim().max(60).optional().default('Standard'),
  size: z.string().trim().max(20).optional().default('3x3'),
  price: z.coerce.number().min(0).max(1000000).optional().default(0),
})

export const updateBoothSchema = z.object({
  code: z.string().trim().min(1).max(20).optional(),
  category: z.string().trim().max(60).optional(),
  size: z.string().trim().max(20).optional(),
  price: z.coerce.number().min(0).max(1000000).optional(),
  status: z.enum(['available', 'pending', 'assigned']).optional(),
  assignedExhibitor: z.string().trim().nullable().optional(),
  x: z.coerce.number().min(0).max(100).optional(),
  y: z.coerce.number().min(0).max(100).optional(),
})

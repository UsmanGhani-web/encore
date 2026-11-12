import { z } from 'zod'

export const updateExhibitorProfileSchema = z.object({
  companyName: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(2000).optional(),
  categories: z.array(z.string().trim().max(60)).max(20).optional(),
  website: z.string().trim().max(200).optional(),
  contactEmail: z.union([z.string().trim().email(), z.literal('')]).optional(),
})

export const exhibitorMeetingRequestSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254).toLowerCase(),
  purpose: z.enum([
    'Commercial Partnership / Purchase',
    'Product Demonstration',
    'Executive Discussion',
    'Media & Press Inquiry',
  ]),
})

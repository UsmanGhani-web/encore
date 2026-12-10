import { z } from 'zod'

export const updateExhibitorProfileSchema = z.object({
  companyName: z.string().trim().min(2, 'Company name must be at least 2 characters').max(120),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  categories: z.array(z.string().trim().max(60)).min(1, 'At least one category is required').max(20),
  website: z.string().trim().min(3, 'Website is required').max(200),
  contactEmail: z.string().trim().email('Please provide a valid contact email address'),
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

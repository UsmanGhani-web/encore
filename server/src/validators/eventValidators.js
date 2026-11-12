import { z } from 'zod'

export const createEventSchema = z
  .object({
    title: z.string().trim().min(3).max(140),
    description: z.string().trim().max(4000).optional().default(''),
    category: z.string().trim().max(60).optional().default('General'),
    venue: z.string().trim().max(160).optional().default(''),
    address: z.string().trim().max(240).optional().default(''),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    capacity: z.coerce.number().int().min(1).max(1000000).optional().default(500),
    ticketPrice: z.coerce.number().min(0).optional().default(0),
    boothPrice: z.coerce.number().min(0).optional().default(0),
    currency: z.string().trim().max(10).optional().default('USD'),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: 'endDate must be after startDate',
    path: ['endDate'],
  })

export const updateEventSchema = z.object({
  title: z.string().trim().min(3).max(140).optional(),
  description: z.string().trim().max(4000).optional(),
  category: z.string().trim().max(60).optional(),
  venue: z.string().trim().max(160).optional(),
  address: z.string().trim().max(240).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  capacity: z.coerce.number().int().min(1).max(1000000).optional(),
  ticketPrice: z.coerce.number().min(0).optional(),
  boothPrice: z.coerce.number().min(0).optional(),
  currency: z.string().trim().max(10).optional(),
  status: z.enum(['draft', 'published', 'cancelled', 'completed']).optional(),
  dateChangeReason: z.string().trim().max(500).optional(),
  passDesign: z.object({
    theme: z.string().trim().max(50).optional(),
    badgeTitle: z.string().trim().max(100).optional(),
    sampleDelegateName: z.string().trim().max(100).optional(),
    vipPrice: z.coerce.number().min(0).optional(),
    delegatePrice: z.coerce.number().min(0).optional(),
    customAccent: z.string().trim().max(30).optional(),
    perks: z.array(z.string().trim().max(100)).optional(),
  }).optional(),
})

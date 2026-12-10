import { z } from 'zod'

export const createSessionSchema = z
  .object({
    title: z.string().trim().min(3).max(140),
    description: z.string().trim().max(2000).optional().default(''),
    speaker: z.string().trim().max(120).optional().default(''),
    speakerImage: z.string().trim().max(2000000).optional().default(''),
    room: z.string().trim().max(80).optional().default(''),
    startTime: z.coerce.date(),
    endTime: z.coerce.date(),
    capacity: z.preprocess(
      (val) => (val === '' || val === null || val === undefined ? undefined : val),
      z.coerce.number().int().min(1).max(100000).optional().default(100)
    ),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: 'endTime must be after startTime',
    path: ['endTime'],
  })

export const updateSessionSchema = z.object({
  title: z.string().trim().min(3).max(140).optional(),
  description: z.string().trim().max(2000).optional(),
  speaker: z.string().trim().max(120).optional(),
  speakerImage: z.string().trim().max(2000000).optional(),
  room: z.string().trim().max(80).optional(),
  startTime: z.coerce.date().optional(),
  endTime: z.coerce.date().optional(),
  capacity: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : val),
    z.coerce.number().int().min(1).max(100000).optional()
  ),
  status: z.enum(['scheduled', 'cancelled']).optional(),
})

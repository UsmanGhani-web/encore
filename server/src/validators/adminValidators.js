import { z } from 'zod'

export const setUserStatusSchema = z.object({
  accountStatus: z.enum(['active', 'suspended']),
})

export const setOrganizerStatusSchema = z.object({
  organizerStatus: z.enum(['pending', 'approved', 'suspended']),
})

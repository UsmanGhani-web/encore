import { z } from 'zod'

export const broadcastNotificationSchema = z.object({
  title: z.string().trim().min(3).max(140),
  message: z.string().trim().min(1).max(4000),
  audience: z.enum(['all', 'attendees', 'organizers', 'exhibitors']),
})

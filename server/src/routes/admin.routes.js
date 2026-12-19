import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import { z } from 'zod'
import { setUserStatusSchema, setOrganizerStatusSchema } from '../validators/adminValidators.js'
import {
  listUsers,
  setUserStatus,
  setOrganizerStatus,
  listAllEvents,
  listAllApplications,
  listAllBooths,
  listAllSessions,
  listAuditLogs,
  listPendingOrganizers,
  platformStats,
  backupDatabase,
} from '../controllers/admin.controller.js'
import { listInquiries, resolveInquiry } from '../controllers/inquiry.controller.js'
import { readSettings, updateSettings } from '../controllers/settings.controller.js'
import { verifySmtp, sendEmail } from '../services/emailService.js'

const router = Router()
router.use(requireAuth, requireRole('admin'))

const settingsSchema = z.object({
  siteName: z.string().trim().min(1).max(80).optional(),
  supportEmail: z.string().trim().email().optional(),
  allowOrganizerRegistration: z.boolean().optional(),
  maintenanceMode: z.boolean().optional(),
  maintenanceMessage: z.string().trim().max(500).optional(),
})

router.get('/stats', platformStats)
router.get('/users', listUsers)
router.patch('/users/:id/status', validateBody(setUserStatusSchema), setUserStatus)
router.patch('/users/:id/organizer-status', validateBody(setOrganizerStatusSchema), setOrganizerStatus)
router.get('/inquiries', listInquiries)
router.patch('/inquiries/:id/resolve', resolveInquiry)
router.get('/events', listAllEvents)
router.get('/applications', listAllApplications)
router.get('/booths', listAllBooths)
router.get('/sessions', listAllSessions)
router.get('/audit-logs', listAuditLogs)
router.get('/logs', listAuditLogs)
router.get('/pending-organizers', listPendingOrganizers)
router.get('/settings', readSettings)
router.patch('/settings', validateBody(settingsSchema), updateSettings)

// Database backup endpoint - admin only
router.get('/backup', backupDatabase)

// SMTP verification endpoint
router.get('/smtp-status', async (req, res) => {
  const status = await verifySmtp()
  res.json({ smtp: status })
})

// Test email endpoint
router.post('/test-email', async (req, res) => {
  const { to } = req.body
  if (!to) return res.status(400).json({ error: 'Email address required' })
  
  const result = await sendEmail({
    to,
    subject: 'Encore SMTP Test',
    text: 'This is a test email from Encore to verify SMTP configuration.',
    html: '<p>This is a test email from <strong>Encore</strong> to verify SMTP configuration.</p>',
  })
  
  res.json({ sent: result.sent, simulated: result.simulated, fallback: result.fallback })
})

export default router

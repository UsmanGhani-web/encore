import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import { broadcastNotificationSchema } from '../validators/notificationValidators.js'
import {
  broadcastNotifications,
  listNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  updateNotification,
  deleteNotification,
  clearAllNotifications,
} from '../controllers/notification.controller.js'

const router = Router()

router.post('/broadcast', requireAuth, requireRole('admin'), validateBody(broadcastNotificationSchema), broadcastNotifications)
router.post('/abandoned-cart', requireAuth, async (req, res) => {
  const { items } = req.body
  if (!items || !items.length) return res.json({ ok: true })

  try {
    const { sendEmail, abandonedCartReminderEmail } = await import('../services/emailService.js')
    const { notify } = await import('../services/notificationService.js')
    const { env } = await import('../config/env.js')

    const emailData = abandonedCartReminderEmail({
      name: req.user.name,
      items,
      cartUrl: `${env.clientUrl}/cart`,
      clientUrl: env.clientUrl,
    })

    await sendEmail({
      to: req.user.email,
      subject: emailData.subject,
      html: emailData.html,
      text: emailData.text,
    }).catch((err) => console.warn('[abandonedCart] email warning:', err.message))

    await notify({
      recipient: req.user._id,
      type: 'cart.reminder',
      title: 'Forgotten Items in Your Cart',
      message: `You have ${items.length} unconfirmed ticket pass(es) waiting in your cart. Complete checkout before allocation expires.`,
      relatedEntityType: 'Cart',
    }).catch(() => {})
  } catch (err) {
    console.warn('[abandonedCart] error:', err.message)
  }

  res.json({ ok: true, message: 'Abandoned cart reminder processed' })
})
router.get('/', requireAuth, listNotifications)
router.patch('/read-all', requireAuth, markAllNotificationsRead)
router.delete('/', requireAuth, clearAllNotifications)
router.patch('/:id/read', requireAuth, markNotificationRead)
router.patch('/:id', requireAuth, updateNotification)
router.delete('/:id', requireAuth, deleteNotification)

export default router

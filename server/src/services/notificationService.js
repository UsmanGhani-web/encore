import Notification from '../models/Notification.js'
import User from '../models/User.js'
import { sendEmail, notificationEmail } from './emailService.js'

export async function notify({ recipient, type, title, message, relatedEntityType, relatedEntityId, senderRole, sender }) {
  const notification = await Notification.create({
    recipient,
    type,
    title,
    message,
    senderRole: senderRole || (type?.startsWith('admin.') ? 'admin' : type?.startsWith('organizer.') ? 'organizer' : 'system'),
    sender: sender ?? null,
    relatedEntityType: relatedEntityType ?? null,
    relatedEntityId: relatedEntityId ?? null,
  })

  // Best-effort — email delivery must never block or fail the triggering request.
  User.findById(recipient)
    .select('email')
    .then((user) => {
      if (user?.email) {
        const mail = notificationEmail({ title, message })
        return sendEmail({ to: user.email, subject: mail.subject, html: mail.html, text: mail.text })
      }
    })
    .catch(() => {})

  return notification
}

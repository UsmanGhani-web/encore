import Notification from '../models/Notification.js'
import User from '../models/User.js'
import { sendEmail } from './emailService.js'

export async function notify({ recipient, type, title, message, relatedEntityType, relatedEntityId }) {
  const notification = await Notification.create({
    recipient,
    type,
    title,
    message,
    relatedEntityType: relatedEntityType ?? null,
    relatedEntityId: relatedEntityId ?? null,
  })

  // Best-effort — email delivery must never block or fail the triggering request.
  User.findById(recipient)
    .select('email')
    .then((user) => {
      if (user?.email) return sendEmail({ to: user.email, subject: title, text: message ?? title })
    })
    .catch(() => {})

  return notification
}

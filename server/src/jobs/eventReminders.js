import cron from 'node-cron'
import Event from '../models/Event.js'
import EventRegistration from '../models/EventRegistration.js'
import { eventReminderEmail, eventReminderEmail1Day, sendEmail } from '../services/emailService.js'

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * Event Reminder Service:
 * 1) Reminds attendees 3 days prior.
 * 2) Reminds attendees 1 day prior (tomorrow) with express badge & schedule check-in.
 */
export async function runEventRemindersCheck() {
  try {
    const now = Date.now()

    // ─── 1) ONE DAY BEFORE REMINDER (Events starting within 12 - 36 hours) ───
    const oneDayEvents = await Event.find({
      status: 'published',
      startDate: {
        $gte: new Date(now + 12 * 60 * 60 * 1000),
        $lte: new Date(now + 36 * 60 * 60 * 1000),
      },
      reminders1DaySent: { $ne: true },
    }).lean()

    for (const event of oneDayEvents) {
      const registrations = await EventRegistration.find({ event: event._id, status: 'registered' })
        .populate('attendee', 'name email')
        .lean()

      let sentCount = 0
      for (const reg of registrations) {
        if (!reg.attendee?.email) continue
        const mail = eventReminderEmail1Day({
          name: reg.attendee.name || 'Attendee',
          event,
          dateRange: `${new Date(event.startDate).toLocaleDateString()} – ${new Date(event.endDate).toLocaleDateString()}`,
          venue: event.venue,
          reminderText: `Your event starts tomorrow. Please have your QR badge ready for express check-in!`,
        })
        await sendEmail({ to: reg.attendee.email, subject: mail.subject, html: mail.html, text: mail.text }).catch(() => {})
        sentCount += 1
      }

      await Event.updateOne({ _id: event._id }, { $set: { reminders1DaySent: true } })
      console.log(`[eventReminders:1Day] Sent 1-day reminders to ${sentCount} attendee(s) for "${event.title}"`)
    }

    // ─── 2) THREE DAYS BEFORE REMINDER ───
    const threeDayEvents = await Event.find({
      status: 'published',
      startDate: {
        $gte: new Date(now + 2.5 * DAY_MS),
        $lte: new Date(now + 4 * DAY_MS),
      },
      remindersSent: { $ne: true },
    }).lean()

    for (const event of threeDayEvents) {
      const registrations = await EventRegistration.find({ event: event._id, status: 'registered' })
        .populate('attendee', 'name email')
        .lean()

      let sentCount = 0
      for (const reg of registrations) {
        if (!reg.attendee?.email) continue
        const mail = eventReminderEmail({
          name: reg.attendee.name || 'Attendee',
          event,
          dateRange: `${new Date(event.startDate).toLocaleDateString()} – ${new Date(event.endDate).toLocaleDateString()}`,
          venue: event.venue,
          reminderText: `We look forward to seeing you at ${event.title}!`,
        })
        await sendEmail({ to: reg.attendee.email, subject: mail.subject, html: mail.html, text: mail.text }).catch(() => {})
        sentCount += 1
      }

      await Event.updateOne({ _id: event._id }, { $set: { remindersSent: true } })
      console.log(`[eventReminders:3Day] Sent 3-day reminders to ${sentCount} attendee(s) for "${event.title}"`)
    }
  } catch (err) {
    console.error('[eventReminders] Job error:', err.message)
  }
}

export const startEventReminderJob = () => {
  // Run daily at 08:00 local server time
  cron.schedule('0 8 * * *', async () => {
    await runEventRemindersCheck()
  })

  // Also run an initial check 10 seconds after server boot
  setTimeout(() => {
    runEventRemindersCheck().catch(() => {})
  }, 10000)

  console.log('[eventReminders] Daily reminder job scheduled (runs at 08:00 & on boot)')
}

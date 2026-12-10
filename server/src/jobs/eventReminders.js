import cron from 'node-cron'
import Event from '../models/Event.js'
import EventRegistration from '../models/EventRegistration.js'
import { eventReminderEmail, eventReminderEmail1Day, sendEmail } from '../services/emailService.js'

const DAY_MS = 24 * 60 * 60 * 1000
const ONE_DAY_WINDOW_MS = 36 * 60 * 60 * 1000

async function sendWindowReminders({ events, regField, eventFlag, label, buildMail }) {
  for (const event of events) {
    const registrations = await EventRegistration.find({
      event: event._id,
      status: 'registered',
      [regField]: null,
    })
      .populate('attendee', 'name email')
      .lean()

    let sentCount = 0
    let hasError = false

    for (const reg of registrations) {
      const recipientEmail = reg.attendee?.email || reg.badgeInfo?.email
      if (!recipientEmail) continue

      const recipientName = reg.attendee?.name || reg.badgeInfo?.fullName || 'Attendee'
      const mail = buildMail(event, recipientName)

      let result
      try {
        result = await sendEmail({
          to: recipientEmail,
          subject: mail.subject,
          html: mail.html,
          text: mail.text,
        })
      } catch (err) {
        result = { error: err.message }
      }

      if (result && !result.error) {
        await EventRegistration.updateOne(
          { _id: reg._id },
          { $set: { [regField]: new Date() } },
        )
        sentCount += 1
      } else {
        hasError = true
        console.warn(`[eventReminders:${label}] Failed to send to ${recipientEmail}: ${result?.error || 'unknown error'}`)
      }
    }

    if (sentCount > 0 && !hasError) {
      await Event.updateOne({ _id: event._id }, { $set: { [eventFlag]: true } })
    }
    if (sentCount > 0) {
      console.log(`[eventReminders:${label}] Sent ${label} reminders to ${sentCount} attendee(s) for "${event.title}"`)
    }
  }
}

/**
 * Event Reminder Service:
 * 1) Reminds attendees within 36 hours of event start (1-day reminder).
 * 2) Reminds attendees 36 hours to 4 days before event start (3-day reminder).
 */
export async function runEventRemindersCheck() {
  try {
    const now = Date.now()

    // ─── 1) ONE DAY BEFORE REMINDER (Events starting within (now, now + 36h]) ───
    const oneDayEvents = await Event.find({
      status: 'published',
      startDate: {
        $gt: new Date(now),
        $lte: new Date(now + ONE_DAY_WINDOW_MS),
      },
    }).lean()

    await sendWindowReminders({
      events: oneDayEvents,
      regField: 'reminder1DaySentAt',
      eventFlag: 'reminders1DaySent',
      label: '1Day',
      buildMail: (event, name) =>
        eventReminderEmail1Day({
          name,
          event,
          dateRange: `${new Date(event.startDate).toLocaleDateString()} – ${new Date(event.endDate).toLocaleDateString()}`,
          venue: event.venue,
          reminderText: 'Your event starts tomorrow. Please have your QR badge ready for express check-in!',
        }),
    })

    // ─── 2) THREE DAYS BEFORE REMINDER (Events starting within (now + 36h, now + 4d]) ───
    const threeDayEvents = await Event.find({
      status: 'published',
      startDate: {
        $gt: new Date(now + ONE_DAY_WINDOW_MS),
        $lte: new Date(now + 4 * DAY_MS),
      },
    }).lean()

    await sendWindowReminders({
      events: threeDayEvents,
      regField: 'reminder3DaySentAt',
      eventFlag: 'remindersSent',
      label: '3Day',
      buildMail: (event, name) =>
        eventReminderEmail({
          name,
          event,
          dateRange: `${new Date(event.startDate).toLocaleDateString()} – ${new Date(event.endDate).toLocaleDateString()}`,
          venue: event.venue,
          reminderText: `We look forward to seeing you at ${event.title}!`,
        }),
    })
  } catch (err) {
    console.error('[eventReminders] Job error:', err.message)
  }
}

export const startEventReminderJob = () => {
  if (process.env.NODE_ENV === 'test' || process.env.VITEST) {
    return
  }

  // Run every 15 minutes
  cron.schedule('*/15 * * * *', async () => {
    await runEventRemindersCheck()
  })

  // Also run an initial check 10 seconds after server boot
  setTimeout(() => {
    runEventRemindersCheck().catch(() => {})
  }, 10000)

  console.log('[eventReminders] Reminder job scheduled (every 15 minutes & on boot)')
}

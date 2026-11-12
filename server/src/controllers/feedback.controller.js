import Feedback from '../models/Feedback.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'
import { notify } from '../services/notificationService.js'
import { contactFormEmail, sendEmail } from '../services/emailService.js'
import { env } from '../config/env.js'

export const createFeedback = asyncHandler(async (req, res) => {
  const { name = '', email = '', phone = '', category = 'general', subject, message } = req.body
  const senderName = name.trim() || req.user?.name || 'Valued Guest'
  const senderEmail = email.trim() || req.user?.email || ''

  const record = await Feedback.create({
    submittedBy: req.user?._id || null,
    name: senderName,
    email: senderEmail,
    phone,
    category,
    subject,
    message,
  })

  // Send contact acknowledgement email to user if email is provided
  if (senderEmail) {
    try {
      const mail = contactFormEmail({
        name: senderName,
        email: senderEmail,
        department: category,
        subject,
        message,
      })
      await sendEmail({
        to: senderEmail,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      })
    } catch (err) {
      console.warn('[feedback] user email dispatch caught:', err.message)
    }
  }

  // Also notify platform admin if configured
  try {
    const adminEmail = env.smtp.from.includes('<')
      ? env.smtp.from.match(/<([^>]+)>/)?.[1]
      : env.smtp.from
    if (adminEmail && senderEmail) {
      await sendEmail({
        to: adminEmail,
        replyTo: senderEmail,
        subject: `[Encore ${category.toUpperCase()}] Inquiry from ${senderName}: ${subject}`,
        text: `New inquiry received from ${senderName} (${senderEmail}, phone: ${phone || 'N/A'})\n\nSubject: ${subject}\nCategory: ${category}\n\nMessage:\n${message}`,
      })
    }
  } catch (err) {
    console.warn('[feedback] admin notification caught:', err.message)
  }

  res.status(201).json({ success: true, id: record._id })
})

export const listAllFeedback = asyncHandler(async (req, res) => {
  const feedback = await Feedback.find().populate('submittedBy', 'name email role').sort({ createdAt: -1 })
  res.json({ feedback })
})

export const respondToFeedback = asyncHandler(async (req, res) => {
  const feedback = await Feedback.findById(req.params.id)
  if (!feedback) throw new HttpError(404, 'Feedback not found')

  feedback.status = req.body.status
  feedback.response = req.body.response
  await feedback.save()

  if (feedback.submittedBy) {
    await notify({
      recipient: feedback.submittedBy,
      type: 'feedback.responded',
      title: `Support update: ${feedback.subject}`,
      message: req.body.response || `Your request status changed to ${req.body.status}.`,
      relatedEntityType: 'Feedback',
      relatedEntityId: feedback._id,
    })
  }

  // Also send email update if email is present
  const targetEmail = feedback.email || feedback.submittedBy?.email
  if (targetEmail) {
    try {
      await sendEmail({
        to: targetEmail,
        subject: `Response to your inquiry: ${feedback.subject}`,
        text: `Hello ${feedback.name || 'there'},\n\nWe have updated your inquiry "${feedback.subject}":\n\nStatus: ${feedback.status}\nResponse:\n${feedback.response}\n\nThank you for choosing Encore.`,
      })
    } catch (err) {
      console.warn('[feedback] response email failed:', err.message)
    }
  }

  res.json({ feedback })
})

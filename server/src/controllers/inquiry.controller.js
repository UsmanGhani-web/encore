import AccountInquiry from '../models/AccountInquiry.js'
import User from '../models/User.js'
import Booth from '../models/Booth.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'
import { sendEmail, appealReceivedEmail, appealResolvedEmail } from '../services/emailService.js'
import { recordAudit } from '../services/auditService.js'
import { env } from '../config/env.js'

/**
 * Submit an account suspension review inquiry (public/suspended user)
 */
export const submitInquiry = asyncHandler(async (req, res) => {
  const { email, appealReason } = req.body

  if (!email || !appealReason) {
    throw new HttpError(400, 'Email and appealReason are required')
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() })
  if (!user) {
    throw new HttpError(404, 'No account found with this email address')
  }

  if (user.accountStatus !== 'suspended') {
    throw new HttpError(400, 'This account is currently active and does not require a suspension appeal')
  }

  // Check if a pending inquiry already exists
  const existingPending = await AccountInquiry.findOne({ user: user._id, status: 'pending' })
  if (existingPending) {
    throw new HttpError(409, 'An appeal for this account is already pending compliance review')
  }

  const inquiry = await AccountInquiry.create({
    user: user._id,
    email: user.email,
    name: user.name,
    role: user.role,
    appealReason: appealReason.trim(),
    status: 'pending',
  })

  // Send acknowledgement email to user
  const mail = appealReceivedEmail({
    name: user.name,
    email: user.email,
    clientUrl: env.clientUrl,
  })
  await sendEmail({
    to: user.email,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
  }).catch((err) => console.warn('[inquiry] receipt email failed:', err.message))

  await recordAudit({
    actor: user._id,
    action: 'account.appeal_submitted',
    entityType: 'AccountInquiry',
    entityId: inquiry._id,
    metadata: { email: user.email, role: user.role },
  })

  res.status(201).json({
    ok: true,
    message: 'Your inquiry has been submitted. Our compliance team will deliver a decision within 24 hours.',
    inquiry,
  })
})

/**
 * List all inquiries (Admin only)
 */
export const listInquiries = asyncHandler(async (req, res) => {
  const { status } = req.query
  const filter = status ? { status } : {}
  const inquiries = await AccountInquiry.find(filter)
    .populate('user', 'name email role accountStatus organizerStatus companyName')
    .sort({ createdAt: -1 })
  res.json({ inquiries })
})

/**
 * Resolve an inquiry (Admin only)
 * Decision: 'reinstate' | 'ban'
 */
export const resolveInquiry = asyncHandler(async (req, res) => {
  const { id } = req.params
  const { decision, reasoning } = req.body

  if (!['reinstate', 'ban'].includes(decision)) {
    throw new HttpError(400, "Decision must be 'reinstate' or 'ban'")
  }

  const inquiry = await AccountInquiry.findById(id).populate('user')
  if (!inquiry) throw new HttpError(404, 'Inquiry not found')

  const targetUser = await User.findById(inquiry.user._id)
  if (!targetUser) throw new HttpError(404, 'Associated user account not found')

  if (decision === 'reinstate') {
    targetUser.accountStatus = 'active'
    if (targetUser.role === 'organizer' && targetUser.organizerStatus === 'suspended') {
      targetUser.organizerStatus = 'approved'
    }
    await targetUser.save()

    // Unfreeze booths if exhibitor
    if (targetUser.role === 'exhibitor') {
      await Booth.updateMany(
        { assignedExhibitor: targetUser._id, status: 'frozen' },
        { status: 'assigned' }
      )
    }

    inquiry.status = 'reinstated'
  } else {
    // Ban confirmed
    targetUser.accountStatus = 'suspended'
    await targetUser.save()

    // Keep booths frozen
    if (targetUser.role === 'exhibitor') {
      await Booth.updateMany(
        { assignedExhibitor: targetUser._id },
        { status: 'frozen' }
      )
    }

    inquiry.status = 'banned'
  }

  inquiry.adminNotes = reasoning || ''
  inquiry.resolvedBy = req.user._id
  inquiry.resolvedAt = new Date()
  await inquiry.save()

  // Send email to user with official reasoning
  const mail = appealResolvedEmail({
    name: targetUser.name,
    email: targetUser.email,
    decision,
    reasoning,
    clientUrl: env.clientUrl,
  })
  await sendEmail({
    to: targetUser.email,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
  }).catch((err) => console.warn('[inquiry] resolution email failed:', err.message))

  await recordAudit({
    actor: req.user._id,
    action: decision === 'reinstate' ? 'account.appeal_reinstated' : 'account.appeal_banned',
    entityType: 'AccountInquiry',
    entityId: inquiry._id,
    metadata: {
      userId: targetUser._id,
      email: targetUser.email,
      decision,
      reasoning,
    },
  })

  res.json({
    ok: true,
    message: `Account appeal resolved as ${decision === 'reinstate' ? 'REINSTATED' : 'BANNED'}. Notification email dispatched.`,
    inquiry,
    user: targetUser,
  })
})


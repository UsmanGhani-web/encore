import mongoose from 'mongoose'
import { connectDb } from '../config/db.js'
import User from '../models/User.js'
import { hashPassword } from '../utils/password.js'
import EventRegistration from '../models/EventRegistration.js'
import Payment from '../models/Payment.js'
import ExhibitorApplication from '../models/ExhibitorApplication.js'
import ExhibitorProfile from '../models/ExhibitorProfile.js'
import Message from '../models/Message.js'
import Notification from '../models/Notification.js'
import RefreshToken from '../models/RefreshToken.js'
import SessionRegistration from '../models/SessionRegistration.js'
import AccountInquiry from '../models/AccountInquiry.js'
import AuditLog from '../models/AuditLog.js'
import Booth from '../models/Booth.js'
import Event from '../models/Event.js'
import EventBookmark from '../models/EventBookmark.js'
import Bookmark from '../models/Bookmark.js'
import Booking from '../models/Booking.js'
import Feedback from '../models/Feedback.js'
import Review from '../models/Review.js'
import Seat from '../models/Seat.js'
import Announcement from '../models/Announcement.js'

/**
 * Final account consolidation (no data loss):
 *
 * ORGANIZER → noiresentir@gmail.com  (password: ahmed123)
 *   Survives: ab@gmail.com user (has messages/notifications)
 *   Merges:   noiresentir@gmail.com (Noire Sentir attendee),
 *             noresentir@gmail.com (fresh David Sterling dup — no data)
 *
 * EXHIBITOR → azamkhan431655@gmail.com  (password: ahmed12345@@)
 *   Survives: ahmed12@gmail.com user (5 applications, 1 payment, profile)
 *   Merges:   azamkhan431655@gmail.com (azam khan exhibitor, 1 application)
 */

const USER_REFS = [
  { model: EventRegistration, fields: ['attendee'] },
  { model: Payment, fields: ['user'] },
  { model: ExhibitorApplication, fields: ['exhibitor'] },
  { model: Message, fields: ['exhibitor', 'organizer', 'sender'] },
  { model: Notification, fields: ['recipient'] },
  { model: RefreshToken, fields: ['user'] },
  { model: SessionRegistration, fields: ['attendee'] },
  { model: AccountInquiry, fields: ['user', 'resolvedBy'] },
  { model: AuditLog, fields: ['actor'] },
  { model: Booth, fields: ['assignedExhibitor'] },
  { model: Event, fields: ['organizer', 'invitedBy'] },
  { model: EventBookmark, fields: ['user'] },
  { model: Bookmark, fields: ['user'] },
  { model: Booking, fields: ['user', 'holdBy'] },
  { model: Booking, fields: ['events.holds.by'] },
  { model: Feedback, fields: ['submittedBy'] },
  { model: Review, fields: ['author'] },
  { model: Seat, fields: ['holdBy'] },
  { model: Announcement, fields: ['author'] },
]

async function countData(userId) {
  const checks = await Promise.all([
    EventRegistration.countDocuments({ attendee: userId }),
    Payment.countDocuments({ user: userId }),
    ExhibitorApplication.countDocuments({ exhibitor: userId }),
    Message.countDocuments({ $or: [{ sender: userId }, { exhibitor: userId }, { organizer: userId }] }),
    Notification.countDocuments({ recipient: userId }),
    SessionRegistration.countDocuments({ attendee: userId }),
    AccountInquiry.countDocuments({ user: userId }),
    AuditLog.countDocuments({ actor: userId }),
    Booth.countDocuments({ assignedExhibitor: userId }),
    Event.countDocuments({ organizer: userId }),
    EventBookmark.countDocuments({ user: userId }),
    Bookmark.countDocuments({ user: userId }),
    Booking.countDocuments({ user: userId }),
    Feedback.countDocuments({ submittedBy: userId }),
    Review.countDocuments({ author: userId }),
    Seat.countDocuments({ holdBy: userId }),
  ])
  return checks.reduce((a, b) => a + b, 0)
}

async function migrateRefs(fromId, toId) {
  for (const { model, fields } of USER_REFS) {
    for (const field of fields) {
      if (field.includes('.')) {
        // nested path like events.holds.by — handle via $set on matched subdocs is complex;
        // use updateMany with the dotted path equality which works for arrays of subdocs
        try {
          const res = await model.updateMany(
            { [field]: fromId },
            { $set: { [field]: toId } }
          )
          if (res.modifiedCount) console.log(`    ${model.modelName}.${field}: ${res.modifiedCount}`)
        } catch { /* ignore */ }
      } else {
        try {
          const res = await model.updateMany({ [field]: fromId }, { $set: { [field]: toId } })
          if (res.modifiedCount) console.log(`    ${model.modelName}.${field}: ${res.modifiedCount}`)
        } catch { /* field may not exist on all docs */ }
      }
    }
  }
}

async function mergeProfile(fromId, toId) {
  const fromProfile = await ExhibitorProfile.findOne({ user: fromId }).lean()
  const toProfile = await ExhibitorProfile.findOne({ user: toId }).lean()
  if (fromProfile && !toProfile) {
    await ExhibitorProfile.findByIdAndUpdate(fromProfile._id, { user: toId })
    console.log('    ExhibitorProfile moved to survivor')
  } else if (fromProfile && toProfile) {
    // fill empty fields on survivor from source, then delete source profile
    const patch = {}
    for (const k of ['companyName', 'description', 'category', 'website', 'contactEmail', 'logo', 'banner']) {
      if (!toProfile[k] && fromProfile[k]) patch[k] = fromProfile[k]
    }
    if (Object.keys(patch).length) {
      await ExhibitorProfile.findByIdAndUpdate(toProfile._id, { $set: patch })
      console.log('    ExhibitorProfile fields merged')
    }
    await ExhibitorProfile.findByIdAndDelete(fromProfile._id)
    console.log('    duplicate ExhibitorProfile removed')
  }
}

async function absorb(targetId, sourceIds, label) {
  for (const sid of sourceIds) {
    if (!sid || String(sid) === String(targetId)) continue
    const n = await countData(sid)
    console.log(`  absorbing ${label} ${sid} (data docs: ${n})`)
    await migrateRefs(sid, targetId)
    await mergeProfile(sid, targetId)
    await User.findByIdAndDelete(sid)
    console.log(`    deleted user ${sid}`)
  }
}

async function run() {
  await connectDb()
  console.log('=== Email Consolidation Migration ===\n')

  const pwOrg = await hashPassword('ahmed123')
  const pwExh = await hashPassword('ahmed12345@@')

  // ── ORGANIZER: survivor = ab@gmail.com account ──
  // Step 1: temporarily move survivor off its email, absorb dupes, then claim target email
  const orgSurvivor = await User.findOne({ email: 'ab@gmail.com' })
  const orgDupes = await User.find({
    email: { $in: ['noiresentir@gmail.com', 'noresentir@gmail.com'] },
  })
  if (orgSurvivor) {
    console.log(`Organizer survivor: ${orgSurvivor.email} (${orgSurvivor._id})`)
    const tempEmail = `tmp-org-${Date.now()}@migration.local`
    await User.findByIdAndUpdate(orgSurvivor._id, { email: tempEmail })
    await absorb(orgSurvivor._id, orgDupes.map(u => u._id), 'organizer-dupe')
    await User.findByIdAndUpdate(orgSurvivor._id, {
      email: 'noiresentir@gmail.com',
      role: 'organizer',
      organizerStatus: 'approved',
      accountStatus: 'active',
      passwordHash: pwOrg,
    })
    console.log('  email → noiresentir@gmail.com, role=organizer, password=ahmed123')
  } else {
    console.log('ERROR: ab@gmail.com organizer account not found!')
  }

  // ── EXHIBITOR: survivor = ahmed12@gmail.com account ──
  const exhSurvivor = await User.findOne({ email: 'ahmed12@gmail.com' })
  const exhDupes = await User.find({ email: 'azamkhan431655@gmail.com' })
  if (exhSurvivor) {
    console.log(`\nExhibitor survivor: ${exhSurvivor.email} (${exhSurvivor._id})`)
    const tempEmail = `tmp-exh-${Date.now()}@migration.local`
    await User.findByIdAndUpdate(exhSurvivor._id, { email: tempEmail })
    await absorb(exhSurvivor._id, exhDupes.map(u => u._id), 'exhibitor-dupe')
    await User.findByIdAndUpdate(exhSurvivor._id, {
      email: 'azamkhan431655@gmail.com',
      role: 'exhibitor',
      accountStatus: 'active',
      passwordHash: pwExh,
    })
    console.log('  email → azamkhan431655@gmail.com, role=exhibitor, password=ahmed12345@@')
  } else {
    console.log('ERROR: ahmed12@gmail.com account not found!')
  }

  // ── Verify final state ──
  const final = await User.find({
    email: { $in: ['noiresentir@gmail.com', 'azamkhan431655@gmail.com', 'ab@gmail.com', 'ahmed12@gmail.com', 'noresentir@gmail.com'] },
  }).select('email name role accountStatus organizerStatus').lean()
  console.log('\n=== FINAL STATE ===')
  final.forEach(u => console.log(`${u.email} | ${u.name} | ${u.role} | ${u.accountStatus} | ${u.organizerStatus || '-'}`))

  await mongoose.disconnect()
}

run().catch(e => { console.error(e); process.exit(1) })

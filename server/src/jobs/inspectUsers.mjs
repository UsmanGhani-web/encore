import mongoose from 'mongoose'
import { connectDb } from '../config/db.js'
import User from '../models/User.js'
import EventRegistration from '../models/EventRegistration.js'
import Payment from '../models/Payment.js'
import ExhibitorApplication from '../models/ExhibitorApplication.js'
import ExhibitorProfile from '../models/ExhibitorProfile.js'
import Message from '../models/Message.js'
import Notification from '../models/Notification.js'
import RefreshToken from '../models/RefreshToken.js'
import SessionRegistration from '../models/SessionRegistration.js'

const TARGETS = ['ab@gmail.com', 'noresentir@gmail.com', 'ahmed12@gmail.com', 'azamkhan431655@gmail.com', 'sarah.attendee@encore.dev']

async function run() {
  await connectDb()
  const users = await User.find({ email: { $in: TARGETS } }).lean()
  console.log('=== TARGET USERS ===')
  for (const u of users) {
    console.log(`\n${u.email} | ${u.name} | role=${u.role} | status=${u.accountStatus} | orgStatus=${u.organizerStatus || '-'} | id=${u._id}`)
    const id = u._id
    const [regs, pays, apps, msgs, notifs, sessions] = await Promise.all([
      EventRegistration.countDocuments({ $or: [{ user: id }, { attendee: id }, { registrant: id }] }),
      Payment.countDocuments({ $or: [{ user: id }, { payer: id }, { attendee: id }] }),
      ExhibitorApplication.countDocuments({ $or: [{ exhibitor: id }, { user: id }, { applicant: id }] }),
      Message.countDocuments({ $or: [{ sender: id }, { recipient: id }, { from: id }, { to: id }] }),
      Notification.countDocuments({ user: id }),
      SessionRegistration.countDocuments({ $or: [{ user: id }, { attendee: id }] }),
    ])
    const profile = await ExhibitorProfile.findOne({ user: id }).lean()
    console.log(`  registrations=${regs} payments=${pays} applications=${apps} messages=${msgs} notifications=${notifs} sessionRegs=${sessions} profile=${profile ? 'yes' : 'no'}`)
  }

  // Also list ALL users briefly to see the landscape
  const all = await User.find({}).select('email name role').lean()
  console.log('\n=== ALL USERS ===')
  all.forEach(u => console.log(`${u.email} | ${u.name} | ${u.role}`))
  await mongoose.disconnect()
}
run().catch(e => { console.error(e); process.exit(1) })

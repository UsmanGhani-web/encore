import mongoose from 'mongoose'
import { connectDb } from '../config/db.js'
import User from '../models/User.js'
import ExhibitorProfile from '../models/ExhibitorProfile.js'
import { hashPassword } from '../utils/password.js'

const DEMO_PASSWORD = 'Password123!'

const USERS = [
  // ── Organizers ──────────────────────────────────────────────
  {
    name: 'Sarah Jenkins',
    email: 'sarah.organizer@encore.dev',
    role: 'organizer',
    organizerStatus: 'approved',
    accountStatus: 'active',
  },
  {
    name: 'David Sterling',
    email: 'david.summit@encore.dev',
    role: 'organizer',
    organizerStatus: 'approved',
    accountStatus: 'active',
  },
  {
    name: 'Elena Rostova',
    email: 'elena.events@encore.dev',
    role: 'organizer',
    organizerStatus: 'pending',
    accountStatus: 'active',
  },
  {
    name: 'Robert Vance',
    email: 'robert.vance@encore.dev',
    role: 'organizer',
    organizerStatus: 'suspended',
    accountStatus: 'suspended',
  },

  // ── Exhibitors ──────────────────────────────────────────────
  {
    name: 'Marcus Thorne',
    email: 'quantum.exhibitor@encore.dev',
    role: 'exhibitor',
    companyName: 'Quantum Dynamics Tech',
    accountStatus: 'active',
  },
  {
    name: 'Aisha Al-Mansoor',
    email: 'lumina.exhibitor@encore.dev',
    role: 'exhibitor',
    companyName: 'Lumina Cloud Architecture',
    accountStatus: 'active',
  },
  {
    name: 'Viktor Krum',
    email: 'apex.exhibitor@encore.dev',
    role: 'exhibitor',
    companyName: 'Apex Robotics International',
    accountStatus: 'suspended',
  },

  // ── Attendees ───────────────────────────────────────────────
  {
    name: 'Alexander Rivera',
    email: 'alex.attendee@encore.dev',
    role: 'attendee',
    accountStatus: 'active',
  },
  {
    name: 'Priya Sharma',
    email: 'priya.attendee@encore.dev',
    role: 'attendee',
    accountStatus: 'active',
  },
  {
    name: 'Charlotte Dubois',
    email: 'charlotte.attendee@encore.dev',
    role: 'attendee',
    accountStatus: 'active',
  },
  {
    name: 'Tariq Mehmood',
    email: 'tariq.attendee@encore.dev',
    role: 'attendee',
    accountStatus: 'active',
  },
]

async function run() {
  await connectDb()
  const passwordHash = await hashPassword(DEMO_PASSWORD)

  let created = 0
  let skipped = 0

  for (const u of USERS) {
    const existing = await User.findOne({ email: u.email })
    if (existing) {
      skipped++
      continue
    }

    const newUser = await User.create({
      ...u,
      passwordHash,
    })

    if (u.role === 'exhibitor') {
      await ExhibitorProfile.create({
        user: newUser._id,
        companyName: u.companyName || u.name,
        contactEmail: u.email,
        description: `${u.companyName} is a global pioneer showcasing next-generation innovations.`,
        category: 'Technology',
        status: u.accountStatus === 'suspended' ? 'rejected' : 'approved',
      })
    }

    created++
    console.log(`[seed-users] ✅ Created ${u.role}: ${u.email} (${u.name})`)
  }

  console.log(`\n[seed-users] Finished. Created: ${created}, Skipped: ${skipped}`)
  await mongoose.disconnect()
}

run().catch((err) => {
  console.error('[seed-users] Error:', err)
  process.exit(1)
})


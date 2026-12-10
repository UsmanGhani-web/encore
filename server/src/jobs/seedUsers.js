import mongoose from 'mongoose'
import { connectDb } from '../config/db.js'
import User from '../models/User.js'
import ExhibitorProfile from '../models/ExhibitorProfile.js'
import { hashPassword } from '../utils/password.js'

const DEFAULT_PASSWORD = 'Password123!'

const USERS = [
  // ── Organizers ──────────────────────────────────────────────
  {
    name: 'ab',
    email: 'noiresentir@gmail.com',
    role: 'organizer',
    organizerStatus: 'approved',
    accountStatus: 'active',
    password: 'ahmed123',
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
    email: 'azamkhan431655@gmail.com',
    role: 'exhibitor',
    companyName: 'Apex Robotics International',
    accountStatus: 'active',
    password: 'ahmed12345@@',
  },

  // ── Attendees ───────────────────────────────────────────────
  {
    name: 'Sarah Jenkins',
    email: 'sarah.attendee@encore.dev',
    role: 'attendee',
    accountStatus: 'active',
  },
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
]

async function run() {
  await connectDb()
  let created = 0
  let skipped = 0
  let updated = 0
  let recreated = 0
  let roleChanged = 0

  for (const u of USERS) {
    const existing = await User.findOne({ email: u.email })
    
    // Special handling: delete old ab@gmail.com account since it's now noresentir@gmail.com
    if (u.email === 'noresentir@gmail.com' && existing) {
      await User.findByIdAndDelete(existing._id)
      console.log(`[seed-users] 🗑️ Deleted existing for recreation: ${u.email}`)
    }
    
    // Also delete the old ab@gmail.com account
    if (existing && existing.email === 'ab@gmail.com') {
      await User.findByIdAndDelete(existing._id)
      console.log(`[seed-users] 🗑️ Deleted old ab@gmail.com account`)
    }
    
    // Check again after potential deletion
    const userExists = await User.findOne({ email: u.email })
    
    if (userExists) {
      // Update existing user with new password and role if specified
      const updateData = {}
      if (u.password) {
        updateData.passwordHash = await hashPassword(u.password)
      }
      if (u.role && userExists.role !== u.role) {
        updateData.role = u.role
        if (u.role === 'organizer') {
          updateData.organizerStatus = u.organizerStatus || 'approved'
        }
        roleChanged++
      }
      
      if (Object.keys(updateData).length > 0) {
        await User.findByIdAndUpdate(userExists._id, updateData)
        updated++
        console.log(`[seed-users] ✏️ Updated ${u.role}: ${u.email} (${u.name})`)
      } else {
        skipped++
      }
      continue
    }

    // Create new user
    const passwordHash = u.password ? await hashPassword(u.password) : await hashPassword(DEFAULT_PASSWORD)
    
    const newUser = await User.create({
      name: u.name,
      email: u.email,
      role: u.role,
      passwordHash,
      organizerStatus: u.organizerStatus,
      accountStatus: u.accountStatus,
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

    if (u.email === 'noresentir@gmail.com') {
      recreated++
      console.log(`[seed-users] 🔄 Recreated ${u.role}: ${u.email} (${u.name})`)
    } else {
      created++
      console.log(`[seed-users] ✅ Created ${u.role}: ${u.email} (${u.name})`)
    }
  }

  console.log(`\n[seed-users] Finished. Created: ${created}, Recreated: ${recreated}, Updated: ${updated}, Role Changed: ${roleChanged}, Skipped: ${skipped}`)
  await mongoose.disconnect()
}

run().catch((err) => {
  console.error('[seed-users] Error:', err)
  process.exit(1)
})


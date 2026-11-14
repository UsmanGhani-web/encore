/**
 * seedEvents.js — Seed published demo events across different categories.
 * Uses images from /images/ folder (served statically or referenced by filename).
 * Run: node src/jobs/seedEvents.js
 */
import mongoose from 'mongoose'
import { connectDb } from '../config/db.js'
import User from '../models/User.js'
import Event from '../models/Event.js'

// Images from the /images/ folder (numbered 1-50 jfif files)
// We reference them as static URLs served from /images/
function img(n) {
  return `/images/${n}.jfif`
}

const CATEGORIES = [
  'Technology',
  'Business',
  'Education',
  'Healthcare',
  'Architecture',
  'Fashion',
  'Sports',
  'Music',
  'Finance',
  'Sustainability',
]

const EVENTS = [
  // ── Technology ──────────────────────────────────────────────
  {
    title: 'Global Developer Summit 2027',
    slug: 'global-developer-summit-2027',
    category: 'Technology',
    coverImage: img(1),
    description:
      'The world\'s premier gathering of software engineers, architects, and product leaders. Five tracks covering AI/ML, cloud-native, DevOps, security, and open source. Connect with 3,000+ engineers from 60 countries.',
    venue: 'The Obsidian Grand Convention Center',
    address: 'Dubai Silicon Oasis, Dubai, UAE',
    startDate: new Date('2027-03-15'),
    endDate: new Date('2027-03-18'),
    capacity: 3000,
    ticketPrice: 299,
    boothPrice: 2500,
    status: 'published',
    passDesign: {
      theme: 'sapphire',
      badgeTitle: 'DEVELOPER PASS',
      sampleDelegateName: 'Alex Chen',
      vipPrice: 599,
      delegatePrice: 899,
      customAccent: '#06B6D4',
      perks: ['All 5 tracks access', 'Hackathon entry', 'Speaker Q&A', 'Networking dinner', 'Digital swag bag'],
    },
  },
  {
    title: 'AI & Machine Learning Expo 2027',
    slug: 'ai-ml-expo-2027',
    category: 'Technology',
    coverImage: img(2),
    description:
      'Explore the frontier of artificial intelligence. Hands-on workshops with leading researchers, live demos of cutting-edge models, and strategic sessions on deploying AI at enterprise scale.',
    venue: 'Encore Pavilion East',
    address: 'Singapore Expo, Singapore',
    startDate: new Date('2027-05-10'),
    endDate: new Date('2027-05-12'),
    capacity: 2000,
    ticketPrice: 349,
    boothPrice: 3000,
    status: 'published',
    passDesign: {
      theme: 'emerald',
      badgeTitle: 'AI DELEGATE PASS',
      sampleDelegateName: 'Sarah Park',
      vipPrice: 699,
      delegatePrice: 999,
      customAccent: '#10B981',
      perks: ['All sessions', 'Workshop labs', 'AI demo floor', 'Networking lounge', 'Research papers kit'],
    },
  },

  // ── Business ─────────────────────────────────────────────────
  {
    title: 'World Business Leaders Forum',
    slug: 'world-business-leaders-forum-2027',
    category: 'Business',
    coverImage: img(3),
    description:
      'An invitation-exclusive summit gathering Fortune 500 CEOs, venture capitalists, and policy makers. Closed-door roundtables on global trade, ESG mandates, and next-decade growth strategies.',
    venue: 'Encore Grand Ballroom',
    address: 'Riyadh Financial District, Saudi Arabia',
    startDate: new Date('2027-01-20'),
    endDate: new Date('2027-01-22'),
    capacity: 500,
    ticketPrice: 1999,
    boothPrice: 8000,
    status: 'published',
    isInviteOnly: true,
    passDesign: {
      theme: 'ruby',
      badgeTitle: 'EXECUTIVE DELEGATE',
      sampleDelegateName: 'James Whitmore',
      vipPrice: 3999,
      delegatePrice: 5999,
      customAccent: '#F43F5E',
      perks: ['All roundtables', 'CEO dinners', 'Private 1:1 sessions', 'Helipad lounge access', 'Exclusive deal room'],
    },
  },
  {
    title: 'Startup Pitch & VC Connect 2027',
    slug: 'startup-pitch-vc-connect-2027',
    category: 'Business',
    coverImage: img(4),
    description:
      'Three days of pitching, mentoring, and deal-making. 200+ startups compete across six verticals. $10M in potential investment on the table with 80 active venture capital firms in attendance.',
    venue: 'The Foundry Hub',
    address: 'DIFC, Dubai, UAE',
    startDate: new Date('2027-04-05'),
    endDate: new Date('2027-04-07'),
    capacity: 1200,
    ticketPrice: 149,
    boothPrice: 1200,
    status: 'published',
    passDesign: {
      theme: 'luxury',
      badgeTitle: 'FOUNDER PASS',
      sampleDelegateName: 'Lena Schmidt',
      vipPrice: 299,
      delegatePrice: 499,
      customAccent: '#DF9638',
      perks: ['Pitch stage access', 'VC matchmaking', 'Workshops', 'Networking events', 'Startup showcase booth'],
    },
  },

  // ── Education ────────────────────────────────────────────────
  {
    title: 'Future of Education Summit',
    slug: 'future-of-education-summit-2027',
    category: 'Education',
    coverImage: img(5),
    description:
      'Reimagining learning for the 21st century. Education ministers, edtech founders, and curriculum innovators share research on personalized learning, AI tutors, and global accreditation frameworks.',
    venue: 'Encore Knowledge Center',
    address: 'Doha Education City, Qatar',
    startDate: new Date('2027-02-14'),
    endDate: new Date('2027-02-16'),
    capacity: 800,
    ticketPrice: 199,
    boothPrice: 1500,
    status: 'published',
    passDesign: {
      theme: 'sapphire',
      badgeTitle: 'EDUCATOR PASS',
      sampleDelegateName: 'Dr. Amina Hassan',
      vipPrice: 399,
      delegatePrice: 599,
      customAccent: '#06B6D4',
      perks: ['Keynote access', 'Workshop series', 'EdTech expo', 'Curriculum labs', 'Digital resource library'],
    },
  },

  // ── Healthcare ───────────────────────────────────────────────
  {
    title: 'MedTech Innovation Congress',
    slug: 'medtech-innovation-congress-2027',
    category: 'Healthcare',
    coverImage: img(6),
    description:
      'The convergence of medicine, robotics, and digital health. Surgeons, biotech executives, and regulators explore AI diagnostics, robotic surgery advances, genomics breakthroughs, and telemedicine at scale.',
    venue: 'Encore Health Pavilion',
    address: 'Abu Dhabi Health District, UAE',
    startDate: new Date('2027-06-08'),
    endDate: new Date('2027-06-11'),
    capacity: 2500,
    ticketPrice: 499,
    boothPrice: 4000,
    status: 'published',
    passDesign: {
      theme: 'emerald',
      badgeTitle: 'MEDICAL DELEGATE',
      sampleDelegateName: 'Dr. Priya Nair',
      vipPrice: 999,
      delegatePrice: 1499,
      customAccent: '#10B981',
      perks: ['All clinical tracks', 'Surgical demo labs', 'CME credits', 'VIP networking dinner', 'Research compendium'],
    },
  },

  // ── Architecture ─────────────────────────────────────────────
  {
    title: 'World Architecture & Design Expo',
    slug: 'world-architecture-design-expo-2027',
    category: 'Architecture',
    coverImage: img(7),
    description:
      'Explore verified architectural stages and world-class developer summits. Iconic structures, sustainable urbanism, and smart-city master plans by the world\'s most awarded firms on a single exhibition floor spanning 25,000 m².',
    venue: 'Encore Architectural Grand Hall',
    address: 'Dubai World Trade Centre, Dubai, UAE',
    startDate: new Date('2027-09-20'),
    endDate: new Date('2027-09-24'),
    capacity: 15000,
    ticketPrice: 89,
    boothPrice: 5000,
    status: 'published',
    passDesign: {
      theme: 'luxury',
      badgeTitle: 'DESIGN DELEGATE',
      sampleDelegateName: 'Marco Bellini',
      vipPrice: 189,
      delegatePrice: 299,
      customAccent: '#DF9638',
      perks: ['Full expo floor', 'Master-class sessions', 'Site tours', 'Awards gala', 'Portfolio showcase'],
    },
  },

  // ── Fashion ──────────────────────────────────────────────────
  {
    title: 'Encore Luxury Fashion Week',
    slug: 'encore-luxury-fashion-week-2027',
    category: 'Fashion',
    coverImage: img(8),
    description:
      'The Middle East\'s most prestigious fashion event. Runway showcases from 40 international couture houses, buyer-designer meetings, and the Encore Designer of the Year Awards — broadcast live to 2M+ viewers.',
    venue: 'Encore Crystal Runway Hall',
    address: 'Mall of the Emirates, Dubai, UAE',
    startDate: new Date('2027-10-01'),
    endDate: new Date('2027-10-05'),
    capacity: 1000,
    ticketPrice: 399,
    boothPrice: 6000,
    status: 'published',
    passDesign: {
      theme: 'ruby',
      badgeTitle: 'FASHION VIP PASS',
      sampleDelegateName: 'Isabelle Moreau',
      vipPrice: 799,
      delegatePrice: 1199,
      customAccent: '#F43F5E',
      perks: ['Front-row runway', 'Designer meet & greet', 'Press lounge', 'After-party', 'Luxury lookbook'],
    },
  },

  // ── Finance ──────────────────────────────────────────────────
  {
    title: 'Global FinTech & Investment Forum',
    slug: 'global-fintech-investment-forum-2027',
    category: 'Finance',
    coverImage: img(9),
    description:
      'Central bankers, fintech unicorns, and institutional investors convene on digital assets, open banking, payment rails, and the future of global capital markets. Regulated sandbox demonstrations and live trading simulations.',
    venue: 'Encore Finance Centre',
    address: 'ADGM, Abu Dhabi, UAE',
    startDate: new Date('2027-11-15'),
    endDate: new Date('2027-11-17'),
    capacity: 1800,
    ticketPrice: 799,
    boothPrice: 7000,
    status: 'published',
    passDesign: {
      theme: 'sapphire',
      badgeTitle: 'FINTECH DELEGATE',
      sampleDelegateName: 'Omar Al-Rashid',
      vipPrice: 1599,
      delegatePrice: 2499,
      customAccent: '#06B6D4',
      perks: ['All plenary sessions', 'Regulatory workshop', 'VC dealroom', 'Trading sandbox', 'Private dinners'],
    },
  },

  // ── Sustainability ───────────────────────────────────────────
  {
    title: 'Sustainability & Green Innovation Summit',
    slug: 'sustainability-green-innovation-summit-2027',
    category: 'Sustainability',
    coverImage: img(10),
    description:
      'From net-zero commitments to circular economy breakthroughs. Climate scientists, ESG directors, and clean-tech investors share actionable roadmaps. Carbon marketplace, green-bond workshop, and renewable energy expo.',
    venue: 'Encore Eco Pavilion',
    address: 'Expo City Dubai, UAE',
    startDate: new Date('2027-12-05'),
    endDate: new Date('2027-12-08'),
    capacity: 4000,
    ticketPrice: 149,
    boothPrice: 2000,
    status: 'published',
    passDesign: {
      theme: 'emerald',
      badgeTitle: 'GREEN DELEGATE',
      sampleDelegateName: 'Freya Lindström',
      vipPrice: 299,
      delegatePrice: 449,
      customAccent: '#10B981',
      perks: ['All sessions', 'Green expo floor', 'Carbon lab workshop', 'ESG networking', 'Policy roundtable'],
    },
  },

  // ── Sports ───────────────────────────────────────────────────
  {
    title: 'Elite Sports Business Summit',
    slug: 'elite-sports-business-summit-2027',
    category: 'Sports',
    coverImage: img(11),
    description:
      'Where elite athletics meets boardroom strategy. Sports directors, athlete agents, media rights executives, and stadium architects converge on sponsorship models, athlete branding, and the digital fan experience.',
    venue: 'Encore Sports Arena',
    address: 'Mohammed Bin Zayed City, Abu Dhabi, UAE',
    startDate: new Date('2027-07-12'),
    endDate: new Date('2027-07-14'),
    capacity: 1500,
    ticketPrice: 199,
    boothPrice: 2500,
    status: 'published',
    passDesign: {
      theme: 'ruby',
      badgeTitle: 'SPORTS ELITE PASS',
      sampleDelegateName: 'Carlos Vega',
      vipPrice: 399,
      delegatePrice: 599,
      customAccent: '#F43F5E',
      perks: ['Keynotes', 'Athlete panels', 'Stadium tour', 'Sports tech expo', 'Gala dinner'],
    },
  },

  // ── Music ────────────────────────────────────────────────────
  {
    title: 'Encore Music & Arts Festival',
    slug: 'encore-music-arts-festival-2027',
    category: 'Music',
    coverImage: img(12),
    description:
      'Three nights of world-class performances across four stages — symphonic, jazz, electronic, and acoustic. Daytime masterclasses with Grammy-winning producers, instrument exhibitions, and an open-air art installation spanning the entire venue.',
    venue: 'Encore Amphitheatre & Gardens',
    address: 'Yas Island, Abu Dhabi, UAE',
    startDate: new Date('2027-08-18'),
    endDate: new Date('2027-08-20'),
    capacity: 8000,
    ticketPrice: 79,
    boothPrice: 1800,
    status: 'published',
    passDesign: {
      theme: 'ruby',
      badgeTitle: 'MUSIC VIP PASS',
      sampleDelegateName: 'Elena Russo',
      vipPrice: 149,
      delegatePrice: 249,
      customAccent: '#F43F5E',
      perks: ['All 4 stages', 'Backstage access', 'Producer masterclass', 'Art installations', 'VIP lounge'],
    },
  },
]

async function run() {
  await connectDb()

  // Find the admin/organizer to assign events to
  let organizer = await User.findOne({ role: 'admin' })
  if (!organizer) {
    console.log('[seed-events] No admin found — creating a placeholder organizer')
    organizer = await User.findOne({ role: 'organizer', organizerStatus: 'approved' })
  }
  if (!organizer) {
    console.error('[seed-events] No admin or approved organizer found. Run npm run seed:admin first.')
    process.exit(1)
  }

  let created = 0
  let skipped = 0

  for (const eventData of EVENTS) {
    const existing = await Event.findOne({ slug: eventData.slug })
    if (existing) {
      skipped++
      continue
    }

    await Event.create({
      ...eventData,
      organizer: organizer._id,
    })
    created++
    console.log(`[seed-events] ✅ Created: ${eventData.title} (${eventData.category})`)
  }

  console.log(`\n[seed-events] Done — ${created} events created, ${skipped} already existed.`)
  await mongoose.disconnect()
}

run().catch((err) => {
  console.error('[seed-events] failed:', err.message)
  process.exit(1)
})


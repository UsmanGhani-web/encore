import mongoose from 'mongoose'
import { env } from '../src/config/env.js'

async function run() {
  await mongoose.connect(env.mongoUri)
  const db = mongoose.connection.db
  const events = await db.collection('events').find().toArray()
  const published = events.filter((e) => e.status === 'published')
  console.log('Total events in DB:', events.length, 'Published:', published.length)
  
  const users = await db.collection('users').find().toArray()
  const approvedOrgIds = users
    .filter((u) => u.accountStatus === 'active' && u.organizerStatus === 'approved')
    .map((u) => u._id.toString())
  
  const publicVisible = published.filter((e) => approvedOrgIds.includes(e.organizer ? e.organizer.toString() : ''))
  console.log('Approved active organizers:', approvedOrgIds.length)
  console.log('Public visible events (by approved active organizer):', publicVisible.length)

  const orgMap = {}
  published.forEach((e) => {
    const oId = e.organizer ? e.organizer.toString() : 'none'
    const orgUser = users.find(u => u._id.toString() === oId)
    const label = orgUser ? `${orgUser.email} (acc:${orgUser.accountStatus}, org:${orgUser.organizerStatus})` : 'unknown'
    orgMap[label] = (orgMap[label] || 0) + 1
  })
  console.log('Published events grouped by organizer:', orgMap)

  process.exit(0)
}
run().catch((e) => {
  console.error(e)
  process.exit(1)
})

import mongoose from 'mongoose'
await mongoose.connect('mongodb://127.0.0.1:27017/encore_test')
const db = mongoose.connection.db
for (const c of await db.listCollections().toArray()) {
  const n = await db.collection(c.name).countDocuments()
  console.log(c.name, n)
}
// docs where seat or section is an object (path collision suspects)
for (const c of await db.listCollections().toArray()) {
  const docs = await db.collection(c.name).find({ $or: [{ seat: { $type: 'object' } }, { section: { $type: 'object' } }, { 'seat.section': { $exists: true } }] }).limit(5).toArray()
  for (const d of docs) console.log('SUSPECT', c.name, JSON.stringify(d).slice(0, 400))
}
await mongoose.disconnect()

import mongoose from 'mongoose'
import Payment from '../src/models/Payment.js'

export const TEST_MONGO_URI = process.env.TEST_MONGO_URI ?? 'mongodb://127.0.0.1:27017/encore_test'

export async function connectTestDb() {
  await mongoose.connect(TEST_MONGO_URI)
  // The persisted test DB may still carry the old sparse transactionId index
  // that collides on `null`. Replace it with the partial unique index.
  try {
    const indexes = await Payment.collection.indexes()
    const txIdx = indexes.find((i) => i.name === 'transactionId_1')
    if (txIdx && !txIdx.partialFilterExpression) {
      await Payment.collection.dropIndex('transactionId_1')
      await Payment.collection.createIndex(
        { transactionId: 1 },
        { unique: true, name: 'transactionId_1', partialFilterExpression: { transactionId: { $type: 'string' } } },
      )
    }
  } catch {
    // Index may not exist yet — mongoose autoIndex will create the correct one.
  }
}

export async function cleanTestDb() {
  const collections = await mongoose.connection.db.collections()
  await Promise.all(collections.map((c) => c.deleteMany({})))
}

export async function disconnectTestDb() {
  await mongoose.disconnect()
}
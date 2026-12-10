import app from './src/app.js'
import { connectDb } from './src/config/db.js'
import { env } from './src/config/env.js'
import cron from 'node-cron'
import { expireVenueSeatHolds } from './src/services/venueHoldService.js'
import { releaseExpiredBoothHolds } from './src/services/boothHoldService.js'
import SeatHoldLock from './src/models/SeatHoldLock.js'
import Payment from './src/models/Payment.js'

async function migratePaymentIndex() {
  // The old sparse transactionId index collided on `null` for every pending
  // payment. Replace it with a partial index covering only real transaction ids.
  try {
    const indexes = await Payment.collection.indexes()
    const txIdx = indexes.find((i) => i.name === 'transactionId_1')
    if (txIdx && !txIdx.partialFilterExpression) {
      await Payment.collection.dropIndex('transactionId_1')
      await Payment.collection.createIndex(
        { transactionId: 1 },
        { unique: true, name: 'transactionId_1', partialFilterExpression: { transactionId: { $type: 'string' } } },
      )
      console.log('[db] migrated transactionId index to partial unique')
    }
  } catch (err) {
    console.error('[db] transactionId index migration failed:', err.message)
  }
}

async function start() {
  try {
    await connectDb()
    console.log('[db] connected')
  } catch (err) {
    console.error('[db] FATAL: connection failed — exiting:', err.message)
    process.exit(1)
  }

  await migratePaymentIndex()
  await SeatHoldLock.init()

  cron.schedule('*/15 * * * * *', () => {
    expireVenueSeatHolds().catch((err) => {
      console.error('[venue] expired hold cleanup failed:', err.message)
    })
    // Booth payment holds auto-release at timer end — payment is mandatory
    // for allotment, so unpaid holds must free the booth for others.
    releaseExpiredBoothHolds().catch((err) => {
      console.error('[booth] expired hold cleanup failed:', err.message)
    })
  })

  app.listen(env.port, () => {
    console.log(`[server] listening on http://localhost:${env.port}`)
  })
}

start()

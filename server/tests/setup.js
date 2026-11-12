import { beforeAll, afterEach, afterAll } from 'vitest'
import mongoose from 'mongoose'

// Tests run against the local MongoDB on a DEDICATED database so they never
// touch the dev encore database. This replaces the (now removed)
// mongodb-memory-server package — see SECURITY_AUDIT.md.

// Hooks are exported directly from this setup file (registered via
// test.setup in vitest.config.js). Vitest 5 applies them to every test file
// that runs, so no describe() wrapper is needed.

export const TEST_MONGO_URI = process.env.TEST_MONGO_URI ?? 'mongodb://127.0.0.1:27018/encore_test'

beforeAll(async () => {
  await mongoose.connect(TEST_MONGO_URI)
})

afterEach(async () => {
  const collections = await mongoose.connection.db.collections()
  await Promise.all(collections.map((c) => c.deleteMany({})))
})

afterAll(async () => {
  await mongoose.disconnect()
})

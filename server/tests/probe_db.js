import mongoose from 'mongoose'
const uri = process.env.TEST_MONGO_URI ?? 'mongodb://127.0.0.1:27018/encore_test'
try {
  await mongoose.connect(uri)
  console.log('DB_OK ' + uri)
  await mongoose.disconnect()
} catch (e) {
  console.error('DB_ERR ' + (e?.message ?? e))
  process.exit(1)
}

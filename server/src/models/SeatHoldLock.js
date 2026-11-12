import mongoose from 'mongoose'

const { Schema } = mongoose

const seatHoldLockSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    ownerKey: { type: String, required: true },
    seat: { type: Schema.Types.ObjectId, ref: 'Seat', required: true },
    seats: [{ type: Schema.Types.ObjectId, ref: 'Seat' }],
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
)

seatHoldLockSchema.index({ event: 1, ownerKey: 1 }, { unique: true })
seatHoldLockSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export default mongoose.model('SeatHoldLock', seatHoldLockSchema)

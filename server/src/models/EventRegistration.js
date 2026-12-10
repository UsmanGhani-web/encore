import mongoose from 'mongoose'

const { Schema } = mongoose

const eventRegistrationSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    attendee: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['registered', 'cancelled', 'pending_payment'], default: 'registered' },
    ticketTier: { type: String, enum: ['general', 'executive', 'vip'], default: 'executive' },
    quantity: { type: Number, min: 1, max: 20, default: 1 },
    unitPrice: { type: Number, min: 0, default: null },
    totalPrice: { type: Number, min: 0, default: null },
    badgeInfo: {
      fullName: { type: String, default: '' },
      company: { type: String, default: '' },
      jobTitle: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
    },
    reminder1DaySentAt: { type: Date, default: null },
    reminder3DaySentAt: { type: Date, default: null },
  },
  { timestamps: true },
)

eventRegistrationSchema.index({ event: 1, attendee: 1 }, { unique: true })
eventRegistrationSchema.index({ status: 1, event: 1 }) // Index for status-based queries (registration count)

export default mongoose.model('EventRegistration', eventRegistrationSchema)

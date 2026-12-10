import mongoose from 'mongoose'

const { Schema } = mongoose

const paymentStatus = ['pending', 'completed', 'failed', 'refunded', 'cancelled']

const refundSchema = new Schema(
  {
    amount: { type: Number, required: true, min: 0 },
    deduction: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['completed'], default: 'completed' },
    processedAt: { type: Date, required: true },
    dueBy: { type: Date, required: true },
  },
  { _id: false },
)

const paymentSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },

    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },

    // What this payment is for.
    type: {
      type: String,
      enum: ['seat', 'booth', 'registration'],
      required: true,
    },

    // Exactly one of these links is populated, matching `type`.
    booking: { type: Schema.Types.ObjectId, ref: 'Booking', default: null },
    application: { type: Schema.Types.ObjectId, ref: 'ExhibitorApplication', default: null },
    registration: { type: Schema.Types.ObjectId, ref: 'EventRegistration', default: null },

    // Server-authoritative amount — never trusted from the client on creation.
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },

    status: { type: String, enum: paymentStatus, default: 'pending' },

    // Mock / future gateway metadata.
    method: { type: String, enum: ['mock', 'card', 'upi', 'netbanking', 'wallet', 'easypaisa', 'jazzcash'], default: 'mock' },
    transactionId: { type: String, default: null },
    paidAt: { type: Date, default: null },
    description: { type: String, default: '' },
    refund: { type: refundSchema, default: undefined },
  },
  { timestamps: true },
)

// One open (pending) payment per booking/application/registration target.
paymentSchema.index({ booking: 1, status: 1 })
paymentSchema.index({ registration: 1, status: 1 }) // For registration payment lookups
paymentSchema.index({ application: 1, status: 1 }) // For application payment lookups
paymentSchema.index({ createdAt: -1 })
paymentSchema.index({ user: 1, createdAt: -1 })
paymentSchema.index(
  { transactionId: 1 },
  { unique: true, partialFilterExpression: { transactionId: { $type: 'string' } } },
)

export default mongoose.model('Payment', paymentSchema)

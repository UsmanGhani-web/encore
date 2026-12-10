import mongoose from 'mongoose'

const { Schema } = mongoose

const exhibitorApplicationSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    exhibitor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    companyName: { type: String, required: true },
    message: { type: String, default: '' },
    requestedBooth: { type: Schema.Types.ObjectId, ref: 'Booth', default: null },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reviewNotes: { type: String, default: '' },
    reviewedAt: { type: Date, default: null },
    // Booth-fee payment state (only meaningful once status === 'approved').
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'pending', 'paid'],
      default: 'unpaid',
    },
  },
  { timestamps: true },
)

exhibitorApplicationSchema.index({ event: 1, exhibitor: 1 }, { unique: true })
exhibitorApplicationSchema.index({ status: 1, event: 1 }) // For status-based queries per event

export default mongoose.model('ExhibitorApplication', exhibitorApplicationSchema)

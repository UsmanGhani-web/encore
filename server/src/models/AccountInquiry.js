import mongoose from 'mongoose'

const { Schema } = mongoose

const accountInquirySchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    role: { type: String, enum: ['organizer', 'exhibitor', 'attendee'], required: true },
    appealReason: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['pending', 'reinstated', 'banned'],
      default: 'pending',
    },
    adminNotes: { type: String, default: '' },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
)

export default mongoose.model('AccountInquiry', accountInquirySchema)


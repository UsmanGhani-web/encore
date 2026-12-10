import mongoose from 'mongoose'

const { Schema } = mongoose

const feedbackSchema = new Schema(
  {
    submittedBy: { type: Schema.Types.ObjectId, ref: 'User', required: false, default: null },
    name: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    category: { type: String, default: 'general' },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ['open', 'in_progress', 'resolved'], default: 'open' },
    response: { type: String, default: '' },
  },
  { timestamps: true },
)

feedbackSchema.index({ createdAt: -1 })
feedbackSchema.index({ status: 1, createdAt: -1 })

export default mongoose.model('Feedback', feedbackSchema)

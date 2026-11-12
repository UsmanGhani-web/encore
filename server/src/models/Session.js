import mongoose from 'mongoose'

const { Schema } = mongoose

const sessionSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    speaker: { type: String, default: '' },
    speakerImage: { type: String, default: '' },
    room: { type: String, default: '' },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    capacity: { type: Number, default: 100 },
    status: { type: String, enum: ['scheduled', 'cancelled'], default: 'scheduled' },
  },
  { timestamps: true },
)

sessionSchema.index({ event: 1, startTime: 1 })

export default mongoose.model('Session', sessionSchema)

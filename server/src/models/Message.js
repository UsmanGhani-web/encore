import mongoose from 'mongoose'

const { Schema } = mongoose

// One thread per (event, exhibitor) pair between that exhibitor and the event's organizer.
const messageSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    exhibitor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    organizer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    body: { type: String, required: true, trim: true },
    readAt: { type: Date, default: null },
  },
  { timestamps: true },
)

messageSchema.index({ event: 1, exhibitor: 1, createdAt: 1 })

export default mongoose.model('Message', messageSchema)

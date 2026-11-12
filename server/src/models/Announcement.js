import mongoose from 'mongoose'

const { Schema } = mongoose

const announcementSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true },
  },
  { timestamps: true },
)

export default mongoose.model('Announcement', announcementSchema)

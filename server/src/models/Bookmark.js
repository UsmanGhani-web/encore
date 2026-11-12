import mongoose from 'mongoose'

const { Schema } = mongoose

const bookmarkSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    session: { type: Schema.Types.ObjectId, ref: 'Session', required: true },
  },
  { timestamps: true },
)

bookmarkSchema.index({ user: 1, session: 1 }, { unique: true })

export default mongoose.model('Bookmark', bookmarkSchema)

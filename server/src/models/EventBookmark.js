import mongoose from 'mongoose'

const { Schema } = mongoose

const eventBookmarkSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
)

eventBookmarkSchema.index({ user: 1, event: 1 }, { unique: true })

eventBookmarkSchema.virtual('eventTitle', {
  ref: 'Event',
  localField: 'event',
  foreignField: '_id',
  options: { sort: { startDate: -1 } },
  lean: true,
})

export default mongoose.model('EventBookmark', eventBookmarkSchema)

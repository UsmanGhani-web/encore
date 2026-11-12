import mongoose from 'mongoose'

const { Schema } = mongoose

const reviewSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, trim: true, default: '' },
    body: { type: String, default: '' },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
)

reviewSchema.index({ event: 1, isVerified: 1 })

reviewSchema.virtual('ratingLabel').get(function () {
  const labels = ['Terrible', 'Poor', 'Average', 'Good', 'Excellent']
  return labels[this.rating - 1] || ''
})

reviewSchema.virtual('eventTitle', {
  ref: 'Event',
  localField: 'event',
  foreignField: '_id',
  options: { sort: { startDate: -1 } },
  lean: true,
})

export default mongoose.model('Review', reviewSchema)

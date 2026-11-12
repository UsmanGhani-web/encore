import mongoose from 'mongoose'

const { Schema } = mongoose

const sessionRegistrationSchema = new Schema(
  {
    session: { type: Schema.Types.ObjectId, ref: 'Session', required: true },
    attendee: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
)

sessionRegistrationSchema.index({ session: 1, attendee: 1 }, { unique: true })

export default mongoose.model('SessionRegistration', sessionRegistrationSchema)

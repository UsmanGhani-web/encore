import mongoose from 'mongoose'

const { Schema } = mongoose

const eventVenueAssignmentSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, unique: true },
    venueName: { type: String, required: true, trim: true },
    currentLayoutVersion: { type: Schema.Types.ObjectId, ref: 'VenueLayoutVersion', default: null },
    totalBooths: { type: Number, default: 0 },
    totalSeats: { type: Number, default: 0 },
    availableBooths: { type: Number, default: 0 },
    availableSeats: { type: Number, default: 0 },
  },
  { timestamps: true },
)

export default mongoose.model('EventVenueAssignment', eventVenueAssignmentSchema)

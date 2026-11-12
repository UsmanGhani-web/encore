import mongoose from 'mongoose'

const { Schema } = mongoose

const venueLayoutVersionSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    version: { type: Number, required: true, default: 1 },
    name: { type: String, required: true, trim: true }, // e.g. "Hall A — v1"
    isPublished: { type: Boolean, default: false },
    // Snapshot of all sections + seats at this version. Stored separately for
    // fast reads; sections/seats also live in their own collections for queries.
    sections: [{ type: Schema.Types.ObjectId, ref: 'VenueSection' }],
    seats: [{ type: Schema.Types.ObjectId, ref: 'Seat' }],
    metadata: {
      widthMeters: { type: Number, default: 0 },
      heightMeters: { type: Number, default: 0 },
      gridUnitMeters: { type: Number, default: 1 },
    },
  },
  { timestamps: true },
)

venueLayoutVersionSchema.index({ event: 1, version: 1 }, { unique: true })
venueLayoutVersionSchema.index({ event: 1, isPublished: 1 })

export default mongoose.model('VenueLayoutVersion', venueLayoutVersionSchema)

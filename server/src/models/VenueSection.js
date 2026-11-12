import mongoose from 'mongoose'

const { Schema } = mongoose

const venueSectionSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    layoutVersion: { type: Schema.Types.ObjectId, ref: 'VenueLayoutVersion', required: true },
    code: { type: String, required: true, trim: true }, // e.g. "A", "BALCONY"
    name: { type: String, required: true, trim: true }, // e.g. "Main Floor", "Balcony"
    type: {
      type: String,
      enum: ['expo', 'seated', 'mixed', 'aisle', 'entrance', 'landmark'],
      default: 'expo',
    },
    // 2D/3D placement hints (meters from origin, top-left = 0,0)
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    color: { type: String, default: '#CFC7B8' }, // stone tone
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
)

venueSectionSchema.index({ event: 1, layoutVersion: 1, code: 1 }, { unique: true })

export default mongoose.model('VenueSection', venueSectionSchema)

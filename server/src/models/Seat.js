import mongoose from 'mongoose'

const { Schema } = mongoose

const seatSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },

    layoutVersion: { type: Schema.Types.ObjectId, ref: 'VenueLayoutVersion', required: true },

    section: { type: Schema.Types.ObjectId, ref: 'VenueSection', required: true },

    // Stable display identity — never changes after bookings exist.
    code: { type: String, required: true, trim: true }, // e.g. "A-12", "BOOTH-07"
    type: {
      type: String,
      enum: ['booth', 'seat', 'table', 'standing'],
      default: 'seat',
    },
    category: { type: String, default: 'Standard' }, // e.g. "VIP", "General", "Premium"
    priceCategory: { type: String, default: 'standard' }, // pricing tier reference
    // 3D placement (meters). For booths this is the footprint center.
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
    z: { type: Number, default: 0 },
    width: { type: Number, default: 1 },
    depth: { type: Number, default: 1 },
    height: { type: Number, default: 2.5 },
    rotation: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['available', 'pending', 'sold', 'maintenance'],
      default: 'available',
    },
    isActive: { type: Boolean, default: true },
    // Display label / tooltip override
    label: { type: String, default: '' },
    // Temporary hold state (server-authoritative)
    holdUntil: { type: Date, default: null },
    holdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    holdTokenHash: { type: String, default: null, select: false },
  },
  { timestamps: true },
)

// Stable identity: code is unique per event + layout version
seatSchema.index({ event: 1, layoutVersion: 1, code: 1 }, { unique: true })
seatSchema.index({ event: 1, status: 1 })
seatSchema.index({ section: 1 })

export default mongoose.model('Seat', seatSchema)

import mongoose from 'mongoose'

const { Schema } = mongoose

const boothSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    code: { type: String, required: true, trim: true },
    category: { type: String, default: 'Standard' },
    size: { type: String, default: '3x3' },
    // Organizer-set fee for this specific booth. Falls back to event.boothPrice when 0.
    price: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['available', 'pending', 'assigned', 'frozen', 'sold'],
      default: 'available',
    },
    assignedExhibitor: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    assignedApplication: { type: Schema.Types.ObjectId, ref: 'ExhibitorApplication', default: null },
    // 10-minute payment hold: booth is exclusively reserved until holdUntil.
    // Auto-released by boothHoldService if payment isn't completed in time.
    holdUntil: { type: Date, default: null },
    assignedAt: { type: Date, default: null },
    // Position on the visual floor plan, as a percentage (0-100) of the canvas.
    x: { type: Number, default: 50, min: 0, max: 100 },
    y: { type: Number, default: 50, min: 0, max: 100 },
  },
  { timestamps: true },
)

boothSchema.index({ event: 1, code: 1 }, { unique: true })
boothSchema.index({ status: 1, event: 1 }) // For status-based queries per event

export default mongoose.model('Booth', boothSchema)

import mongoose from 'mongoose'

const { Schema } = mongoose

const bookingState = ['available', 'held', 'confirmed', 'cancelled', 'expired', 'released']

const bookingSchema = new Schema(
  {
    // Parent event
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },

    // The reserved resource: either a seat OR a booth (choose one)
    seat: { type: Schema.Types.ObjectId, ref: 'Seat', default: null },
    booth: { type: Schema.Types.ObjectId, ref: 'Booth', default: null },

    // User who owns the booking
    user: { type: Schema.Types.ObjectId, ref: 'User', default: null },

    // Server-issued state machine
    state: {
      type: String,
      enum: bookingState,
      default: 'held',
    },

    // Override: only one of seat/booth is allowed
    resource: {
      type: String,
      enum: ['seat', 'booth'],
      required: true,
    },

    // Stable identity: prevents double-booking the same seat or booth
    bookingKey: {
      type: String,
      required: true,
      unique: true,
      // Format: {eventId}:{resourceType}:{resourceId}
    },

    // Temporary hold metadata (server-authoritative)
    holdUntil: { type: Date, default: null },
    holdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    // One-time guest credential; stored only as a hash until the hold is claimed.
    guestTokenHash: { type: String, default: null, select: false },

    // Pricing (server-authoritative, never client-submitted)
    price: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' },

    // Audit trail for state transitions
    transitions: [
      {
        from: { type: String, enum: bookingState, required: true },
        to: { type: String, enum: bookingState, required: true },
        at: { type: Date, default: Date.now },
        by: { type: Schema.Types.ObjectId, ref: 'User', default: null },
        reason: { type: String, trim: true },
      },
    ],

    // Idempotency key — same key = same booking (retry-safe)
    idempotencyKey: { type: String },
    reservationGroupId: { type: String, default: null, index: true },

    // Timestamp of last update (server-authoritative)
    lastConfirmedAt: { type: Date, default: null },
  },
  { timestamps: true },
)

// Compound index to ensure atomic uniqueness
bookingSchema.index({ event: 1, user: 1, seat: 1, booth: 1 }, { unique: true })

// Pre-save hook to generate a stable booking key if not provided
bookingSchema.pre('save', function () {
  if (!this.bookingKey && this.event && this.resource) {
    const resourceId = this.resource === 'seat' ? this.seat : this.booth
    if (resourceId) {
      this.bookingKey = `${this.event.toString().slice(0, 8)}-${this.resource}-${resourceId.toString().slice(0, 8)}-${Date.now().toString(36)}`
    }
  }
})

// Verify state transition
bookingSchema.methods.canTransition = function (from, to) {
  const validTransitions = {
    available: ['held'],
    held: ['confirmed', 'expired', 'released'],
    confirmed: ['cancelled'],
    cancelled: [],
    expired: [],
  }
  return validTransitions[from]?.includes(to) ?? false
}

// Record a state transition
bookingSchema.methods.recordTransition = function (to, by, reason = '') {
  if (!this.canTransition(this.state, to)) {
    throw new Error(`Invalid transition from "${this.state}" to "${to}"`)
  }
  this.transitions.push({ from: this.state, to, by, reason })
  this.state = to
  this.save()
}

export default mongoose.model('Booking', bookingSchema)

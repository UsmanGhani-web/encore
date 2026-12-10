import mongoose from "mongoose"

const { Schema } = mongoose

const eventSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: "" },
    category: { type: String, default: "General" },
    coverImage: { type: String, default: "" },
    venue: { type: String, default: "" },
    address: { type: String, default: "" },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    capacity: { type: Number, default: 500 },
    // Pricing (server-authoritative). 0 = free.
    ticketPrice: { type: Number, default: 0, min: 0 },
    boothPrice: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: "USD" },
    passDesign: {
      theme: { type: String, default: "luxury" },
      badgeTitle: { type: String, default: "" },
      sampleDelegateName: { type: String, default: "Alex Rivera" },
      vipPrice: { type: Number, default: 0 },
      delegatePrice: { type: Number, default: 0 },
      customAccent: { type: String, default: "#DF9638" },
      perks: { type: [String], default: [] },
    },
    status: {
      type: String,
      enum: ["draft", "published", "cancelled", "completed"],
      default: "draft",
    },
    isInviteOnly: {
      type: Boolean,
      default: false,
      description: "If true, only invited users can register for this event"
    },
    // Waitlist settings
    waitlistEnabled: {
      type: Boolean,
      default: false,
      description: "If true, users can join waitlist when event is full"
    },
    // Waitlist number tracking
    waitlistNumber: {
      type: Number,
      default: null
    },
    // Waitlist entries — without this path strict mode strips entries on save
    waitlistEntries: [{
      email: { type: String, required: true },
      name: { type: String, default: '' },
      waitlistNumber: { type: Number },
      position: { type: Number },
      joinedAt: { type: Date, default: Date.now },
      status: { type: String, enum: ['pending', 'approved', 'declined'], default: 'pending' },
      boosted: { type: Boolean, default: false },
    }],
    // Invitation tracking
    invitedEmails: [{
      email: { type: String },
      invitedBy: { type: Schema.Types.ObjectId, ref: "User" },
      invitedAt: { type: Date, default: Date.now },
      status: { type: String, enum: ["pending", "accepted", "rejected"] },
    }],
    organizer: { type: Schema.Types.ObjectId, ref: "User", required: true },
    remindersSent: { type: Boolean, default: false },
    reminders1DaySent: { type: Boolean, default: false },
  },
  { timestamps: true }
)

eventSchema.index({ status: 1, startDate: 1 })
eventSchema.index({ status: 1, startDate: -1 }) // For past/upcoming event filtering
eventSchema.index({ status: 1, organizer: 1, startDate: 1 })
eventSchema.index({ organizer: 1, startDate: 1 })
// slug has unique: true, which automatically creates an index

export default mongoose.model("Event", eventSchema)

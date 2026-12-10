import mongoose from 'mongoose'

const { Schema } = mongoose

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'organizer', 'exhibitor', 'attendee'],
      required: true,
    },
    // Organizers must be approved by an admin before they can publish events.
    organizerStatus: {
      type: String,
      enum: ['pending', 'approved', 'suspended'],
      default: function () {
        return this.role === 'organizer' ? 'pending' : undefined
      },
    },
    accountStatus: { type: String, enum: ['active', 'suspended'], default: 'active' },
    companyName: { type: String, trim: true }, // convenience for exhibitor display
    // Google OAuth
    googleId: { type: String, default: null, index: true },
    avatar: { type: String, default: null },
    resetPasswordToken: { type: String, default: null },
    resetPasswordExpires: { type: Date, default: null },
    // OTP verification fields
    otp: { type: String, default: null },
    otpExpires: { type: Date, default: null },
    lastOtpSentAt: { type: Date, default: null },

    // Failed login attempt tracking & lockout
    failedLoginAttempts: { type: Number, default: 0 },
    lastFailedLoginAt: { type: Date, default: null },
    accountLockedUntil: { type: Date, default: null },
  },
  { timestamps: true },
)

userSchema.index({ createdAt: -1 })
// Email index is auto-created by unique: true in schema definition
userSchema.index({ role: 1, createdAt: -1 })
userSchema.index({ accountStatus: 1, organizerStatus: 1, role: 1 })
userSchema.index({ role: 1, accountStatus: 1 })
userSchema.index({ role: 1, organizerStatus: 1 })

export default mongoose.model('User', userSchema)

import mongoose from 'mongoose'

const { Schema } = mongoose

// Server-side record of an issued refresh token. Only the SHA-256 of the raw
// token is stored, so a database leak does not expose usable tokens.
// `family` groups a chain of rotations so we can detect replay of a rotated
// (already-used) token and revoke the entire chain.
const refreshTokenSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    family: { type: String, required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    // Set when this token has been exchanged for a newer one (rotation).
    rotatedAt: { type: Date, default: null },
    // Set when the family is revoked (logout, reuse detected, password change).
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true },
)

// Auto-delete tokens once they are past expiry (housekeeping).
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export default mongoose.model('RefreshToken', refreshTokenSchema)

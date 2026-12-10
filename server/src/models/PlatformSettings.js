import mongoose from 'mongoose'

const { Schema } = mongoose

// Single-document collection — always read/written via getSettings().
const platformSettingsSchema = new Schema(
  {
    siteName: { type: String, default: 'Encore' },
    supportEmail: { type: String, default: 'support@encore.dev' },
    allowOrganizerRegistration: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false },
    maintenanceMessage: {
      type: String,
      default: 'Encore is currently undergoing scheduled platform upgrades. We will be back online shortly.',
    },
  },
  { timestamps: true },
)

const PlatformSettings = mongoose.model('PlatformSettings', platformSettingsSchema)

export async function getSettings() {
  let settings = await PlatformSettings.findOne()
  if (!settings) settings = await PlatformSettings.create({})
  return settings
}

export default PlatformSettings

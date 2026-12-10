import PlatformSettings, { getSettings } from '../models/PlatformSettings.js'
import User from '../models/User.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { recordAudit } from '../services/auditService.js'
import { maintenanceNoticeEmail, sendEmail } from '../services/emailService.js'
import { env } from '../config/env.js'

let cachedSettings = null
let cachedSettingsTime = 0
const SETTINGS_CACHE_TTL_MS = 15000

export async function getLiveSettings() {
  const now = Date.now()
  if (cachedSettings && now - cachedSettingsTime < SETTINGS_CACHE_TTL_MS) {
    return cachedSettings
  }
  const settings = await getSettings()
  cachedSettings = settings
  cachedSettingsTime = now
  return settings
}

export function invalidateSettingsCache() {
  cachedSettings = null
  cachedSettingsTime = 0
}

export const readSettings = asyncHandler(async (req, res) => {
  const settings = await getLiveSettings()
  res.json({ settings })
})

export const getPublicSettings = asyncHandler(async (req, res) => {
  const settings = await getLiveSettings()
  res.json({
    settings: {
      siteName: settings.siteName,
      supportEmail: settings.supportEmail,
      allowOrganizerRegistration: settings.allowOrganizerRegistration,
      maintenanceMode: settings.maintenanceMode,
      maintenanceMessage: settings.maintenanceMessage,
    },
  })
})

export const updateSettings = asyncHandler(async (req, res) => {
  const current = await getSettings()
  const wasMaintenance = Boolean(current.maintenanceMode)

  Object.assign(current, req.body)
  await current.save()
  invalidateSettingsCache()

  await recordAudit({
    actor: req.user._id,
    action: 'settings.updated',
    entityType: 'PlatformSettings',
    entityId: current._id,
    metadata: req.body,
  })

  // If maintenance mode was activated or message was updated while active, dispatch notice email to all non-admin users in background
  if (current.maintenanceMode && (!wasMaintenance || req.body.maintenanceMessage !== undefined)) {
    setImmediate(async () => {
      try {
        const nonAdminUsers = await User.find({
          role: { $ne: 'admin' },
          accountStatus: 'active',
        }).select('email name role').lean()

        console.log(`[Maintenance] Broadcasting maintenance emails to ${nonAdminUsers.length} non-admin users...`)

        for (const u of nonAdminUsers) {
          if (!u.email) continue
          const emailContent = maintenanceNoticeEmail({
            name: u.name,
            siteName: current.siteName,
            message: current.maintenanceMessage,
            supportEmail: current.supportEmail,
            clientUrl: env.clientUrl,
          })
          await sendEmail({
            to: u.email,
            ...emailContent,
          }).catch(() => {})
        }
      } catch (err) {
        console.error('[Maintenance] Background email broadcast error:', err)
      }
    })
  }

  // If maintenance mode was activated or message was updated while active, dispatch notice email to all non-admin users in background
  if (current.maintenanceMode && (!wasMaintenance || req.body.maintenanceMessage !== undefined)) {
    setImmediate(async () => {
      try {
        const nonAdminUsers = await User.find({
          role: { $ne: 'admin' },
          accountStatus: 'active',
        }).select('email name role').lean()

        console.log(`[Maintenance] Broadcasting maintenance emails to ${nonAdminUsers.length} non-admin users...`)

        for (const u of nonAdminUsers) {
          if (!u.email) continue
          const emailContent = maintenanceNoticeEmail({
            name: u.name,
            siteName: current.siteName,
            message: current.maintenanceMessage,
            supportEmail: current.supportEmail,
            clientUrl: env.clientUrl,
          })
          await sendEmail({
            to: u.email,
            ...emailContent,
          }).catch(() => {})
        }
      } catch (err) {
        console.error('[Maintenance] Background email broadcast error:', err)
      }
    })
  }

  res.json({ settings: current })
})

export { PlatformSettings }

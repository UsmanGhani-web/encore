import PlatformSettings, { getSettings } from '../models/PlatformSettings.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { recordAudit } from '../services/auditService.js'

export const readSettings = asyncHandler(async (req, res) => {
  const settings = await getSettings()
  res.json({ settings })
})

export const updateSettings = asyncHandler(async (req, res) => {
  const current = await getSettings()
  Object.assign(current, req.body)
  await current.save()

  await recordAudit({
    actor: req.user._id,
    action: 'settings.updated',
    entityType: 'PlatformSettings',
    entityId: current._id,
    metadata: req.body,
  })

  res.json({ settings: current })
})

export { PlatformSettings }

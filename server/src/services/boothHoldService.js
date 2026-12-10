import Booth from '../models/Booth.js'
import ExhibitorApplication from '../models/ExhibitorApplication.js'
import Payment from '../models/Payment.js'
import { notify } from './notificationService.js'

export const BOOTH_HOLD_MINUTES = 10

export function boothHoldUntil(from = new Date()) {
  return new Date(from.getTime() + BOOTH_HOLD_MINUTES * 60 * 1000)
}

/**
 * Releases booths whose payment hold expired without payment.
 * Optionally scoped to a single event or a set of application ids.
 * Paid applications are never released — their hold is just cleared.
 */
export async function releaseExpiredBoothHolds({ event, appIds } = {}) {
  const now = new Date()
  const filter = {
    status: { $in: ['assigned', 'pending'] },
    holdUntil: { $ne: null, $lt: now },
    assignedApplication: { $ne: null },
  }
  if (event) filter.event = event
  if (appIds) filter.assignedApplication = { $in: appIds }

  const expired = await Booth.find(filter).select('event assignedApplication')
  let released = 0

  for (const booth of expired) {
    const app = await ExhibitorApplication.findById(booth.assignedApplication)
      .select('exhibitor event paymentStatus status companyName')
      .lean()

    if (app?.paymentStatus === 'paid') {
      await Booth.updateOne({ _id: booth._id }, { $set: { holdUntil: null } })
      continue
    }

    await Booth.updateOne(
      { _id: booth._id },
      { $set: { status: 'available', assignedExhibitor: null, assignedApplication: null, holdUntil: null, assignedAt: null } },
    )

    if (app && app.status === 'approved') {
      await ExhibitorApplication.updateOne(
        { _id: app._id, paymentStatus: { $ne: 'paid' } },
        { $set: { paymentStatus: 'unpaid' } },
      )
      await Payment.updateMany(
        { application: app._id, status: 'pending' },
        { $set: { status: 'cancelled' } },
      )
      await notify({
        recipient: app.exhibitor,
        type: 'booth.hold_expired',
        title: 'Booth hold expired',
        message: `Your ${BOOTH_HOLD_MINUTES}-minute payment hold for your exhibition booth has expired. Please select a booth again to continue.`,
        relatedEntityType: 'Booth',
        relatedEntityId: booth._id,
      }).catch(() => {})
    }
    released++
  }
  return released
}

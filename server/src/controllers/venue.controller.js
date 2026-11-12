import crypto from 'node:crypto'
import mongoose from 'mongoose'
import { asyncHandler } from '../utils/asyncHandler.js'
import Event from '../models/Event.js'
import VenueLayoutVersion from '../models/VenueLayoutVersion.js'
import VenueSection from '../models/VenueSection.js'
import Seat from '../models/Seat.js'
import Booth from '../models/Booth.js'
import EventVenueAssignment from '../models/EventVenueAssignment.js'
import Booking from '../models/Booking.js'
import SeatHoldLock from '../models/SeatHoldLock.js'
import { HttpError } from '../utils/httpError.js'
import { recordAudit } from '../services/auditService.js'
import { expireVenueSeatHolds, removeSeatHoldLock } from '../services/venueHoldService.js'

const BOOKING_STATES = ['available', 'held', 'confirmed', 'cancelled', 'expired']
const supplementedLayouts = new Set()

function hashGuestHoldToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

function isGuestHoldToken(token) {
  return typeof token === 'string' && /^[a-f\d]{64}$/i.test(token)
}

async function acquireSeatHoldLock({ eventId, ownerKey, seatId, holdUntil, now }) {
  try {
    const lock = await SeatHoldLock.findOneAndUpdate(
      { event: eventId, ownerKey, expiresAt: { $lte: now } },
      { $set: { seat: seatId, seats: [seatId], expiresAt: holdUntil } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    )
    return { lock, acquired: true }
  } catch (err) {
    if (err?.code !== 11000) throw err
    const current = await SeatHoldLock.findOne({ event: eventId, ownerKey, expiresAt: { $gt: now } })
    if (current && (String(current.seat) === String(seatId) || current.seats.some((seat) => String(seat) === String(seatId)))) {
      return { lock: current, acquired: false }
    }
    throw new HttpError(409, 'Complete or release your current seat hold before reserving another seat')
  }
}

function generateBookingKey(eventId, resourceType, resourceId) {
  return (
    eventId.toString().slice(0, 12) +
    '-' +
    resourceType +
    '-' +
    resourceId.toString().slice(0, 12) +
    '-' +
    Date.now().toString(36)
  )
}

/** Public venue summary for the /venue page — no auth required. */
export const getPublicVenue = asyncHandler(async (_req, res) => {
  const [assignment, boothCount] = await Promise.all([
    EventVenueAssignment.findOne({}).sort({ updatedAt: -1 }).select('venueName totalBooths totalSeats'),
    Booth.countDocuments({}),
  ])
  res.json({
    venue: {
      name: assignment?.venueName || 'Encore Convention Center',
      location: 'Central Convention Center',
      capacity: assignment?.totalSeats || 5000,
      address: '123 Event Way',
      boothCount: assignment?.totalBooths ?? boothCount,
      scheduleLabel: 'Check the programme for session times',
    },
  })
})

function generateDefaultVenueLayout(event) {
  const sections = [
    { _id: 'sec-main', code: 'MAIN', name: 'Main Keynote Auditorium', type: 'stage', x: 0, y: -20, width: 40, height: 15, color: '#0E4B5E', sortOrder: 1 },
    { _id: 'sec-expo', code: 'EXPO', name: 'Exhibition Hall Floor', type: 'booths', x: 0, y: 15, width: 60, height: 35, color: '#E5DAC8', sortOrder: 2 },
    { _id: 'sec-vip', code: 'VIP', name: 'Executive VIP Sky Lounge', type: 'seating', x: -35, y: 0, width: 20, height: 30, color: '#DF9638', sortOrder: 3 },
  ]

  const seats = []
  // Generate 16 exhibition booths in a grid
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
      const idx = r * 6 + c + 1
      if (idx > 16) break
      const isSold = idx % 5 === 0
      const isPending = idx === 3 || idx === 11
      seats.push({
        _id: `b-default-${idx}`,
        code: `BOOTH-${String(idx).padStart(2, '0')}`,
        type: 'booth',
        category: idx <= 6 ? 'Premium Island' : 'Standard In-Line',
        priceCategory: idx <= 6 ? 'VIP' : 'Standard',
        x: -20 + c * 8,
        y: 5 + r * 10,
        z: 0,
        width: 3.5,
        depth: 3.5,
        height: 2.5,
        rotation: 0,
        status: isSold ? 'sold' : isPending ? 'pending' : 'available',
        label: `Booth ${idx}`,
        section: 'sec-expo',
      })
    }
  }

  // Generate 24 keynote arena seats
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 8; c++) {
      const idx = r * 8 + c + 1
      const isSold = idx % 4 === 0
      seats.push({
        _id: `s-default-${idx}`,
        code: `SEAT-${String.fromCharCode(65 + r)}${c + 1}`,
        type: 'seat',
        category: r === 0 ? 'Executive' : 'General',
        priceCategory: r === 0 ? 'VIP' : 'Standard',
        x: -16 + c * 4.5,
        y: -14 + r * 3.5,
        z: 0,
        width: 1.2,
        depth: 1.2,
        height: 1.0,
        rotation: 0,
        status: isSold ? 'sold' : 'available',
        label: `Row ${String.fromCharCode(65 + r)} Seat ${c + 1}`,
        section: 'sec-main',
      })
    }
  }

  return {
    event: {
      id: event._id,
      title: event.title,
      venueName: event.venue || 'The Obsidian Grand Dome',
    },
    layout: {
      id: `layout-${event._id}`,
      version: 1,
      name: 'Architectural Dome & Concourse Layout',
      metadata: { capacity: event.capacity || 10000 },
    },
    sections,
    seats,
    counts: {
      totalBooths: 16,
      totalSeats: 24,
      availableBooths: 11,
      availableSeats: 18,
    },
  }
}

async function upsertUnique(Model, filter, update, options) {
  try {
    return await Model.findOneAndUpdate(filter, update, options)
  } catch (err) {
    if (err?.code !== 11000) throw err
    const existing = await Model.findOne(filter)
    if (!existing) throw err
    return existing
  }
}

async function ensureDefaultVenueLayout(event) {
  let assignment = await EventVenueAssignment.findOne({ event: event._id })
  if (assignment?.currentLayoutVersion && await VenueLayoutVersion.exists({ _id: assignment.currentLayoutVersion })) {
    return assignment
  }

  const layout = await upsertUnique(VenueLayoutVersion,
    { event: event._id, version: 1 },
    {
      $set: { isPublished: true },
      $setOnInsert: {
        event: event._id,
        version: 1,
        name: 'Encore Auditorium Seating',
        metadata: { widthMeters: 24, heightMeters: 24, gridUnitMeters: 1 },
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  )

  const sectionDefinitions = [
    { code: 'MAIN', name: 'Main Auditorium', type: 'seated', x: 0, y: 0, width: 24, height: 24, sortOrder: 1 },
    { code: 'STAGE', name: 'Stage', type: 'landmark', x: 0, y: -15, width: 18, height: 2, sortOrder: 0 },
  ]
  const sections = await Promise.all(sectionDefinitions.map((definition) =>
    upsertUnique(VenueSection,
      { event: event._id, layoutVersion: layout._id, code: definition.code },
      { $setOnInsert: { ...definition, event: event._id, layoutVersion: layout._id } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ),
  ))
  const seatingSection = sections.find((section) => section.code === 'MAIN')

  const capacities = [10, 10, 10, 10, 14, 14, 14]
  const rowY = [-8, -5.5, -3, -0.5, 3.5, 6, 8.5]
  const seatOperations = []
  for (let rowIndex = 0; rowIndex < capacities.length; rowIndex += 1) {
    const capacity = capacities[rowIndex]
    const row = String.fromCharCode(65 + rowIndex)
    const spacing = 1.5
    for (let column = 0; column < capacity; column += 1) {
      const code = `${row}-${String(column + 1).padStart(2, '0')}`
      seatOperations.push({
        updateOne: {
          filter: { event: event._id, layoutVersion: layout._id, code },
          update: { $setOnInsert: {
            event: event._id,
            layoutVersion: layout._id,
            section: seatingSection._id,
            code,
            type: 'seat',
            category: rowIndex < 2 ? 'Premium' : 'Standard',
            priceCategory: rowIndex < 2 ? 'VIP' : 'General',
            x: (column - (capacity - 1) / 2) * spacing,
            y: rowY[rowIndex],
            z: 0,
            width: 1.1,
            depth: 0.8,
            height: 0.45,
            status: 'available',
            label: `Row ${row} Seat ${column + 1}`,
            isActive: true,
          } },
          upsert: true,
        },
      })
    }
  }
  try {
    await Seat.bulkWrite(seatOperations, { ordered: false })
  } catch (err) {
    if (err?.code !== 11000 && !err?.writeErrors?.some((writeError) => writeError.code === 11000)) throw err
  }
  const seatDocuments = await Seat.find({ event: event._id, layoutVersion: layout._id, isActive: true, type: 'seat' })
    .sort({ code: 1 })
    .select('_id status')


  await VenueLayoutVersion.updateOne(
    { _id: layout._id },
    { $set: { sections: sections.map((section) => section._id), seats: seatDocuments.map((seat) => seat._id) } },
  )
  assignment = await upsertUnique(EventVenueAssignment,
    { event: event._id },
    {
      $set: {
        venueName: event.venue || 'Encore Convention Center',
        currentLayoutVersion: layout._id,
        totalBooths: 0,
        totalSeats: seatDocuments.length,
        availableBooths: 0,
        availableSeats: seatDocuments.filter((seat) => seat.status === 'available').length,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  )
  return assignment
}

async function ensureSupplementalSeating(eventId, layoutVersionId) {
  const layoutKey = `${eventId}:${layoutVersionId}`
  if (supplementedLayouts.has(layoutKey)) return
  const [existingSections, existingSeats] = await Promise.all([
    VenueSection.find({ event: eventId, layoutVersion: layoutVersionId, isActive: true }),
    Seat.find({ event: eventId, layoutVersion: layoutVersionId, isActive: true, type: 'seat' })
      .select('section x y code label'),
  ])
  const seatingSections = existingSections.filter((section) => ['seated', 'seating', 'mixed'].includes(section.type))
  const existingWomenSection = existingSections.find((section) => /women|prism\s*her|\bher\b/i.test(`${section.name || ''} ${section.code || ''}`))
  const mainSeatingSections = seatingSections.filter((section) => String(section._id) !== String(existingWomenSection?._id))
  const core = mainSeatingSections.find((section) => section.code === 'MAIN') || mainSeatingSections[0]
  const stage = existingSections.find((section) => section.code === 'STAGE' || section.type === 'landmark')
  const sectionBounds = mainSeatingSections.reduce((bounds, section) => {
    const x = Number(section.x) || 0
    const y = Number(section.y) || 0
    const width = Math.max(1, Number(section.width) || 1)
    const depth = Math.max(1, Number(section.height) || 1)
    bounds.minX = Math.min(bounds.minX, x - width / 2)
    bounds.maxX = Math.max(bounds.maxX, x + width / 2)
    bounds.minY = Math.min(bounds.minY, y - depth / 2)
    bounds.maxY = Math.max(bounds.maxY, y + depth / 2)
    return bounds
  }, { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity })
  if (!Number.isFinite(sectionBounds.minX)) {
    sectionBounds.minX = -12
    sectionBounds.maxX = 12
    sectionBounds.minY = -12
    sectionBounds.maxY = 12
  }

  const centerX = Number(core?.x) || 0
  const centerY = Number(core?.y) || 0
  const frontColumns = 12
  const frontRows = 3
  const frontSpacingX = 1.5
  const frontSpacingY = 1.45
  const frontWidth = (frontColumns - 1) * frontSpacingX + 1.1
  const frontDepth = (frontRows - 1) * frontSpacingY + 1
  const frontY = stage
    ? (Number(stage.y) || 0) + (Number(stage.height) || 0) / 2 + frontDepth / 2 + 1
    : sectionBounds.minY - frontDepth / 2 - 1

  const sideColumns = 5
  const sideRows = 6
  const sideSpacingX = 1.3
  const sideSpacingY = 1.45
  const sideWidth = (sideColumns - 1) * sideSpacingX + 1.1
  const sideDepth = (sideRows - 1) * sideSpacingY + 1
  const sideX = sectionBounds.minX - sideWidth / 2 - 1.5

  const iColumns = 12
  const iRows = 8
  const iSpacingX = 1.5
  const iSpacingY = 1.45
  const iWidth = (iColumns - 1) * iSpacingX + 1.1
  const iDepth = (iRows - 1) * iSpacingY + 1
  const existingWomenSeatIds = new Set(existingWomenSection ? existingSeats
    .filter((seat) => String(seat.section) === String(existingWomenSection._id))
    .map((seat) => String(seat._id)) : [])
  const nonWomenSeats = existingSeats.filter((seat) => !existingWomenSeatIds.has(String(seat._id)))
  const currentMaxSeatY = nonWomenSeats.length
    ? Math.max(...nonWomenSeats.map((seat) => Number(seat.y) || 0))
    : sectionBounds.maxY
  const iY = currentMaxSeatY + 1 + iDepth / 2

  const existingWomenSeats = existingWomenSection
    ? existingSeats.filter((seat) => String(seat.section) === String(existingWomenSection._id))
    : []
  const womenSeatRows = new Map()
  existingWomenSeats
    .slice()
    .sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }))
    .forEach((seat, index) => {
      const rowName = seat.label?.match(/row\s+([a-z]+)/i)?.[1]?.toUpperCase()
        ?? seat.code.match(/^[A-Z0-9]+[-_ ]([A-Z]+)[-_ ]/i)?.[1]
        ?? seat.code.match(/^([A-Z]+)[-_ ]/i)?.[1]
        ?? String.fromCharCode(65 + Math.floor(index / 5))
      if (!womenSeatRows.has(rowName)) womenSeatRows.set(rowName, [])
      womenSeatRows.get(rowName).push(seat)
    })
  const womenColumns = Math.max(5, ...[...womenSeatRows.values()].map((row) => row.length))
  const womenRows = Math.max(4, womenSeatRows.size)
  const womenSpacingX = 1.4
  const womenSpacingY = 1.45
  const womenWidth = Math.max((womenColumns - 1) * womenSpacingX + 1.1, Number(existingWomenSection?.width) || 0)
  const womenDepth = Math.max((womenRows - 1) * womenSpacingY + 1, Number(existingWomenSection?.height) || 0)

  const baseDefinitions = [
    { code: 'PRISON_FRONT', name: 'Prison Front Seating', type: 'seated', x: centerX, y: frontY, width: frontWidth, height: frontDepth, color: '#34556B', columns: frontColumns, rows: frontRows, spacingX: frontSpacingX, spacingY: frontSpacingY, prefix: 'PF' },
    { code: 'PRISON_SIDE', name: 'Prison Side Seating', type: 'seated', x: sideX, y: centerY, width: sideWidth, height: sideDepth, color: '#7A6546', columns: sideColumns, rows: sideRows, spacingX: sideSpacingX, spacingY: sideSpacingY, prefix: 'PS' },
    { code: 'PRISON_I', name: 'Prison I Seating', type: 'seated', x: centerX, y: iY, width: iWidth, height: iDepth, color: '#614C68', columns: iColumns, rows: iRows, spacingX: iSpacingX, spacingY: iSpacingY, prefix: 'PI' },
    { code: 'PRISM_HER', name: "Women's Seating · Prism Her", type: 'seated', x: sectionBounds.maxX + womenWidth / 2 + 1.5, y: centerY, width: womenWidth, height: womenDepth, color: '#A858DC', columns: womenColumns, rows: womenRows, spacingX: womenSpacingX, spacingY: womenSpacingY, prefix: 'PH' },
  ]
  const existingSectionForDefinition = (definition) => existingSections.find((section) => section.code === definition.code)
    || existingSections.find((section) => {
      const identity = `${section.name || ''} ${section.code || ''}`
      if (definition.code === 'PRISM_HER') return /women|prism\s*her|\bher\b/i.test(identity)
      return new RegExp(definition.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(identity)
    })
  const definitions = baseDefinitions.map((definition) => {
    const existing = existingSectionForDefinition(definition)
    return existing ? { ...definition, code: existing.code, name: existing.name || definition.name } : definition
  })
  const supplementalSectionCodes = new Set(definitions.map((definition) => definition.code))

  const nextSortOrder = Math.max(0, ...existingSections.map((section) => Number(section.sortOrder) || 0)) + 1
  const supplementalSections = await Promise.all(definitions.map(async (definition, index) => {
    const existing = existingSections.find((section) => section.code === definition.code)
    const insertFields = {
      event: eventId,
      layoutVersion: layoutVersionId,
      code: definition.code,
      name: definition.name,
      type: definition.type,
      x: definition.x,
      y: definition.y,
      width: definition.width,
      height: definition.height,
      color: definition.color,
      sortOrder: nextSortOrder + index,
      isActive: true,
    }
    if (existing && definition.prefix === 'PH') {
      await VenueSection.updateOne(
        { _id: existing._id },
        { $set: { x: definition.x, y: definition.y, width: definition.width, height: definition.height, color: definition.color } },
      )
      return existing
    }
    return upsertUnique(
      VenueSection,
      { event: eventId, layoutVersion: layoutVersionId, code: definition.code },
      { $setOnInsert: insertFields },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    )
  }))

  const seatCountBySection = new Map()
  existingSeats.forEach((seat) => {
    const sectionId = String(seat.section)
    seatCountBySection.set(sectionId, (seatCountBySection.get(sectionId) || 0) + 1)
  })
  const sectionForDefinition = new Map(supplementalSections.map((section) => [section.code, section]))
  const womenSection = supplementalSections.find((section) => section.code === definitions.find((definition) => definition.prefix === 'PH')?.code)
  const womenSeatRepositionOps = []
  if (existingWomenSeats.length && womenSection) {
    const rows = [...womenSeatRows.entries()].sort(([a], [b]) => a.localeCompare(b))
    rows.forEach(([, rowSeats], rowIndex) => {
      rowSeats.forEach((seat, columnIndex) => {
        womenSeatRepositionOps.push({
          updateOne: {
            filter: { _id: seat._id, event: eventId, layoutVersion: layoutVersionId },
            update: { $set: {
              x: (Number(womenSection.x) || 0) + (columnIndex - (rowSeats.length - 1) / 2) * womenSpacingX,
              y: (Number(womenSection.y) || 0) + (rowIndex - (rows.length - 1) / 2) * womenSpacingY,
              rotation: 0,
            } },
          },
        })
      })
    })
  }
  if (womenSeatRepositionOps.length) await Seat.bulkWrite(womenSeatRepositionOps, { ordered: false })

  const allSeatDefinitions = [
    ...definitions.map((definition) => ({ ...definition, section: sectionForDefinition.get(definition.code) })),
    ...seatingSections
      .filter((section) => !supplementalSectionCodes.has(section.code))
      .filter((section) => !seatCountBySection.get(String(section._id)))
      .filter((section) => Number(section.width) >= 3 && Number(section.height) >= 3)
      .map((section) => {
        const columns = Math.max(2, Math.min(12, Math.floor(Number(section.width) / 1.45)))
        const rows = Math.max(2, Math.min(8, Math.floor(Number(section.height) / 1.7)))
        return {
          section,
          prefix: String(section.code || 'SEAT').replace(/[^A-Z0-9]/gi, '').slice(0, 8).toUpperCase() || 'SEAT',
          columns,
          rows,
          spacingX: Math.min(1.45, (Number(section.width) - 1) / (columns - 1)),
          spacingY: Math.min(1.55, (Number(section.height) - 1) / (rows - 1)),
        }
      }),
  ]

  const seatOperations = []
  for (const definition of allSeatDefinitions) {
    const section = definition.section
    if (!section || seatCountBySection.get(String(section._id))) continue
    for (let rowIndex = 0; rowIndex < definition.rows; rowIndex += 1) {
      const row = String.fromCharCode(65 + rowIndex)
      for (let column = 0; column < definition.columns; column += 1) {
        const code = `${definition.prefix}-${row}-${String(column + 1).padStart(2, '0')}`
        seatOperations.push({
          updateOne: {
            filter: { event: eventId, layoutVersion: layoutVersionId, code },
            update: { $setOnInsert: {
              event: eventId,
              layoutVersion: layoutVersionId,
              section: section._id,
              code,
              type: 'seat',
              category: definition.prefix === 'PH' ? 'Prism Her' : 'General',
              priceCategory: definition.prefix === 'PH' ? 'Women' : 'General',
              x: (column - (definition.columns - 1) / 2) * definition.spacingX + (Number(section.x) || 0),
              y: (rowIndex - (definition.rows - 1) / 2) * definition.spacingY + (Number(section.y) || 0),
              z: 0,
              width: 1.05,
              depth: 0.82,
              height: 0.45,
              rotation: 0,
              status: 'available',
              label: `Row ${row} Seat ${column + 1}`,
              isActive: true,
            } },
            upsert: true,
          },
        })
      }
    }
  }
  if (seatOperations.length) {
    try {
      await Seat.bulkWrite(seatOperations, { ordered: false })
    } catch (err) {
      if (err?.code !== 11000 && !err?.writeErrors?.some((writeError) => writeError.code === 11000)) throw err
    }
  }

  const [allSections, allSeats] = await Promise.all([
    VenueSection.find({ event: eventId, layoutVersion: layoutVersionId, isActive: true }).select('_id'),
    Seat.find({ event: eventId, layoutVersion: layoutVersionId, isActive: true }).select('_id type status'),
  ])
  await Promise.all([
    VenueLayoutVersion.updateOne(
      { _id: layoutVersionId },
      { $addToSet: { sections: { $each: allSections.map((section) => section._id) }, seats: { $each: allSeats.map((seat) => seat._id) } } },
    ),
    EventVenueAssignment.updateOne(
      { event: eventId, currentLayoutVersion: layoutVersionId },
      { $set: {
        totalSeats: allSeats.filter((seat) => seat.type === 'seat').length,
        availableSeats: allSeats.filter((seat) => seat.type === 'seat' && seat.status === 'available').length,
      } },
    ),
  ])
  supplementedLayouts.add(layoutKey)
}

export const getVenueLayout = asyncHandler(async (req, res) => {
  const { eventId } = req.params
  const event = await Event.findById(eventId)
  if (!event) throw new HttpError(404, 'Event not found')
  let assignment = await EventVenueAssignment.findOne({ event: eventId })
  if (!assignment?.currentLayoutVersion || !(await VenueLayoutVersion.exists({ _id: assignment.currentLayoutVersion }))) {
    assignment = await ensureDefaultVenueLayout(event)
  }
  await ensureSupplementalSeating(eventId, assignment.currentLayoutVersion)
  await expireVenueSeatHolds()
  const layout = await VenueLayoutVersion.findById(assignment.currentLayoutVersion)
    .populate('sections')
    .populate('seats')
  if (!layout) throw new HttpError(404, 'No published venue layout for this event')
  const seats = await Seat.find({
    event: eventId,
    layoutVersion: assignment.currentLayoutVersion,
    isActive: true,
  }).select(
    'code type category priceCategory x y z width depth height rotation status label section holdUntil holdBy',
  )
  const sections = await VenueSection.find({
    event: eventId,
    layoutVersion: assignment.currentLayoutVersion,
    isActive: true,
  }).select('code name type x y width height color sortOrder')
  res.json({
    event: {
      id: event._id,
      title: event.title,
      venueName: assignment.venueName,
      ticketPrice: event.ticketPrice ?? 0,
      currency: event.currency ?? 'USD',
    },
    layout: {
      id: layout._id,
      version: layout.version,
      name: layout.name,
      metadata: layout.metadata,
    },
    sections,
    seats,
    counts: {
      totalBooths: seats.filter((seat) => seat.type === 'booth').length,
      totalSeats: seats.filter((seat) => seat.type === 'seat').length,
      availableBooths: seats.filter((seat) => seat.type === 'booth' && seat.status === 'available').length,
      availableSeats: seats.filter((seat) => seat.type === 'seat' && seat.status === 'available').length,
    },
  })
})

export const holdSeat = asyncHandler(async (req, res) => {
  const { eventId } = req.params
  const { seatId, idempotencyKey } = req.body
  let { guestHoldToken } = req.body
  if (!req.user && !guestHoldToken) guestHoldToken = crypto.randomBytes(32).toString('hex')
  if (!req.user && !isGuestHoldToken(guestHoldToken)) {
    throw new HttpError(400, 'A secure guest hold token is required')
  }
  if (!mongoose.isValidObjectId(seatId)) throw new HttpError(400, 'Valid seat ID required')
  if (idempotencyKey && idempotencyKey.length > 256) throw new HttpError(400, 'Invalid idempotency key length')
  const event = await Event.findById(eventId)
  if (!event) throw new HttpError(404, 'Event not found')
  let assignment = await EventVenueAssignment.findOne({ event: eventId })
  if (!assignment?.currentLayoutVersion) assignment = await ensureDefaultVenueLayout(event)

  const now = new Date()
  const holdUntil = new Date(now.getTime() + 10 * 60 * 1000)
  if (!req.user) {
    const tokenAlreadyOwnsHold = await Booking.exists({
      event: eventId,
      resource: 'seat',
      state: 'held',
      guestTokenHash: hashGuestHoldToken(guestHoldToken),
      holdUntil: { $gt: now },
    })
    if (!tokenAlreadyOwnsHold && req.body.guestHoldToken) {
      guestHoldToken = crypto.randomBytes(32).toString('hex')
    }
  }
  const guestTokenHash = req.user ? null : hashGuestHoldToken(guestHoldToken)
  await expireVenueSeatHolds(now)

  const activeHold = await Booking.findOne({
    event: eventId,
    resource: 'seat',
    state: 'held',
    holdUntil: { $gt: now },
    ...(req.user ? { user: req.user._id } : { guestTokenHash }),
  }).select('_id seat')
  if (activeHold && String(activeHold.seat) !== String(seatId)) {
    throw new HttpError(409, 'Complete or release your current seat hold before reserving another seat')
  }

  const existingOwnedSeat = await Seat.findOne({
    _id: seatId,
    event: eventId,
    status: 'pending',
    ...(req.user ? { holdBy: req.user._id } : { holdTokenHash: guestTokenHash }),
    holdUntil: { $gt: now },
  }).select('_id holdUntil')
  if (existingOwnedSeat) {
    const existingBooking = await Booking.findOne({
      event: eventId,
      seat: seatId,
      resource: 'seat',
      ...(req.user ? { user: req.user._id } : { guestTokenHash }),
      state: 'held',
      holdUntil: { $gt: now },
    }).select('_id holdUntil bookingKey +guestTokenHash')
    if (existingBooking) {
      await acquireSeatHoldLock({
        eventId,
        ownerKey: req.user ? `user:${req.user._id}` : `guest:${guestTokenHash}`,
        seatId,
        holdUntil: existingBooking.holdUntil,
        now,
      })
      return res.json({
        success: true,
        bookingId: existingBooking._id,
        state: 'held',
        holdUntil: existingBooking.holdUntil,
        bookingKey: existingBooking.bookingKey,
        guestHoldToken: req.user ? undefined : guestHoldToken,
      })
    }
  }

  // The seat document is the atomic lock. This works on standalone MongoDB
  // too, while ensuring only one request can claim an available seat.
  const ownerKey = req.user ? `user:${req.user._id}` : `guest:${guestTokenHash}`
  const { acquired: holdLockAcquired } = await acquireSeatHoldLock({ eventId, ownerKey, seatId, holdUntil, now })
  const seat = await Seat.findOneAndUpdate({
    _id: seatId,
    event: eventId,
    isActive: true,
    $or: [
      { status: 'available' },
      { status: 'pending', holdUntil: { $lte: now } },
    ],
  }, {
    $set: { status: 'pending', holdUntil, holdBy: req.user?._id ?? null, holdTokenHash: guestTokenHash },
  }, { new: true })
  if (!seat) {
    if (holdLockAcquired) await SeatHoldLock.deleteOne({ event: eventId, ownerKey, seat: seatId, expiresAt: holdUntil })
    throw new HttpError(409, 'Seat is no longer available or already held')
  }

  const bookingKey = idempotencyKey || `${eventId}-seat-${seat._id}`
  try {
    let booking = await Booking.findOne({
      $or: [
        { bookingKey },
        { event: eventId, seat: seatId, resource: 'seat' },
      ],
    }).select('+guestTokenHash')
    if (booking) {
      if (booking.state === 'confirmed') {
        throw new HttpError(409, 'This seat is already confirmed and booked')
      }
      const belongsToCaller = req.user
        ? String(booking.user) === String(req.user._id)
        : booking.guestTokenHash === guestTokenHash
      if (booking.state === 'held' && !belongsToCaller && new Date(booking.holdUntil) > now) {
        throw new HttpError(409, 'Seat is currently held by another attendee')
      }
      const previousState = booking.state
      booking.user = req.user?._id ?? null
      booking.state = 'held'
      booking.bookingKey = bookingKey
      booking.holdUntil = holdUntil
      booking.holdBy = req.user?._id ?? null
      booking.guestTokenHash = guestTokenHash
      booking.idempotencyKey = idempotencyKey || undefined
      if (!Array.isArray(booking.transitions)) booking.transitions = []
      booking.transitions.push({ from: previousState, to: 'held', by: req.user?._id ?? null, reason: 'Seat hold claimed' })
      await booking.save()
    } else {
      booking = await Booking.findOneAndUpdate(
        { event: eventId, seat: seatId, resource: 'seat' },
        {
          $set: {
            user: req.user?._id ?? null,
            state: 'held',
            bookingKey,
            holdUntil,
            holdBy: req.user?._id ?? null,
            guestTokenHash,
            idempotencyKey: idempotencyKey || undefined,
          },
          $push: {
            transitions: { from: 'available', to: 'held', by: req.user?._id ?? null, reason: 'Initial seat hold' },
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      )
    }
    if (req.user) {
      await recordAudit({
        actor: req.user._id,
        action: 'BOOKING_HELD',
        entityType: 'booking',
        entityId: booking._id,
        metadata: { eventId, seatId: seat._id, bookingKey, holdUntil },
      }).catch((err) => console.error('[venue] hold audit failed:', err.message))
    }
    res.json({ success: true, bookingId: booking._id, state: 'held', holdUntil, bookingKey, guestHoldToken: req.user ? undefined : guestHoldToken })
  } catch (err) {
    console.error('[venue] holdSeat error:', err)
    // Undo the seat lock if its booking record could not be created. The
    // holdUntil condition prevents this rollback from clearing a newer hold.
    await Seat.updateOne(
      { _id: seat._id, status: 'pending', holdBy: req.user?._id ?? null, holdTokenHash: guestTokenHash, holdUntil },
      { $set: { status: 'available', holdUntil: null, holdBy: null, holdTokenHash: null } },
    ).catch((rollbackError) => console.error('[venue] hold rollback failed:', rollbackError.message))
    if (holdLockAcquired) await SeatHoldLock.deleteOne({ event: eventId, ownerKey, seat: seatId, expiresAt: holdUntil })
    if (err?.code === 11000) throw new HttpError(409, 'Seat is already held or reserved')
    if (err instanceof HttpError) throw err
    throw new HttpError(400, err.message || 'Could not place hold on seat')
  }
})

export const getGuestSeatHold = asyncHandler(async (req, res) => {
  const { eventId } = req.params
  const { guestHoldToken } = req.body ?? {}
  if (!isGuestHoldToken(guestHoldToken)) {
    throw new HttpError(400, 'A secure guest hold token is required')
  }
  const bookings = await Booking.find({
    event: eventId,
    resource: 'seat',
    state: 'held',
    guestTokenHash: hashGuestHoldToken(guestHoldToken),
    holdUntil: { $gt: new Date() },
  })
    .select('_id holdUntil reservationGroupId seat')
    .sort({ createdAt: 1 })
  if (!bookings.length) throw new HttpError(404, 'Guest seat hold expired or not found')

  const seatDocs = await Seat.find({ _id: { $in: bookings.map((booking) => booking.seat).filter(Boolean) } })
    .select('code category type priceCategory status x y z width depth height rotation label section')
    .populate('section', 'code name')
    .lean()
  const seatById = new Map(seatDocs.map((seat) => [String(seat._id), seat]))
  if (bookings.some((booking) => !seatById.get(String(booking.seat)))) {
    throw new HttpError(404, 'Guest seat hold expired or not found')
  }
  const seats = bookings.map((booking) => ({
    ...seatById.get(String(booking.seat)),
    status: 'pending',
    bookingId: booking._id,
    expiresAt: booking.holdUntil,
  }))
  res.json({
    bookingId: bookings[0]._id,
    bookingIds: bookings.map((booking) => booking._id),
    reservationGroupId: bookings[0].reservationGroupId,
    holdUntil: bookings[0].holdUntil,
    seats,
    seat: seats[0],
  })
})

export const claimGuestSeatHold = asyncHandler(async (req, res) => {
  const { eventId } = req.params
  const { guestHoldToken } = req.body ?? {}
  if (!req.user) throw new HttpError(401, 'Sign in to claim your seat hold')
  if (!isGuestHoldToken(guestHoldToken)) {
    throw new HttpError(400, 'A secure guest hold token is required')
  }
  const now = new Date()
  const tokenHash = hashGuestHoldToken(guestHoldToken)
  const bookings = await Booking.find({
    event: eventId,
    resource: 'seat',
    state: 'held',
    guestTokenHash: tokenHash,
    holdUntil: { $gt: now },
  }).select('_id seat holdUntil reservationGroupId').sort({ createdAt: 1 })
  if (!bookings.length) throw new HttpError(409, 'Guest seat hold expired or not found')
  const bookingIds = bookings.map((booking) => booking._id)
  const seatIds = bookings.map((booking) => booking.seat)
  const holdUntil = bookings[0].holdUntil

  const existingUserHold = await Booking.findOne({
    event: eventId,
    user: req.user._id,
    resource: 'seat',
    state: 'held',
    holdUntil: { $gt: now },
  }).select('_id')
  if (existingUserHold) throw new HttpError(409, 'Release your existing seat hold before claiming this guest hold')

  const ownerKey = `user:${req.user._id}`
  const { acquired: userLockAcquired } = await acquireSeatHoldLock({
    eventId,
    ownerKey,
    seatId: seatIds[0],
    holdUntil,
    now,
  })
  if (!userLockAcquired) throw new HttpError(409, 'A seat hold request for this account is already in progress')
  try {
    await SeatHoldLock.updateOne(
      { event: eventId, ownerKey, seat: seatIds[0], expiresAt: holdUntil },
      { $set: { seats: seatIds } },
    )
  } catch (err) {
    await SeatHoldLock.deleteOne({ event: eventId, ownerKey, seat: seatIds[0], expiresAt: holdUntil })
    throw err
  }

  const seatResult = await Seat.updateMany(
    { _id: { $in: seatIds }, event: eventId, status: 'pending', holdTokenHash: tokenHash, holdUntil: { $gt: now } },
    { $set: { holdBy: req.user._id, holdTokenHash: null } },
  )
  const restoreGuestLock = async () => {
    await Seat.updateMany(
      { _id: { $in: seatIds }, event: eventId, status: 'pending', holdBy: req.user._id, holdUntil },
      { $set: { holdBy: null, holdTokenHash: tokenHash } },
    )
    await SeatHoldLock.deleteOne({ event: eventId, ownerKey, seat: seatIds[0], expiresAt: holdUntil })
  }
  if (seatResult.modifiedCount !== bookings.length) {
    await restoreGuestLock()
    throw new HttpError(409, 'Seat hold expired or is no longer available')
  }

  let bookingResult
  try {
    bookingResult = await Booking.updateMany(
      { _id: { $in: bookingIds }, state: 'held', guestTokenHash: tokenHash, holdUntil: { $gt: now } },
      { $set: { user: req.user._id, holdBy: req.user._id, guestTokenHash: null } },
    )
  } catch (err) {
    await restoreGuestLock().catch((rollbackError) => console.error('[venue] guest claim rollback failed:', rollbackError.message))
    await Booking.updateMany(
      { _id: { $in: bookingIds }, state: 'held', user: req.user._id, holdUntil: { $gt: now } },
      { $set: { user: null, holdBy: null, guestTokenHash: tokenHash } },
    ).catch((rollbackError) => console.error('[venue] guest booking rollback failed:', rollbackError.message))
    if (err?.code === 11000) throw new HttpError(409, 'This seat already has a booking in your account')
    throw err
  }
  if (bookingResult.modifiedCount !== bookings.length) {
    await restoreGuestLock()
    await Booking.updateMany(
      { _id: { $in: bookingIds }, state: 'held', user: req.user._id, holdUntil: { $gt: now } },
      { $set: { user: null, holdBy: null, guestTokenHash: tokenHash } },
    )
    throw new HttpError(409, 'Seat hold changed while signing in')
  }
  await SeatHoldLock.deleteOne({ event: eventId, ownerKey: `guest:${tokenHash}`, seat: seatIds[0] })
  res.json({ success: true, bookingIds, reservationGroupId: bookings[0].reservationGroupId, holdUntil })
})

export const releaseSeat = asyncHandler(async (req, res) => {
  const { eventId } = req.params
  const { seatId, guestHoldToken } = req.body
  if (guestHoldToken != null && !isGuestHoldToken(guestHoldToken)) {
    throw new HttpError(400, 'Invalid guest hold token')
  }
  if (!req.user && !guestHoldToken) {
    throw new HttpError(401, 'Sign in or provide your guest hold token to release this seat')
  }
  if (!seatId) throw new HttpError(400, 'Seat ID required')
  const event = await Event.findById(eventId)
  if (!event) throw new HttpError(404, 'Event not found')
  const guestTokenHash = guestHoldToken ? hashGuestHoldToken(guestHoldToken) : null
  const isGuestHold = Boolean(guestTokenHash)
  const seatQuery = {
    _id: seatId,
    event: eventId,
    status: 'pending',
    ...(req.user && isGuestHold
      ? { $or: [{ holdTokenHash: guestTokenHash }, { holdBy: req.user._id }] }
      : isGuestHold
      ? { holdTokenHash: guestTokenHash }
      : { holdBy: req.user._id }),
  }
  const seat = await Seat.findOneAndUpdate(
    seatQuery,
    { $set: { status: 'available', holdUntil: null, holdBy: null, holdTokenHash: null } },
    { new: false },
  )
  if (!seat) throw new HttpError(404, 'Seat hold not found or not owned by you')

  try {
    const bookingQuery = {
      event: eventId,
      seat: seatId,
      state: 'held',
      ...(req.user && isGuestHold
        ? { $or: [{ guestTokenHash }, { user: req.user._id }] }
        : isGuestHold
        ? { guestTokenHash }
        : { user: req.user._id }),
    }
    await Booking.updateMany(
      bookingQuery,
      { $set: { state: 'released' } },
    )
  } catch (err) {
    // Restore this hold only if another request has not claimed the seat.
    await Seat.updateOne(
      { _id: seatId, status: 'available', holdBy: null, holdTokenHash: null },
      { $set: { status: 'pending', holdUntil: seat.holdUntil, holdBy: seat.holdBy, holdTokenHash: seat.holdTokenHash } },
    ).catch((rollbackError) => console.error('[venue] release rollback failed:', rollbackError.message))
    throw err
  }

  if (isGuestHold) {
    await removeSeatHoldLock(eventId, `guest:${guestTokenHash}`, seatId).catch(() => {})
  }
  if (req.user) {
    await removeSeatHoldLock(eventId, `user:${req.user._id}`, seatId).catch(() => {})
  }

  if (req.user) {
    await recordAudit({ actor: req.user._id, action: 'SEAT_RELEASED', entityType: 'seat', entityId: seat._id, metadata: { eventId, seatId: seat._id } })
      .catch((err) => console.error('[venue] release audit failed:', err.message))
  }
  res.json({ success: true, seatId: seat._id, status: 'available' })
})



export const releaseBookingHold = asyncHandler(async (req, res) => {
  const { eventId } = req.params
  const { bookingId, idempotencyKey } = req.body
  if (!req.user) throw new HttpError(401, 'Authentication required')
  if (!bookingId) throw new HttpError(400, 'Booking ID required')
  const event = await Event.findById(eventId)
  if (!event) throw new HttpError(404, 'Event not found')
  const session = await mongoose.startSession()
  session.startTransaction()
  try {
    const booking = await Booking.findById(bookingId).populate('seat').session(session)
    if (!booking) { await session.abortTransaction(); throw new HttpError(404, 'Booking not found') }
    if (booking.event.toString() !== eventId) { await session.abortTransaction(); throw new HttpError(400, 'Booking does not belong to this event') }
    if (booking.user.toString() !== req.user._id.toString()) { await session.abortTransaction(); throw new HttpError(403, 'Not authorized to release this hold') }
    if (booking.state !== 'held') { await session.abortTransaction(); throw new HttpError(409, 'Cannot release hold in ' + booking.state + ' state') }
    booking.state = 'released'
    await booking.save({ session })
    if (booking.resource === 'seat') {
      const seat = await Seat.findById(booking.seat).session(session)
      if (seat) { seat.status = 'available'; seat.holdUntil = undefined; seat.holdBy = undefined; seat.holdTokenHash = undefined; await seat.save({ session }) }
    }
    await session.commitTransaction()
    session.endSession()
    await removeSeatHoldLock(eventId, `user:${req.user._id}`, booking.seat)
    await recordAudit({ actor: req.user._id, action: 'BOOKING_RELEASED', entityType: 'booking', entityId: booking._id, metadata: { eventId, resource: booking.resource, seatId: booking.seat } })
    res.json({ success: true, state: 'released' })
  } catch (err) {
    await session.abortTransaction()
    session.endSession()
    throw err
  }
})

export const confirmBooking = asyncHandler(async (req, res) => {
  const { eventId } = req.params
  const { bookingId, idempotencyKey } = req.body
  if (!req.user) throw new HttpError(401, 'Authentication required')
  if (!bookingId) throw new HttpError(400, 'Booking ID required')
  const event = await Event.findById(eventId)
  if (!event) throw new HttpError(404, 'Event not found')
  if ((event.ticketPrice ?? 0) > 0) {
    throw new HttpError(402, 'Complete payment for this seat before confirming the booking')
  }
  const session = await mongoose.startSession()
  session.startTransaction()
  try {
    if (idempotencyKey) {
      const existing = await Booking.findOne({ idempotencyKey, _id: { $ne: bookingId }, state: 'confirmed' }).session(session)
      if (existing) throw new HttpError(409, 'Booking already confirmed')
    }
    const booking = await Booking.findById(bookingId).session(session)
    if (!booking) { await session.abortTransaction(); throw new HttpError(404, 'Booking not found') }
    if (booking.event.toString() !== eventId) { await session.abortTransaction(); throw new HttpError(400, 'Booking does not belong to this event') }
    if (booking.user && booking.user.toString() !== req.user._id.toString()) {
      await session.abortTransaction()
      throw new HttpError(403, 'Not authorized to confirm this booking')
    }
    if (!booking.user) {
      booking.user = req.user._id
    }
    if (booking.state !== 'held') { await session.abortTransaction(); throw new HttpError(409, 'Cannot confirm booking in ' + booking.state + ' state') }
    if (booking.price > 0) throw new HttpError(402, 'Complete payment for this seat before confirming the booking')
    if (booking.resource !== 'seat' || !booking.seat) throw new HttpError(400, 'This confirmation endpoint is for seat bookings')
    const now = new Date()
    const seat = await Seat.findOneAndUpdate(
      {
        _id: booking.seat,
        event: eventId,
        isActive: true,
        type: 'seat',
        status: 'pending',
        $or: [{ holdBy: req.user._id }, { holdTokenHash: { $exists: true, $ne: null } }],
        holdUntil: { $gt: now },
      },
      { $set: { status: 'sold', holdUntil: null, holdBy: null, holdTokenHash: null } },
      { returnDocument: 'after', session },
    )
    if (!seat) throw new HttpError(409, 'Seat hold expired or is no longer available')
    booking.state = 'confirmed'
    booking.lastConfirmedAt = new Date()
    await booking.save({ session })
    await session.commitTransaction()
    session.endSession()
    await removeSeatHoldLock(eventId, `user:${req.user._id}`, booking.seat)
    await recordAudit({
      actor: req.user._id,
      action: 'BOOKING_CONFIRMED',
      entityType: 'booking',
      entityId: booking._id,
      metadata: { eventId, resource: booking.resource, seatId: booking.seat, boothId: booking.booth },
    }).catch((err) => console.error('[venue] confirmation audit failed:', err.message))
    res.json({
      success: true,
      bookingId: booking._id,
      state: 'confirmed',
      confirmedAt: booking.lastConfirmedAt,
    })
  } catch (err) {
    if (session.inTransaction()) await session.abortTransaction()
    session.endSession()
    throw err
  }
})

export const getAvailability = asyncHandler(async (req, res) => {
        const { eventId } = req.params
        const { seatIds, boothIds } = req.body
        const event = await Event.findById(eventId)
        if (!event) throw new HttpError(404, 'Event not found')
        const assignment = await EventVenueAssignment.findOne({ event: eventId })
        if (!assignment || !assignment.currentLayoutVersion) {
          throw new HttpError(404, 'No published venue layout for this event')
        }
        const results = []
        if (seatIds && seatIds.length) {
          const seats = await Seat.find({ _id: { $in: seatIds }, layoutVersion: assignment.currentLayoutVersion, isActive: true })
            .select('code type status holdUntil holdBy')
          results.push(...seats.map((s) => ({ resource: 'seat', id: s._id, code: s.code, status: s.status, holdUntil: s.holdUntil })))
        }
        if (boothIds && boothIds.length) {
          const booths = await Booth.find({ _id: { $in: boothIds }, event: eventId, isActive: true })
            .select('code type status holdUntil holdBy')
          results.push(...booths.map((b) => ({ resource: 'booth', id: b._id, code: b.code, status: b.status, holdUntil: b.holdUntil })))
    }
    res.json({ eventId, resources: results })
})

export const holdSeats = asyncHandler(async (req, res) => {
  const { eventId } = req.params
  const { seatIds, durationMinutes = 10 } = req.body
  let { guestHoldToken } = req.body
  if (!req.user && !guestHoldToken) guestHoldToken = crypto.randomBytes(32).toString('hex')
  if (!req.user && !isGuestHoldToken(guestHoldToken)) throw new HttpError(400, 'A secure guest hold token is required')
  if (!Array.isArray(seatIds) || seatIds.length === 0 || seatIds.length > 100) throw new HttpError(400, 'Select between 1 and 100 seats')
  if (new Set(seatIds.map(String)).size !== seatIds.length || seatIds.some((seatId) => !mongoose.isValidObjectId(seatId))) {
    throw new HttpError(400, 'Seat IDs must be valid and unique')
  }
  if (durationMinutes !== 10) throw new HttpError(400, 'Seat holds last exactly 10 minutes')
  const event = await Event.findById(eventId)
  if (!event) throw new HttpError(404, 'Event not found')
  const assignment = await EventVenueAssignment.findOne({ event: eventId })
  if (!assignment || !assignment.currentLayoutVersion) {
    throw new HttpError(404, 'No published venue layout for this event')
  }
  const now = new Date()
  const holdUntil = new Date(now.getTime() + 10 * 60 * 1000)
  await expireVenueSeatHolds(now)
  if (!req.user) {
    const tokenAlreadyOwnsHold = await Booking.exists({
      event: eventId,
      resource: 'seat',
      state: 'held',
      guestTokenHash: hashGuestHoldToken(guestHoldToken),
      holdUntil: { $gt: now },
    })
    if (!tokenAlreadyOwnsHold && req.body.guestHoldToken) guestHoldToken = crypto.randomBytes(32).toString('hex')
  }
  const guestTokenHash = req.user ? null : hashGuestHoldToken(guestHoldToken)
  const ownerKey = req.user ? `user:${req.user._id}` : `guest:${guestTokenHash}`
  const activeBookings = await Booking.find({
    event: eventId,
    ...(req.user ? { user: req.user._id } : { guestTokenHash }),
    resource: 'seat',
    state: 'held',
    holdUntil: { $gt: now },
  }).select('_id seat holdUntil reservationGroupId')
  if (activeBookings.length) {
    const requested = new Set(seatIds.map(String))
    const existing = new Set(activeBookings.map((booking) => String(booking.seat)))
    if (requested.size === existing.size && [...requested].every((seatId) => existing.has(seatId))) {
      res.json({
        success: true,
        reserved: activeBookings.length,
        holdUntil: activeBookings[0].holdUntil,
        bookingIds: activeBookings.map((booking) => booking._id),
        reservationGroupId: activeBookings[0].reservationGroupId,
        guestHoldToken: req.user ? undefined : guestHoldToken,
      })
      return
    }
    throw new HttpError(409, 'Complete or release your current seat hold before reserving another selection')
  }

  const { acquired: holdLockAcquired } = await acquireSeatHoldLock({
    eventId,
    ownerKey,
    seatId: seatIds[0],
    holdUntil,
    now,
  })
  if (!holdLockAcquired) throw new HttpError(409, 'A seat hold request for this account is already in progress')

  const reservationGroupId = crypto.randomUUID()
  const lockedSeatIds = []
  const bookings = []
  try {
    await SeatHoldLock.updateOne(
      { event: eventId, ownerKey, seat: seatIds[0], expiresAt: holdUntil },
      { $set: { seats: seatIds } },
    )
    for (const seatId of seatIds) {
      const lockedSeat = await Seat.findOneAndUpdate(
        { _id: seatId, layoutVersion: assignment.currentLayoutVersion, event: eventId, status: 'available', isActive: true },
        { $set: { status: 'pending', holdUntil, holdBy: req.user?._id ?? null, holdTokenHash: guestTokenHash } },
        { new: true },
      )
      if (!lockedSeat) throw new HttpError(409, 'Some seats are already taken or invalid')
      lockedSeatIds.push(lockedSeat._id)
    }

    for (const seatId of seatIds) {
      const booking = await Booking.findOneAndUpdate(
        { event: eventId, seat: seatId, resource: 'seat' },
        {
          $set: {
            user: req.user?._id ?? null,
            state: 'held',
            bookingKey: generateBookingKey(eventId, 'seat', seatId),
            holdUntil,
            holdBy: req.user?._id ?? null,
            guestTokenHash,
            reservationGroupId,
            price: event.ticketPrice ?? 0,
            currency: event.currency ?? 'USD',
          },
          $push: { transitions: { from: 'available', to: 'held', by: req.user?._id ?? null, reason: 'Seat sheet hold claimed' } },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      )
      bookings.push(booking)
    }
    const reservedSeats = await Seat.find({ _id: { $in: seatIds } }).select('code status holdUntil')
    await EventVenueAssignment.updateOne({ event: eventId }, { $inc: { availableSeats: -seatIds.length }, $set: { updatedAt: new Date() } })
    res.json({ success: true, reserved: seatIds.length, holdUntil, seats: reservedSeats, bookingIds: bookings.map((booking) => booking._id), reservationGroupId, guestHoldToken: req.user ? undefined : guestHoldToken })
  } catch (error) {
    if (bookings.length) {
      await Booking.updateMany(
        { _id: { $in: bookings.map((booking) => booking._id) }, state: 'held', reservationGroupId },
        { $set: { state: 'released', holdUntil: null } },
      ).catch((rollbackError) => console.error('[venue] sheet booking rollback failed:', rollbackError.message))
    }
    if (lockedSeatIds.length) {
      await Seat.updateMany(
        { _id: { $in: lockedSeatIds }, status: 'pending', holdBy: req.user?._id ?? null, holdTokenHash: guestTokenHash, holdUntil },
        { $set: { status: 'available', holdUntil: null, holdBy: null, holdTokenHash: null } },
      ).catch((rollbackError) => console.error('[venue] sheet seat rollback failed:', rollbackError.message))
    }
    if (holdLockAcquired) await SeatHoldLock.deleteOne({ event: eventId, ownerKey, seat: seatIds[0], expiresAt: holdUntil })
    throw error
  }
})
export const upsertLayout = asyncHandler(async (req, res) => {
  const { eventId } = req.params
  const { sections, seats } = req.body
  if (!req.user || (!req.user.organizerRole && req.user.role !== 'admin')) {
    throw new HttpError(403, 'Only organizers and admins can manage venue layouts')
  }
  if (!eventId) throw new HttpError(400, 'Event ID required')
  const event = await Event.findById(eventId)
  if (!event) throw new HttpError(404, 'Event not found')
  const layout = await VenueLayoutVersion.findOneAndUpdate(
    { event: eventId, isPublished: true },
    { $set: { sections: sections ?? [], seats: seats ?? [], updatedAt: new Date() } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  ).populate('sections').populate('seats')
  await EventVenueAssignment.findOneAndUpdate(
    { event: eventId },
    {
      venueName: req.body.venueName ?? event.title,
      currentLayoutVersion: layout._id,
      totalBooths: (seats ?? []).filter((s) => s.type === 'booth').length,
      totalSeats: (seats ?? []).filter((s) => s.type === 'seat').length,
      availableBooths: (seats ?? []).filter((s) => s.type === 'booth' && s.status === 'available').length,
      availableSeats: (seats ?? []).filter((s) => s.type === 'seat' && s.status === 'available').length,
    },
    { upsert: true, new: true }
  )
  res.status(201).json({ layout, sections: [], seats: [] })
})

export const cleanupExpiredHolds = asyncHandler(async (_req, res) => {
  const result = await expireVenueSeatHolds()
  res.json(result)
}) 

import ExhibitorProfile from '../models/ExhibitorProfile.js'
import Event from '../models/Event.js'
import User from '../models/User.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'

function publicUrl(req, subdir, filename) {
  return `${req.protocol}://${req.get('host')}/uploads/${subdir}/${filename}`
}

export const uploadUserAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'No file uploaded')

  const avatar = publicUrl(req, 'avatars', req.file.filename)
  req.user.avatar = avatar
  await req.user.save()

  res.status(201).json({ avatar, user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role, avatar } })
})

export const uploadExhibitorLogo = asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'No file uploaded')

  const logoUrl = publicUrl(req, 'logos', req.file.filename)
  const profile = await ExhibitorProfile.findOneAndUpdate(
    { user: req.user._id },
    { $set: { logoUrl } },
    { new: true, upsert: true },
  )

  res.status(201).json({ profile })
})

export const uploadExhibitorDocument = asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'No file uploaded')

  const url = publicUrl(req, 'documents', req.file.filename)
  const profile = await ExhibitorProfile.findOneAndUpdate(
    { user: req.user._id },
    { $push: { documents: { name: req.file.originalname, url } } },
    { new: true, upsert: true },
  )

  res.status(201).json({ profile })
})

export const deleteExhibitorDocument = asyncHandler(async (req, res) => {
  const profile = await ExhibitorProfile.findOneAndUpdate(
    { user: req.user._id },
    { $pull: { documents: { _id: req.params.documentId } } },
    { new: true },
  )
  if (!profile) throw new HttpError(404, 'Profile not found')
  res.json({ profile })
})

export const uploadEventCover = asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'No file uploaded')

  const event = await Event.findById(req.params.eventId)
  if (!event) throw new HttpError(404, 'Event not found')

  const isOwner = String(event.organizer) === String(req.user._id)
  if (!isOwner && req.user.role !== 'admin') throw new HttpError(403, 'You do not manage this event')

  event.coverImage = publicUrl(req, 'covers', req.file.filename)
  await event.save()

  res.status(201).json({ event })
})

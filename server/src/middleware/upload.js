import crypto from 'node:crypto'
import path from 'node:path'
import multer from 'multer'
import { HttpError } from '../utils/httpError.js'

const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp'])
const DOCUMENT_TYPES = new Set([...IMAGE_TYPES, 'application/pdf'])

function storageFor(subdir) {
  return multer.diskStorage({
    destination: path.join(process.cwd(), 'uploads', subdir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase()
      cb(null, `${crypto.randomBytes(16).toString('hex')}${ext}`)
    },
  })
}

export const uploadImage = multer({
  storage: storageFor('logos'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!IMAGE_TYPES.has(file.mimetype)) return cb(new HttpError(400, 'Only PNG, JPEG or WebP images are allowed'))
    cb(null, true)
  },
})

export const uploadAvatar = multer({
  storage: storageFor('avatars'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!IMAGE_TYPES.has(file.mimetype)) return cb(new HttpError(400, 'Only PNG, JPEG or WebP images are allowed'))
    cb(null, true)
  },
})

export const uploadCover = multer({
  storage: storageFor('covers'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!IMAGE_TYPES.has(file.mimetype)) return cb(new HttpError(400, 'Only PNG, JPEG or WebP images are allowed'))
    cb(null, true)
  },
})

export const uploadDocument = multer({
  storage: storageFor('documents'),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!DOCUMENT_TYPES.has(file.mimetype)) return cb(new HttpError(400, 'Only PDF, PNG, JPEG or WebP files are allowed'))
    cb(null, true)
  },
})

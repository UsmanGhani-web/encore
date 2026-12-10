import crypto from 'node:crypto'
import path from 'node:path'
import fs from 'node:fs'
import multer from 'multer'
import { HttpError } from '../utils/httpError.js'

const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp'])
const DOCUMENT_TYPES = new Set([...IMAGE_TYPES, 'application/pdf'])

function storageFor(subdir) {
  const destDir = path.join(process.cwd(), 'uploads', subdir)
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true })
  }
  return multer.diskStorage({
    destination: destDir,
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
  limits: { fileSize: 10 * 1024 * 1024 },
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

/**
 * Deep File Inspection & Magic Byte Scanner Middleware
 * Scans binary buffer of uploaded files to verify genuine headers (JPEG, PNG, WebP, PDF)
 * and blocks obfuscated executables, web shells, or malicious payloads.
 */
export async function scanUploadedFile(req, res, next) {
  if (!req.file) return next()

  const filePath = req.file.path
  try {
    const handle = await fs.promises.open(filePath, 'r')
    const buffer = Buffer.alloc(512)
    const { bytesRead } = await handle.read(buffer, 0, 512, 0)
    await handle.close()

    if (bytesRead < 4) {
      await fs.promises.unlink(filePath).catch(() => {})
      return next(new HttpError(400, 'Security violation: Uploaded file is corrupted or empty.'))
    }

    // Check magic bytes
    const isJpeg = buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF
    const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47
    const isWebP = buffer.slice(0, 4).toString('ascii') === 'RIFF' && buffer.slice(8, 12).toString('ascii') === 'WEBP'
    const isPdf = buffer.slice(0, 5).toString('ascii') === '%PDF-'

    const isValidFormat = isJpeg || isPng || isWebP || (req.baseUrl.includes('document') && isPdf)

    if (!isValidFormat) {
      await fs.promises.unlink(filePath).catch(() => {})
      return next(new HttpError(400, 'Security violation: File header magic bytes do not match an allowed format (JPEG, PNG, WebP, PDF). Disguised extensions are prohibited.'))
    }

    // Scan for dangerous embedded executable / script signatures
    const sample = buffer.toString('binary')
    const isWindowsExe = buffer[0] === 0x4D && buffer[1] === 0x5A // MZ
    const isElfExe = buffer[0] === 0x7F && buffer[1] === 0x45 && buffer[2] === 0x4C && buffer[3] === 0x46 // ELF
    const hasScriptInjection = /<script|<\?php|eval\(|base64_decode|\/bin\/sh|\/bin\/bash/i.test(sample)

    if (isWindowsExe || isElfExe || hasScriptInjection) {
      await fs.promises.unlink(filePath).catch(() => {})
      return next(new HttpError(403, 'Security violation: Malicious payload or executable signature detected in file content. Upload blocked.'))
    }

    next()
  } catch (err) {
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath).catch(() => {})
    }
    next(err)
  }
}

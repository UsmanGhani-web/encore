import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { uploadImage, uploadDocument, uploadAvatar, scanUploadedFile } from '../middleware/upload.js'
import {
  uploadExhibitorLogo,
  uploadExhibitorDocument,
  deleteExhibitorDocument,
  uploadUserAvatar,
} from '../controllers/upload.controller.js'

const router = Router()

router.post('/avatar', requireAuth, uploadAvatar.single('file'), scanUploadedFile, uploadUserAvatar)
router.post('/exhibitor-logo', requireAuth, requireRole('exhibitor'), uploadImage.single('file'), scanUploadedFile, uploadExhibitorLogo)
router.post(
  '/exhibitor-document',
  requireAuth,
  requireRole('exhibitor'),
  uploadDocument.single('file'),
  scanUploadedFile,
  uploadExhibitorDocument,
)
router.delete('/exhibitor-document/:documentId', requireAuth, requireRole('exhibitor'), deleteExhibitorDocument)

export default router

import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { uploadImage, uploadDocument, uploadAvatar } from '../middleware/upload.js'
import {
  uploadExhibitorLogo,
  uploadExhibitorDocument,
  deleteExhibitorDocument,
  uploadUserAvatar,
} from '../controllers/upload.controller.js'

const router = Router()

router.post('/avatar', requireAuth, uploadAvatar.single('file'), uploadUserAvatar)
router.post('/exhibitor-logo', requireAuth, requireRole('exhibitor'), uploadImage.single('file'), uploadExhibitorLogo)
router.post(
  '/exhibitor-document',
  requireAuth,
  requireRole('exhibitor'),
  uploadDocument.single('file'),
  uploadExhibitorDocument,
)
router.delete('/exhibitor-document/:documentId', requireAuth, requireRole('exhibitor'), deleteExhibitorDocument)

export default router

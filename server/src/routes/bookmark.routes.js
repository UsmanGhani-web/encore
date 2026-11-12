import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import {
  toggleBookmark,
  isBookmarked,
  listBookmarks,
} from '../controllers/bookmark.controller.js'

const router = Router({ mergeParams: true })

// Authenticated: toggle bookmark a published event
router.post('/', requireAuth, toggleBookmark)
// Check if a specific event is bookmarked (uses parent :eventId via mergeParams)
router.get('/', requireAuth, isBookmarked)
// List all bookmarks for the current user
router.get('/list', requireAuth, listBookmarks)

export default router

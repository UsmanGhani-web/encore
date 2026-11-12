import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import { z } from 'zod'
import { listCategories, createCategory, deleteCategory } from '../controllers/category.controller.js'

const router = Router()

const categorySchema = z.object({ name: z.string().trim().min(2).max(60) })

router.get('/', listCategories)
router.post('/', requireAuth, requireRole('admin'), validateBody(categorySchema), createCategory)
router.delete('/:id', requireAuth, requireRole('admin'), deleteCategory)

export default router

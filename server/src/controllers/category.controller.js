import Category from '../models/Category.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/httpError.js'
import { recordAudit } from '../services/auditService.js'

export const listCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 })
  res.json({ categories })
})

export const createCategory = asyncHandler(async (req, res) => {
  const existing = await Category.findOne({ name: req.body.name })
  if (existing) throw new HttpError(409, 'This category already exists')

  const category = await Category.create({ name: req.body.name })

  await recordAudit({
    actor: req.user._id,
    action: 'category.created',
    entityType: 'Category',
    entityId: category._id,
    metadata: { name: category.name },
  })

  res.status(201).json({ category })
})

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id)
  if (!category) throw new HttpError(404, 'Category not found')

  await recordAudit({
    actor: req.user._id,
    action: 'category.deleted',
    entityType: 'Category',
    entityId: category._id,
    metadata: { name: category.name },
  })

  res.json({ success: true })
})

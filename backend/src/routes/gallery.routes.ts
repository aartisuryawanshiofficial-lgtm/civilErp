import fs from 'fs'
import { Router, type Request } from 'express'
import { GalleryItem } from '../models'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId } from '../middleware/requireRole'
import { requirePermission } from '../middleware/requirePermission'
import { requireFeature } from '../middleware/requireFeature'
import { upload, uploadedFileUrl } from '../middleware/upload'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, notFound } from '../utils/httpError'

// The gallery only shows pictures, so reject any other file type up front
// (and delete what multer already saved) rather than storing a file that
// would just render as a broken image.
function assertImageUpload(req: Request) {
  if (req.file && !req.file.mimetype.startsWith('image/')) {
    fs.unlink(req.file.path, () => undefined)
    throw badRequest('Please choose an image file (JPG, PNG, WebP…).')
  }
}

const TAG_FIELDS = ['bhk', 'plotType', 'plotSize', 'structureType', 'usageType', 'workType', 'floors', 'sqftRange', 'viewType'] as const

// The public, no-auth gallery feed lives at /api/v1/public/site/gallery now
// (see publicSite.routes.ts) — gated by X-Site-Key instead of being global
// and unscoped across every firm.

// Mounted at /api/v1/gallery
export const galleryRouter = Router()
galleryRouter.use(authenticate, requireRole('admin', 'staff', 'super_admin'), requireFeature('gallery'))

galleryRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const where: Record<string, unknown> = { firmId }
    for (const field of TAG_FIELDS) {
      const value = req.query[field]
      if (typeof value === 'string') where[field] = value
    }
    const items = await GalleryItem.findAll({ where, order: [['createdAt', 'DESC']] })
    res.json(items)
  }),
)

galleryRouter.post(
  '/',
  requirePermission('manageGallery'),
  upload.single('image'),
  asyncHandler(async (req, res) => {
    assertImageUpload(req)
    const firmId = resolveFirmId(req)
    const body = req.body as Record<string, string>
    if (!body.title || !body.workType) throw badRequest('title and workType are required.')

    const imageUrl = req.file ? uploadedFileUrl(req, firmId, req.file.filename) : body.imageUrl
    if (!imageUrl) throw badRequest('An image file or imageUrl is required.')

    const item = await GalleryItem.create({
      firmId,
      title: body.title,
      imageUrl,
      customerId: body.customerId || null,
      prompt: body.prompt || null,
      isPublic: body.isPublic === 'true',
      bhk: body.bhk || null,
      plotType: body.plotType || null,
      plotSize: body.plotSize || null,
      structureType: body.structureType || null,
      usageType: body.usageType || null,
      workType: body.workType,
      floors: body.floors || null,
      sqftRange: body.sqftRange || null,
      viewType: body.viewType || null,
    })
    res.status(201).json(item)
  }),
)

galleryRouter.patch(
  '/:id',
  requirePermission('manageGallery'),
  upload.single('image'), // optional — lets an edit also replace the image file
  asyncHandler(async (req, res) => {
    assertImageUpload(req)
    const firmId = resolveFirmId(req)
    const item = await GalleryItem.findOne({ where: { id: req.params.id, firmId } })
    if (!item) throw notFound('Gallery item not found.')

    const body = req.body as Partial<Record<string, string | boolean>>
    const patch: Record<string, unknown> = {}
    if (body.title) patch.title = body.title
    if (body.isPublic !== undefined) patch.isPublic = body.isPublic === true || body.isPublic === 'true'
    for (const field of ['bhk', 'plotType', 'plotSize', 'structureType', 'usageType', 'workType', 'floors', 'sqftRange', 'viewType']) {
      if (field in body) patch[field] = body[field] || null
    }
    if (req.file) patch.imageUrl = uploadedFileUrl(req, firmId, req.file.filename)
    await item.update(patch)
    res.json(item)
  }),
)

galleryRouter.delete(
  '/:id',
  requirePermission('manageGallery'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const item = await GalleryItem.findOne({ where: { id: req.params.id, firmId } })
    if (!item) throw notFound('Gallery item not found.')
    await item.destroy()
    res.status(204).send()
  }),
)

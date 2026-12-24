import { Router } from 'express'
import { Customer, Visit, VisitPhoto } from '../models'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId } from '../middleware/requireRole'
import { requireFeature } from '../middleware/requireFeature'
import { upload, uploadedFileUrl } from '../middleware/upload'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, notFound } from '../utils/httpError'
import { assertOption } from '../utils/dropdownOptions'
import { VISIT_TYPES } from '../models/Visit'

async function assertCustomerInFirm(customerId: string, firmId: string) {
  const customer = await Customer.findOne({ where: { id: customerId, firmId } })
  if (!customer) throw notFound('Customer not found.')
}

// Mounted at /api/v1/customers/:customerId/visits
export const customerVisitsRouter = Router({ mergeParams: true })
customerVisitsRouter.use(authenticate, requireRole('admin', 'staff', 'super_admin'), requireFeature('scheduling'))

customerVisitsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    await assertCustomerInFirm(req.params.customerId, firmId)
    const visits = await Visit.findAll({ where: { customerId: req.params.customerId }, order: [['date', 'DESC']] })
    res.json(visits)
  }),
)

// Mounted at /api/v1/visits
export const visitsRouter = Router()
visitsRouter.use(authenticate, requireRole('admin', 'staff', 'super_admin'), requireFeature('scheduling'))

visitsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const { assignedToUserId, status } = req.query as Record<string, string | undefined>
    const where: Record<string, unknown> = { firmId }
    if (assignedToUserId) where.assignedToUserId = assignedToUserId
    if (status) where.status = status
    const visits = await Visit.findAll({ where, order: [['date', 'ASC']] })
    res.json(visits)
  }),
)

visitsRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const { customerId, date, type, assignedToUserId, status, notes } = req.body as Record<string, string>
    if (!customerId || !date || !type) throw badRequest('customerId, date and type are required.')
    await assertCustomerInFirm(customerId, firmId)
    await assertOption(firmId, 'visitType', type, VISIT_TYPES, 'visit type')

    const visit = await Visit.create({
      firmId,
      customerId,
      date,
      type: type as Visit['type'],
      assignedToUserId: assignedToUserId ?? null,
      status: (status as Visit['status']) ?? 'Scheduled',
      notes: notes ?? null,
    })
    res.status(201).json(visit)
  }),
)

visitsRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const visit = await Visit.findOne({ where: { id: req.params.id, firmId } })
    if (!visit) throw notFound('Visit not found.')
    const { date, type, assignedToUserId, status, notes } = req.body as Partial<Visit>
    await assertOption(firmId, 'visitType', type, VISIT_TYPES, 'visit type', visit.type)
    await visit.update({ date, type, assignedToUserId, status, notes })
    res.json(visit)
  }),
)

visitsRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const visit = await Visit.findOne({ where: { id: req.params.id, firmId } })
    if (!visit) throw notFound('Visit not found.')
    await visit.destroy()
    res.status(204).send()
  }),
)

async function assertVisitInFirm(visitId: string, firmId: string): Promise<Visit> {
  const visit = await Visit.findOne({ where: { id: visitId, firmId } })
  if (!visit) throw notFound('Visit not found.')
  return visit
}

visitsRouter.get(
  '/:id/photos',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    await assertVisitInFirm(req.params.id, firmId)
    const photos = await VisitPhoto.findAll({ where: { visitId: req.params.id }, order: [['capturedAt', 'DESC']] })
    res.json(photos)
  }),
)

visitsRouter.post(
  '/:id/photos',
  upload.single('photo'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    await assertVisitInFirm(req.params.id, firmId)
    if (!req.file) throw badRequest('A photo file is required.')

    const { latitude, longitude } = req.body as Record<string, string | undefined>
    const photo = await VisitPhoto.create({
      firmId,
      visitId: req.params.id,
      imageUrl: uploadedFileUrl(req, firmId, req.file.filename),
      latitude: latitude ? Number(latitude) : null,
      longitude: longitude ? Number(longitude) : null,
    })
    res.status(201).json(photo)
  }),
)

visitsRouter.delete(
  '/:id/photos/:photoId',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    await assertVisitInFirm(req.params.id, firmId)
    const photo = await VisitPhoto.findOne({ where: { id: req.params.photoId, visitId: req.params.id, firmId } })
    if (!photo) throw notFound('Photo not found.')
    await photo.destroy()
    res.status(204).send()
  }),
)

import { Router } from 'express'
import { CustomerDocument, Customer } from '../models'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId } from '../middleware/requireRole'
import { requirePermission } from '../middleware/requirePermission'
import { requireFeature } from '../middleware/requireFeature'
import { upload, uploadedFileUrl } from '../middleware/upload'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, notFound } from '../utils/httpError'
import { assertOption } from '../utils/dropdownOptions'
import { DOCUMENT_CATEGORIES } from '../models/Document'

// Mounted at /api/v1/customers/:customerId/documents
export const customerDocumentsRouter = Router({ mergeParams: true })
customerDocumentsRouter.use(authenticate, requireRole('admin', 'staff', 'super_admin'), requireFeature('documents'))

async function assertCustomerInFirm(customerId: string, firmId: string) {
  const customer = await Customer.findOne({ where: { id: customerId, firmId } })
  if (!customer) throw notFound('Customer not found.')
  return customer
}

customerDocumentsRouter.get(
  '/',
  requirePermission('viewCustomers'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    await assertCustomerInFirm(req.params.customerId, firmId)
    const docs = await CustomerDocument.findAll({
      where: { customerId: req.params.customerId },
      order: [['createdAt', 'DESC']],
    })
    res.json(docs)
  }),
)

customerDocumentsRouter.post(
  '/',
  requirePermission('uploadDocuments'),
  upload.single('file'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    await assertCustomerInFirm(req.params.customerId, firmId)

    const { category, title, uploadedBy, expiryDate, fileUrl: externalUrl } = req.body as Record<string, string>
    if (!category || !title || !uploadedBy) throw badRequest('category, title and uploadedBy are required.')
    await assertOption(firmId, 'documentCategory', category, DOCUMENT_CATEGORIES, 'document category')

    const fileUrl = req.file ? uploadedFileUrl(req, firmId, req.file.filename) : (externalUrl ?? null)

    const doc = await CustomerDocument.create({
      firmId,
      customerId: req.params.customerId,
      category: category as CustomerDocument['category'],
      title,
      fileUrl,
      fileType: req.file?.mimetype ?? null,
      version: 1,
      expiryDate: expiryDate ?? null,
      uploadedBy,
    })
    res.status(201).json(doc)
  }),
)

// Mounted at /api/v1/documents
export const documentsRouter = Router()
documentsRouter.use(authenticate, requireRole('admin', 'staff', 'super_admin'), requireFeature('documents'))

documentsRouter.get(
  '/',
  requirePermission('viewCustomers'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const docs = await CustomerDocument.findAll({ where: { firmId }, order: [['createdAt', 'DESC']] })
    res.json(docs)
  }),
)

documentsRouter.patch(
  '/:id',
  requirePermission('uploadDocuments'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const doc = await CustomerDocument.findOne({ where: { id: req.params.id, firmId } })
    if (!doc) throw notFound('Document not found.')
    const { title, category, expiryDate, version } = req.body as Partial<CustomerDocument>
    await assertOption(firmId, 'documentCategory', category, DOCUMENT_CATEGORIES, 'document category', doc.category)
    await doc.update({ title, category, expiryDate, version })
    res.json(doc)
  }),
)

documentsRouter.delete(
  '/:id',
  requirePermission('uploadDocuments'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const doc = await CustomerDocument.findOne({ where: { id: req.params.id, firmId } })
    if (!doc) throw notFound('Document not found.')
    await doc.destroy()
    res.status(204).send()
  }),
)

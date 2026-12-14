import { Router } from 'express'
import { MaterialVendor, VendorMaterial, VendorRating, VendorCategory, Customer } from '../models'
import { VENDOR_MATERIAL_QUALITIES, VENDOR_MATERIAL_SUPPLY_TYPES } from '../models/VendorMaterial'
import { sequelize } from '../config/database'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId } from '../middleware/requireRole'
import { requireFeature } from '../middleware/requireFeature'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, notFound } from '../utils/httpError'

// Mounted at /api/v1/vendors. Admin-only directory of building-material
// vendors the firm works with — no login of their own, materials they
// supply and ratings mirror the Artist feature (see artists.routes.ts).
export const vendorsRouter = Router()
vendorsRouter.use(authenticate, requireRole('admin', 'super_admin'), requireFeature('vendors'))

type MaterialInput = { materialName: string; quality?: string; price?: number; unit?: string; supplyType?: string }

function assertValidMaterials(materials: MaterialInput[]) {
  for (const m of materials) {
    if (!m.materialName?.trim()) throw badRequest('Each material needs a name.')
    if (m.quality && !VENDOR_MATERIAL_QUALITIES.includes(m.quality as (typeof VENDOR_MATERIAL_QUALITIES)[number])) {
      throw badRequest(`quality must be one of: ${VENDOR_MATERIAL_QUALITIES.join(', ')}`)
    }
    if (m.supplyType && !VENDOR_MATERIAL_SUPPLY_TYPES.includes(m.supplyType as (typeof VENDOR_MATERIAL_SUPPLY_TYPES)[number])) {
      throw badRequest(`supplyType must be one of: ${VENDOR_MATERIAL_SUPPLY_TYPES.join(', ')}`)
    }
  }
}

function withSummary(vendor: MaterialVendor) {
  const plain = vendor.get({ plain: true }) as MaterialVendor & {
    ratingRows?: { rating: number }[]
    materialRows?: { id: string; materialName: string; quality: string | null; price: string | null; unit: string | null; supplyType: string | null }[]
    categoryRows?: { category: string }[]
  }
  const ratings = plain.ratingRows ?? []
  const avgRating = ratings.length ? ratings.reduce((s, r) => s + r.rating, 0) / ratings.length : null
  return {
    ...plain,
    avgRating,
    ratingCount: ratings.length,
    materials: plain.materialRows ?? [],
    categories: plain.categoryRows?.map((r) => r.category) ?? [],
    ratingRows: undefined,
    materialRows: undefined,
    categoryRows: undefined,
  }
}

const vendorInclude = [
  { model: VendorRating, as: 'ratingRows', attributes: ['rating'] },
  { model: VendorMaterial, as: 'materialRows', attributes: ['id', 'materialName', 'quality', 'price', 'unit', 'supplyType'] },
  { model: VendorCategory, as: 'categoryRows', attributes: ['category'] },
]

// Suggested material names grown from everyone's actual usage at this firm
// — same reasoning as Expense.category. Must come before GET /:id so it
// isn't swallowed by that route.
vendorsRouter.get(
  '/material-names',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const rows = (await VendorMaterial.findAll({
      attributes: ['materialName'],
      include: [{ model: MaterialVendor, attributes: [], where: { firmId } }],
      group: ['materialName'],
      raw: true,
    })) as unknown as { materialName: string }[]
    res.json(rows.map((r) => r.materialName).sort((a, b) => a.localeCompare(b)))
  }),
)

// Suggested vendor categories grown from everyone's actual usage at this
// firm — same reasoning as /material-names. Must come before GET /:id so
// it isn't swallowed by that route.
vendorsRouter.get(
  '/category-names',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const rows = (await VendorCategory.findAll({
      attributes: ['category'],
      include: [{ model: MaterialVendor, attributes: [], where: { firmId } }],
      group: ['category'],
      raw: true,
    })) as unknown as { category: string }[]
    res.json(rows.map((r) => r.category).sort((a, b) => a.localeCompare(b)))
  }),
)

vendorsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const vendors = await MaterialVendor.findAll({
      where: { firmId },
      include: vendorInclude,
      order: [['name', 'ASC']],
    })
    res.json(vendors.map(withSummary))
  }),
)

vendorsRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const body = req.body as { name?: string; phone?: string; address?: string; materials?: MaterialInput[]; categories?: string[] }
    if (!body.name || !body.phone) throw badRequest('name and phone are required.')
    if (body.materials?.length) assertValidMaterials(body.materials)

    const vendor = await sequelize.transaction(async (t) => {
      const created = await MaterialVendor.create(
        { firmId, name: body.name!, phone: body.phone!, address: body.address ?? null },
        { transaction: t },
      )
      if (body.materials?.length) {
        await VendorMaterial.bulkCreate(
          body.materials.map((m) => ({
            vendorId: created.id,
            materialName: m.materialName,
            quality: (m.quality || null) as VendorMaterial['quality'],
            price: m.price ?? null,
            unit: m.unit ?? null,
            supplyType: (m.supplyType || null) as VendorMaterial['supplyType'],
          })),
          { transaction: t },
        )
      }
      if (body.categories?.length) {
        await VendorCategory.bulkCreate(
          body.categories.map((category) => ({ vendorId: created.id, category })),
          { transaction: t },
        )
      }
      return created
    })

    const full = await MaterialVendor.findByPk(vendor.id, { include: vendorInclude })
    res.status(201).json(withSummary(full!))
  }),
)

vendorsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const vendor = await MaterialVendor.findOne({
      where: { id: req.params.id, firmId },
      include: [
        {
          model: VendorRating,
          as: 'ratingRows',
          include: [{ model: Customer, attributes: ['id', 'name'] }],
          order: [['createdAt', 'DESC']],
        },
        { model: VendorMaterial, as: 'materialRows', attributes: ['id', 'materialName', 'quality', 'price', 'unit', 'supplyType'] },
        { model: VendorCategory, as: 'categoryRows', attributes: ['category'] },
      ],
    })
    if (!vendor) throw notFound('Vendor not found.')
    const plain = vendor.get({ plain: true }) as MaterialVendor & {
      ratingRows?: { id: string; rating: number; review: string | null; ratedBy: string; createdAt: Date; Customer?: { id: string; name: string } }[]
      materialRows?: { id: string; materialName: string; quality: string | null; price: string | null; unit: string | null; supplyType: string | null }[]
      categoryRows?: { category: string }[]
    }
    const ratings = plain.ratingRows ?? []
    const avgRating = ratings.length ? ratings.reduce((s, r) => s + r.rating, 0) / ratings.length : null
    res.json({
      ...plain,
      avgRating,
      ratingCount: ratings.length,
      ratings,
      materials: plain.materialRows ?? [],
      categories: plain.categoryRows?.map((r) => r.category) ?? [],
      ratingRows: undefined,
      materialRows: undefined,
      categoryRows: undefined,
    })
  }),
)

vendorsRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const vendor = await MaterialVendor.findOne({ where: { id: req.params.id, firmId } })
    if (!vendor) throw notFound('Vendor not found.')

    const body = req.body as Partial<{ name: string; phone: string; address: string | null; materials: MaterialInput[]; categories: string[] }>
    const patch: Record<string, unknown> = {}
    if (body.name !== undefined) patch.name = body.name
    if (body.phone !== undefined) patch.phone = body.phone
    if (body.address !== undefined) patch.address = body.address || null
    if (body.materials?.length) assertValidMaterials(body.materials)

    await sequelize.transaction(async (t) => {
      await vendor.update(patch, { transaction: t })
      if (body.materials) {
        await VendorMaterial.destroy({ where: { vendorId: vendor.id }, transaction: t })
        if (body.materials.length) {
          await VendorMaterial.bulkCreate(
            body.materials.map((m) => ({
              vendorId: vendor.id,
              materialName: m.materialName,
              quality: (m.quality || null) as VendorMaterial['quality'],
              price: m.price ?? null,
              unit: m.unit ?? null,
              supplyType: (m.supplyType || null) as VendorMaterial['supplyType'],
            })),
            { transaction: t },
          )
        }
      }
      if (body.categories) {
        await VendorCategory.destroy({ where: { vendorId: vendor.id }, transaction: t })
        if (body.categories.length) {
          await VendorCategory.bulkCreate(
            body.categories.map((category) => ({ vendorId: vendor.id, category })),
            { transaction: t },
          )
        }
      }
    })

    const full = await MaterialVendor.findByPk(vendor.id, { include: vendorInclude })
    res.json(withSummary(full!))
  }),
)

vendorsRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const vendor = await MaterialVendor.findOne({ where: { id: req.params.id, firmId } })
    if (!vendor) throw notFound('Vendor not found.')
    await vendor.destroy()
    res.status(204).send()
  }),
)

vendorsRouter.post(
  '/:id/ratings',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const vendor = await MaterialVendor.findOne({ where: { id: req.params.id, firmId } })
    if (!vendor) throw notFound('Vendor not found.')

    const body = req.body as { customerId?: string; rating?: number; review?: string; ratedBy?: string }
    if (!body.rating || body.rating < 1 || body.rating > 5) throw badRequest('rating must be between 1 and 5.')
    if (!body.ratedBy) throw badRequest('ratedBy is required.')

    const rating = await VendorRating.create({
      firmId,
      vendorId: vendor.id,
      customerId: body.customerId || null,
      rating: body.rating,
      review: body.review || null,
      ratedBy: body.ratedBy,
    })
    res.status(201).json(rating)
  }),
)

import { Router } from 'express'
import { UniqueConstraintError, type Transaction } from 'sequelize'
import { MaterialVendor, VendorMaterial, VendorRating, VendorCategory, Customer, MaterialCatalogItem } from '../models'
import { VENDOR_MATERIAL_QUALITIES, VENDOR_MATERIAL_SUPPLY_TYPES } from '../models/VendorMaterial'
import { sequelize } from '../config/database'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId } from '../middleware/requireRole'
import { requireFeature } from '../middleware/requireFeature'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, conflict, notFound } from '../utils/httpError'
import { assertOption } from '../utils/dropdownOptions'

// Mounted at /api/v1/vendors. Admin-only directory of building-material
// vendors the firm works with — no login of their own, materials they
// supply and ratings mirror the Artist feature (see artists.routes.ts).
export const vendorsRouter = Router()
vendorsRouter.use(authenticate, requireRole('admin', 'super_admin'), requireFeature('vendors'))

type MaterialInput = { materialName: string; quality?: string; price?: number; unit?: string; supplyType?: string }

// Quality / supply type: a built-in value or one of the firm's custom
// dropdown options. `previous`, when given, lines up with `materials` by
// index — each entry's already-stored quality/supplyType, so resaving a
// material without changing those fields keeps working even if their custom
// option was since deleted (see utils/dropdownOptions.ts's assertOption).
async function assertValidMaterials(
  firmId: string,
  materials: MaterialInput[],
  previous: ({ quality: string | null; supplyType: string | null } | undefined)[] = [],
) {
  for (let i = 0; i < materials.length; i++) {
    const m = materials[i]
    if (!m.materialName?.trim()) throw badRequest('Each material needs a name.')
    const prev = previous[i]
    await assertOption(firmId, 'materialQuality', m.quality, VENDOR_MATERIAL_QUALITIES, 'quality', prev?.quality)
    await assertOption(firmId, 'materialSupplyType', m.supplyType, VENDOR_MATERIAL_SUPPLY_TYPES, 'supply type', prev?.supplyType)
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

// --- The firm's own material list (vendor form dropdown) -------------------
// Starter names a brand-new list is filled with (kept in step with
// frontend/src/data/vendorMaterials.ts). After that the firm owns the list:
// it can add custom names, rename or remove any of them.
const STARTER_MATERIALS = [
  'Cement',
  'Steel/TMT Bars',
  'Bricks',
  'Sand',
  'Tiles',
  'Paint',
  'Sanitaryware',
  'Electrical Fittings',
  'Plumbing Pipes',
  'Wood/Plywood',
  'Glass',
  'Hardware',
]

// Adds names to the firm's list, skipping any already there (the unique
// index is case-insensitive), so a name typed straight into a vendor's
// material row also shows up in the dropdown afterwards.
async function ensureInCatalog(firmId: string, names: string[], transaction?: Transaction) {
  const clean = [...new Set(names.map((n) => n.trim()).filter(Boolean))]
  if (!clean.length) return
  await MaterialCatalogItem.bulkCreate(
    clean.map((name) => ({ firmId, name })),
    { ignoreDuplicates: true, transaction },
  )
}

function catalogName(raw: unknown): string {
  const name = typeof raw === 'string' ? raw.trim() : ''
  if (!name) throw badRequest('Enter a material name.')
  if (name.length > 150) throw badRequest('Material name must be 150 characters or fewer.')
  return name
}

const duplicateName = (name: string) => conflict(`"${name}" is already in the material list.`)

async function listCatalog(firmId: string) {
  return MaterialCatalogItem.findAll({ where: { firmId }, attributes: ['id', 'name'], order: [['name', 'ASC']] })
}

vendorsRouter.get(
  '/material-catalog',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    let items = await listCatalog(firmId)
    if (items.length === 0) {
      // First use: start from the starter list plus names already used.
      const used = (await VendorMaterial.findAll({
        attributes: ['materialName'],
        include: [{ model: MaterialVendor, attributes: [], where: { firmId } }],
        group: ['materialName'],
        raw: true,
      })) as unknown as { materialName: string }[]
      await ensureInCatalog(firmId, [...STARTER_MATERIALS, ...used.map((u) => u.materialName)])
      items = await listCatalog(firmId)
    }
    res.json(items)
  }),
)

vendorsRouter.post(
  '/material-catalog',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const name = catalogName((req.body as { name?: unknown }).name)
    try {
      const item = await MaterialCatalogItem.create({ firmId, name })
      res.status(201).json({ id: item.id, name: item.name })
    } catch (err) {
      if (err instanceof UniqueConstraintError) throw duplicateName(name)
      throw err
    }
  }),
)

// Renaming also renames that material on every vendor of this firm that
// already lists it, so the list and the vendors stay consistent.
vendorsRouter.patch(
  '/material-catalog/:itemId',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const item = await MaterialCatalogItem.findOne({ where: { id: req.params.itemId, firmId } })
    if (!item) throw notFound('Material not found.')
    const name = catalogName((req.body as { name?: unknown }).name)
    const oldName = item.name
    try {
      await sequelize.transaction(async (t) => {
        await item.update({ name }, { transaction: t })
        const vendorIds = (await MaterialVendor.findAll({ where: { firmId }, attributes: ['id'], transaction: t })).map((v) => v.id)
        if (vendorIds.length) {
          await VendorMaterial.update({ materialName: name }, { where: { vendorId: vendorIds, materialName: oldName }, transaction: t })
        }
      })
    } catch (err) {
      if (err instanceof UniqueConstraintError) throw duplicateName(name)
      throw err
    }
    res.json({ id: item.id, name: item.name })
  }),
)

// Removes the name from the dropdown only; vendors that already list this
// material keep it.
vendorsRouter.delete(
  '/material-catalog/:itemId',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const item = await MaterialCatalogItem.findOne({ where: { id: req.params.itemId, firmId } })
    if (!item) throw notFound('Material not found.')
    await item.destroy()
    res.status(204).send()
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
    if (body.materials?.length) await assertValidMaterials(firmId, body.materials)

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
            quality: (m.quality || null),
            price: m.price ?? null,
            unit: m.unit ?? null,
            supplyType: (m.supplyType || null),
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
      await ensureInCatalog(firmId, (body.materials ?? []).map((m) => m.materialName), t)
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
    if (body.materials?.length) {
      // This form resubmits every material on every save (even ones left
      // unchanged), matched back to what's already stored by name — there's
      // no material id round-tripped through this bulk-replace shape.
      const existing = await VendorMaterial.findAll({ where: { vendorId: vendor.id } })
      const byName = new Map(existing.map((em) => [em.materialName, { quality: em.quality, supplyType: em.supplyType }]))
      await assertValidMaterials(
        firmId,
        body.materials,
        body.materials.map((m) => byName.get(m.materialName.trim())),
      )
    }

    await sequelize.transaction(async (t) => {
      await vendor.update(patch, { transaction: t })
      if (body.materials) {
        await ensureInCatalog(firmId, body.materials.map((m) => m.materialName), t)
        await VendorMaterial.destroy({ where: { vendorId: vendor.id }, transaction: t })
        if (body.materials.length) {
          await VendorMaterial.bulkCreate(
            body.materials.map((m) => ({
              vendorId: vendor.id,
              materialName: m.materialName,
              quality: (m.quality || null),
              price: m.price ?? null,
              unit: m.unit ?? null,
              supplyType: (m.supplyType || null),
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

// Add / edit / remove one material at a time from the vendor's detail view,
// without resubmitting the whole vendor form (PATCH /:id replaces them all).
function materialRow(m: MaterialInput) {
  const price = m.price === undefined || m.price === null || (m.price as unknown) === '' ? null : Number(m.price)
  if (price !== null && (!Number.isFinite(price) || price < 0)) throw badRequest('price must be a number of 0 or more.')
  return {
    materialName: m.materialName.trim(),
    quality: (m.quality || null),
    price,
    unit: m.unit?.trim() || null,
    supplyType: (m.supplyType || null),
  }
}

async function findFirmVendor(req: Parameters<typeof resolveFirmId>[0]) {
  const firmId = resolveFirmId(req)
  const vendor = await MaterialVendor.findOne({ where: { id: req.params.id, firmId } })
  if (!vendor) throw notFound('Vendor not found.')
  return vendor
}

vendorsRouter.post(
  '/:id/materials',
  asyncHandler(async (req, res) => {
    const vendor = await findFirmVendor(req)
    const body = req.body as MaterialInput
    await assertValidMaterials(vendor.firmId, [body])
    const material = await VendorMaterial.create({ vendorId: vendor.id, ...materialRow(body) })
    await ensureInCatalog(vendor.firmId, [material.materialName])
    res.status(201).json(material)
  }),
)

vendorsRouter.patch(
  '/:id/materials/:materialId',
  asyncHandler(async (req, res) => {
    const vendor = await findFirmVendor(req)
    const material = await VendorMaterial.findOne({ where: { id: req.params.materialId, vendorId: vendor.id } })
    if (!material) throw notFound('Material not found.')
    const body = { ...material.get({ plain: true }), ...(req.body as Partial<MaterialInput>) } as MaterialInput
    await assertValidMaterials(vendor.firmId, [body], [{ quality: material.quality, supplyType: material.supplyType }])
    await material.update(materialRow(body))
    await ensureInCatalog(vendor.firmId, [material.materialName])
    res.json(material)
  }),
)

vendorsRouter.delete(
  '/:id/materials/:materialId',
  asyncHandler(async (req, res) => {
    const vendor = await findFirmVendor(req)
    const material = await VendorMaterial.findOne({ where: { id: req.params.materialId, vendorId: vendor.id } })
    if (!material) throw notFound('Material not found.')
    await material.destroy()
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

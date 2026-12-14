import { Router } from 'express'
import { Package, FEATURE_KEYS, type FeatureKey } from '../models/Package'
import { Firm } from '../models'
import { authenticate } from '../middleware/authenticate'
import { requireRole } from '../middleware/requireRole'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, conflict, notFound } from '../utils/httpError'

function assertValidFeatures(features: unknown): FeatureKey[] {
  if (!Array.isArray(features)) return []
  const invalid = features.filter((f) => !FEATURE_KEYS.includes(f))
  if (invalid.length > 0) throw badRequest(`Unknown feature(s): ${invalid.join(', ')}`)
  return features as FeatureKey[]
}

// Mounted at /api/v1/packages — super_admin only. Defines which optional
// modules (see FEATURE_KEYS) a firm's assigned Package unlocks; enforced on
// every gated route by requireFeature.ts.
export const packagesRouter = Router()
packagesRouter.use(authenticate, requireRole('super_admin'))

packagesRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const packages = await Package.findAll({ order: [['name', 'ASC']] })
    res.json(packages)
  }),
)

packagesRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, description, features } = req.body as { name?: string; description?: string; features?: unknown }
    if (!name?.trim()) throw badRequest('name is required.')
    const pkg = await Package.create({
      name: name.trim(),
      description: description?.trim() || null,
      features: assertValidFeatures(features),
    })
    res.status(201).json(pkg)
  }),
)

packagesRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const pkg = await Package.findByPk(req.params.id)
    if (!pkg) throw notFound('Package not found.')
    const { name, description, features } = req.body as { name?: string; description?: string; features?: unknown }
    const patch: Record<string, unknown> = {}
    if (name !== undefined) patch.name = name
    if (description !== undefined) patch.description = description || null
    if (features !== undefined) patch.features = assertValidFeatures(features)
    await pkg.update(patch)
    res.json(pkg)
  }),
)

packagesRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const pkg = await Package.findByPk(req.params.id)
    if (!pkg) throw notFound('Package not found.')
    if (pkg.isDefault) throw badRequest('The default package cannot be deleted.')
    const inUse = await Firm.count({ where: { packageId: pkg.id } })
    if (inUse > 0) throw conflict(`${inUse} firm(s) are still on this package — reassign them first.`)
    await pkg.destroy()
    res.status(204).send()
  }),
)

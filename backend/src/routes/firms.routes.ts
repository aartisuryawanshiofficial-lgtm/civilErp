import { Router, type Request } from 'express'
import bcrypt from 'bcryptjs'
import { randomBytes } from 'crypto'
import { Firm, Package, StaffPermission, User, WebsiteContent } from '../models'
import type { RoleCode } from '../models/User'
import { authenticate } from '../middleware/authenticate'
import { requireRole } from '../middleware/requireRole'
import { requireFeature } from '../middleware/requireFeature'
import { upload, uploadedFileUrl } from '../middleware/upload'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, conflict, forbidden, notFound } from '../utils/httpError'

function parseJsonField<T>(value: unknown, fallback: T): T {
  if (value === undefined) return fallback
  if (typeof value !== 'string') return value as T
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

// Strips protocol, "www.", port and any path so "https://www.foo.com/bar"
// and "foo.com" both normalize to "foo.com" when an admin saves a domain —
// purely informational now (see the note above publicFirmsRouter).
function normalizeDomain(input: unknown): string | null {
  if (typeof input !== 'string' || !input.trim()) return null
  const cleaned = input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/.*$/, '')
    .replace(/:\d+$/, '')
  return cleaned || null
}

const packageInclude = [{ model: Package, as: 'package' as const }]

// Flattens the included Package into `features` (null = unrestricted, same
// meaning requireFeature.ts gives a firm with no package assigned) so the
// frontend never has to make a second request to know what a firm can see.
function serializeFirm(firm: Firm) {
  const plain = firm.get({ plain: true }) as Firm & { package?: { name: string; features: string[] } | null }
  const { package: pkg, ...rest } = plain
  return { ...rest, packageName: pkg?.name ?? null, features: pkg?.features ?? null }
}

export const firmsRouter = Router()
firmsRouter.use(authenticate)

firmsRouter.get(
  '/',
  requireRole('super_admin'),
  asyncHandler(async (_req, res) => {
    const firms = await Firm.findAll({ order: [['name', 'ASC']], include: packageInclude })
    res.json(firms.map(serializeFirm))
  }),
)

firmsRouter.post(
  '/',
  requireRole('super_admin'),
  asyncHandler(async (req, res) => {
    const { name, primaryColor, address, phone, email, gstin, logoUrl, domain, packageId } = req.body as Record<string, string>
    if (!name) throw badRequest('name is required.')
    // A brand new firm defaults to the "All Features" package rather than
    // packageId=null, so it isn't accidentally unrestricted forever — Super
    // Admin can still deliberately downgrade it afterward.
    let resolvedPackageId = packageId || null
    if (!resolvedPackageId) {
      const defaultPackage = await Package.findOne({ where: { isDefault: true } })
      resolvedPackageId = defaultPackage?.id ?? null
    }
    const firm = await Firm.create({
      name,
      primaryColor: primaryColor ?? '#4338ca',
      address,
      phone,
      email,
      gstin,
      logoUrl,
      domain: normalizeDomain(domain),
      packageId: resolvedPackageId,
    })
    await firm.reload({ include: packageInclude })
    res.status(201).json(serializeFirm(firm))
  }),
)

firmsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    if (req.user!.role !== 'super_admin' && req.user!.firmId !== req.params.id) {
      throw forbidden('You can only view your own firm.')
    }
    const firm = await Firm.findByPk(req.params.id, { include: packageInclude })
    if (!firm) throw notFound('Firm not found.')
    res.json(serializeFirm(firm))
  }),
)

firmsRouter.patch(
  '/:id',
  requireRole('admin', 'super_admin'),
  asyncHandler(async (req, res) => {
    if (req.user!.role === 'admin' && req.user!.firmId !== req.params.id) {
      throw forbidden('You can only edit your own firm.')
    }
    const firm = await Firm.findByPk(req.params.id)
    if (!firm) throw notFound('Firm not found.')
    const { name, primaryColor, address, phone, email, gstin, logoUrl, domain, packageId } = req.body as Record<string, string>
    const patch: Record<string, unknown> = { name, primaryColor, address, phone, email, gstin, logoUrl }
    // Which domain serves this firm's public site is an infra/DNS decision,
    // and which Package gates its features is a billing/plan decision —
    // neither is something a firm admin should be able to change on its
    // own, only super_admin may.
    if (req.user!.role === 'super_admin' && domain !== undefined) {
      patch.domain = normalizeDomain(domain)
    }
    if (req.user!.role === 'super_admin' && packageId !== undefined) {
      patch.packageId = packageId || null
    }
    await firm.update(patch)
    await firm.reload({ include: packageInclude })
    res.json(serializeFirm(firm))
  }),
)

// Turns the System Guide module on/off for this firm's admin. Only the
// Super Admin decides this — an admin can never grant it to themselves.
firmsRouter.patch(
  '/:id/system-guide',
  requireRole('super_admin'),
  asyncHandler(async (req, res) => {
    const { enabled } = req.body as { enabled?: unknown }
    if (typeof enabled !== 'boolean') throw badRequest('enabled must be true or false.')
    const firm = await Firm.findByPk(req.params.id)
    if (!firm) throw notFound('Firm not found.')
    await firm.update({ systemGuideEnabled: enabled })
    await firm.reload({ include: packageInclude })
    res.json(serializeFirm(firm))
  }),
)

firmsRouter.delete(
  '/:id',
  requireRole('super_admin'),
  asyncHandler(async (req, res) => {
    const firm = await Firm.findByPk(req.params.id)
    if (!firm) throw notFound('Firm not found.')
    await firm.destroy() // FK ON DELETE CASCADE handles users/customers/etc.
    res.status(204).send()
  }),
)

function assertOwnFirm(req: Request, firmId: string) {
  if (req.user!.role === 'admin' && req.user!.firmId !== firmId) {
    throw forbidden('You can only manage staff for your own firm.')
  }
}

// A real file upload for the firm logo — distinct from PATCH /:id's plain
// `logoUrl` field (which still accepts a pre-hosted URL directly) so neither
// a firm admin nor the super admin has to round-trip a data: URL through the
// firms table's logo_url column.
firmsRouter.patch(
  '/:firmId/logo',
  requireRole('admin', 'super_admin'),
  upload.single('logo'),
  asyncHandler(async (req, res) => {
    assertOwnFirm(req, req.params.firmId)
    const firm = await Firm.findByPk(req.params.firmId)
    if (!firm) throw notFound('Firm not found.')
    if (!req.file) throw badRequest('A logo image file is required.')
    const logoUrl = uploadedFileUrl(req, req.params.firmId, req.file.filename)
    await firm.update({ logoUrl })
    res.json(firm)
  }),
)

// Generates (or rotates) the secret the public Portfolio site authenticates
// with — see requireSiteKey.ts. Only super_admin may do this: it's the
// credential that controls access to a firm's data from outside this app
// entirely, which is a step beyond what a firm admin manages day to day.
// Rotating silently invalidates whatever site is still using the old key.
firmsRouter.post(
  '/:id/site-key',
  requireRole('super_admin'),
  asyncHandler(async (req, res) => {
    const firm = await Firm.findByPk(req.params.id)
    if (!firm) throw notFound('Firm not found.')
    const siteApiKey = randomBytes(24).toString('hex')
    await firm.update({ siteApiKey })
    res.json({ siteApiKey })
  }),
)

firmsRouter.delete(
  '/:id/site-key',
  requireRole('super_admin'),
  asyncHandler(async (req, res) => {
    const firm = await Firm.findByPk(req.params.id)
    if (!firm) throw notFound('Firm not found.')
    await firm.update({ siteApiKey: null })
    res.status(204).send()
  }),
)

// --- Users (staff, or a firm's own admin) scoped to a firm ---

firmsRouter.get(
  '/:firmId/users',
  requireRole('admin', 'super_admin'),
  asyncHandler(async (req, res) => {
    assertOwnFirm(req, req.params.firmId)
    // Defaults to 'staff' (existing behavior, used by the Staff page); pass
    // ?role=admin to instead fetch this firm's own admin (used by Super
    // Admin > Firms to find who to reset a password for). No other role is
    // ever honored here — super_admin accounts have firmId=null anyway, so
    // they'd never match this firm-scoped where clause regardless.
    const role = req.query.role === 'admin' ? 'admin' : 'staff'
    const users = await User.findAll({
      where: { firmId: req.params.firmId, role },
      attributes: { exclude: ['passwordHash'] },
      order: [['name', 'ASC']],
    })
    res.json(users)
  }),
)

firmsRouter.post(
  '/:firmId/users',
  requireRole('admin', 'super_admin'),
  asyncHandler(async (req, res) => {
    assertOwnFirm(req, req.params.firmId)
    const { name, username, password, role } = req.body as Record<string, string>
    if (!name || !username || !password) throw badRequest('name, username and password are required.')

    // Only super_admin may create anything other than staff here — e.g.
    // when onboarding a brand new firm's first admin (Super Admin > Firms).
    // A firm's own admin calling this always gets 'staff', regardless of
    // what `role` it sends: letting a firm admin grant itself/others
    // 'admin' through this endpoint would be a privilege escalation.
    const resolvedRole: RoleCode = req.user!.role === 'super_admin' && role === 'admin' ? 'admin' : 'staff'

    const existing = await User.findOne({ where: { username: username.trim() } })
    if (existing) throw conflict('A user with this username already exists.')

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await User.create({
      name,
      username: username.trim(),
      passwordHash,
      role: resolvedRole,
      firmId: req.params.firmId,
    })
    // StaffPermission rows only mean anything for role === 'staff' — an
    // admin's access isn't governed by the permission matrix at all.
    if (resolvedRole === 'staff') {
      await StaffPermission.create({ userId: user.id })
    }

    const { passwordHash: _omit, ...safe } = user.get({ plain: true })
    res.status(201).json(safe)
  }),
)

// --- Public, no-auth CMS content (declared here so GET /public/firms/:firmId/content
// works without hitting the `authenticate` gate below — see app.ts mount order) ---

export const publicFirmsRouter = Router()

// Minimal branding info (no gstin or anything sensitive) for the no-login
// Portfolio page's header/footer — the only public consumer of firm data.
publicFirmsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const firms = await Firm.findAll({
      attributes: ['id', 'name', 'logoUrl', 'primaryColor', 'address', 'phone', 'email'],
      order: [['name', 'ASC']],
    })
    res.json(firms)
  }),
)

// Resolving which firm's Portfolio page to show now happens via the
// X-Site-Key header — see requireSiteKey.ts and GET /public/site — rather
// than the Host header, which is easy to spoof and unreliable behind some
// proxies/CDNs. `domain` is kept purely as informational metadata (shown in
// Super Admin → Firms) about where a firm's site is actually deployed.

publicFirmsRouter.get(
  '/:firmId/content',
  asyncHandler(async (req, res) => {
    const content = await WebsiteContent.findByPk(req.params.firmId)
    res.json(
      content ?? {
        firmId: req.params.firmId,
        tagline: null,
        siteTitle: null,
        headline: 'Building your vision, one plan at a time.',
        heroImageUrl: null,
        aboutText: 'We provide end-to-end civil engineering, architecture and interior design services.',
        contactPhone: null,
        contactEmail: null,
        services: ['Residential Construction', '3D/2D Design', 'Interior Design', 'Site Supervision'],
        stats: [],
        whyChooseUs: [],
        testimonials: [],
        socialLinks: {},
      },
    )
  }),
)

firmsRouter.put(
  '/:firmId/content',
  requireRole('admin', 'super_admin'),
  requireFeature('websiteContent'),
  upload.single('heroImage'), // optional — lets a save also replace the hero image file
  asyncHandler(async (req, res) => {
    assertOwnFirm(req, req.params.firmId)
    const body = req.body as Record<string, unknown>
    const existing = await WebsiteContent.findByPk(req.params.firmId)

    const heroImageUrl = req.file
      ? uploadedFileUrl(req, req.params.firmId, req.file.filename)
      : ((body.heroImageUrl as string) ?? existing?.heroImageUrl ?? null)

    const [content] = await WebsiteContent.upsert({
      firmId: req.params.firmId,
      tagline: (body.tagline as string) || null,
      siteTitle: (body.siteTitle as string) || null,
      headline: body.headline as string,
      heroImageUrl,
      aboutText: body.aboutText as string,
      contactPhone: (body.contactPhone as string) ?? null,
      contactEmail: (body.contactEmail as string) ?? null,
      services: parseJsonField(body.services, []),
      stats: parseJsonField(body.stats, []),
      whyChooseUs: parseJsonField(body.whyChooseUs, []),
      testimonials: parseJsonField(body.testimonials, []),
      socialLinks: parseJsonField(body.socialLinks, {}),
    })
    res.json(content)
  }),
)

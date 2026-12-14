import { Router } from 'express'
import { Lead } from '../models'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId } from '../middleware/requireRole'
import { requireFeature } from '../middleware/requireFeature'
import { asyncHandler } from '../utils/asyncHandler'
import { notFound } from '../utils/httpError'

// The Contact form's lead submission lives at /api/v1/public/site/leads now
// (see publicSite.routes.ts) — gated by X-Site-Key, which also tells it
// which firm the lead belongs to, instead of trusting a firmId in the body.

// Mounted at /api/v1/leads — the admin-panel Leads inbox.
export const leadsRouter = Router()
leadsRouter.use(authenticate, requireRole('admin', 'staff', 'super_admin'), requireFeature('leads'))

leadsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const { status } = req.query as Record<string, string | undefined>
    const where: Record<string, unknown> = { firmId }
    if (status) where.status = status
    const leads = await Lead.findAll({ where, order: [['createdAt', 'DESC']] })
    res.json(leads)
  }),
)

leadsRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const lead = await Lead.findOne({ where: { id: req.params.id, firmId } })
    if (!lead) throw notFound('Lead not found.')
    const { status } = req.body as Partial<Lead>
    await lead.update({ status })
    res.json(lead)
  }),
)

leadsRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const lead = await Lead.findOne({ where: { id: req.params.id, firmId } })
    if (!lead) throw notFound('Lead not found.')
    await lead.destroy()
    res.status(204).send()
  }),
)

import { Router } from 'express'
import { Customer, Payment } from '../models'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId } from '../middleware/requireRole'
import { asyncHandler } from '../utils/asyncHandler'

export const dashboardRouter = Router()
dashboardRouter.use(authenticate, requireRole('admin', 'super_admin'))

dashboardRouter.get(
  '/summary',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)

    const [customerCount, ongoingCount, leadCount, payments] = await Promise.all([
      Customer.count({ where: { firmId } }),
      Customer.count({ where: { firmId, status: 'Ongoing' } }),
      Customer.count({ where: { firmId, status: 'Lead' } }),
      Payment.findAll({ where: { firmId }, attributes: ['amount'] }),
    ])

    const revenueReceived = payments.reduce((sum, p) => sum + Number(p.amount), 0)

    res.json({
      customers: customerCount,
      ongoing: ongoingCount,
      leads: leadCount,
      revenueReceived,
    })
  }),
)

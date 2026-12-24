import { Router } from 'express'
import { UniqueConstraintError } from 'sequelize'
import { Customer, Payment } from '../models'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId, resolveOptionalFirmId } from '../middleware/requireRole'
import { requirePermission } from '../middleware/requirePermission'
import { requireFeature } from '../middleware/requireFeature'
import { nextReceiptNo } from '../utils/receiptNumber'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, notFound } from '../utils/httpError'
import { assertOption } from '../utils/dropdownOptions'
import { PAYMENT_MODES } from '../models/Payment'

async function assertCustomerInFirm(customerId: string, firmId: string) {
  const customer = await Customer.findOne({ where: { id: customerId, firmId } })
  if (!customer) throw notFound('Customer not found.')
}

interface NewPaymentData {
  firmId: string
  customerId: string
  amount: number
  date: string
  mode: Payment['mode']
  milestone: string | null
  reference: string | null
  remarks: string | null
}

async function createPaymentWithReceipt(data: NewPaymentData): Promise<Payment> {
  // Receipt numbers are generated from a live COUNT, so under rare concurrent
  // requests two could collide on the UNIQUE constraint — retry with a fresh
  // number rather than surfacing a confusing 500 to the client.
  let lastError: unknown
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const receiptNo = await nextReceiptNo(data.firmId)
      return await Payment.create({ ...data, receiptNo })
    } catch (err) {
      lastError = err
      if (!(err instanceof UniqueConstraintError)) throw err
    }
  }
  throw lastError
}

// Mounted at /api/v1/customers/:customerId/payments
export const customerPaymentsRouter = Router({ mergeParams: true })
customerPaymentsRouter.use(authenticate, requireRole('admin', 'staff', 'super_admin'), requireFeature('payments'))

customerPaymentsRouter.get(
  '/',
  requirePermission('viewPayments'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    await assertCustomerInFirm(req.params.customerId, firmId)
    const payments = await Payment.findAll({ where: { customerId: req.params.customerId }, order: [['date', 'DESC']] })
    res.json(payments)
  }),
)

// Mounted at /api/v1/payments
export const paymentsRouter = Router()
paymentsRouter.use(authenticate, requireRole('admin', 'staff', 'super_admin'), requireFeature('payments'))

paymentsRouter.get(
  '/',
  requirePermission('viewPayments'),
  asyncHandler(async (req, res) => {
    // super_admin may omit firmId to mean "across every firm" (platform-wide reports)
    const firmId = resolveOptionalFirmId(req)
    const payments = await Payment.findAll({ where: firmId ? { firmId } : {}, order: [['date', 'DESC']] })
    res.json(payments)
  }),
)

paymentsRouter.post(
  '/',
  requirePermission('editPayments'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const { customerId, amount, date, mode, milestone, reference, remarks } = req.body as Record<string, string | number>
    if (!customerId || !amount || !date || !mode) throw badRequest('customerId, amount, date and mode are required.')
    await assertCustomerInFirm(customerId as string, firmId)
    await assertOption(firmId, 'paymentMode', mode as string, PAYMENT_MODES, 'payment mode')

    const payment = await createPaymentWithReceipt({
      firmId,
      customerId: customerId as string,
      amount: amount as number,
      date: date as string,
      mode: mode as Payment['mode'],
      milestone: (milestone as string) ?? null,
      reference: (reference as string) ?? null,
      remarks: (remarks as string) ?? null,
    })
    res.status(201).json(payment)
  }),
)

paymentsRouter.patch(
  '/:id',
  requirePermission('editPayments'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const payment = await Payment.findOne({ where: { id: req.params.id, firmId } })
    if (!payment) throw notFound('Payment not found.')
    const { amount, date, mode, milestone, reference, remarks } = req.body as Partial<Payment>
    await assertOption(firmId, 'paymentMode', mode, PAYMENT_MODES, 'payment mode', payment.mode)
    await payment.update({ amount, date, mode, milestone, reference, remarks })
    res.json(payment)
  }),
)

paymentsRouter.delete(
  '/:id',
  requirePermission('editPayments'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const payment = await Payment.findOne({ where: { id: req.params.id, firmId } })
    if (!payment) throw notFound('Payment not found.')
    await payment.destroy()
    res.status(204).send()
  }),
)

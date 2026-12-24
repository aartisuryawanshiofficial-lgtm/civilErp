import { Router } from 'express'
import { Op } from 'sequelize'
import { OfficeExpense } from '../models'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId } from '../middleware/requireRole'
import { requireFeature } from '../middleware/requireFeature'
import { requirePermission } from '../middleware/requirePermission'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, notFound } from '../utils/httpError'
import { assertOption } from '../utils/dropdownOptions'

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function todayStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function monthStartStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-01`
}

// Built-in modes for office expenses; custom ones come from the shared
// 'paymentMode' dropdown list.
const PAYMENT_MODES = ['Cash', 'UPI']

// Mounted at /api/v1/office-expenses — daily running costs for the office
// itself (stationery, tea, printing, equipment, electricity, fuel, etc.),
// distinct from Expense which tracks site/material/labour cost against a
// specific customer's project.
export const officeExpensesRouter = Router()
officeExpensesRouter.use(authenticate, requireRole('admin', 'staff', 'super_admin'), requireFeature('officeExpenses'))

// Every category anyone at this firm has ever typed — see Expense's
// identical reasoning for why this is free text, not an enum.
officeExpensesRouter.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const categories = (await OfficeExpense.aggregate('category', 'DISTINCT', { plain: false, where: { firmId } })) as {
      DISTINCT: string
    }[]
    res.json(categories.map((row) => row.DISTINCT).sort((a, b) => a.localeCompare(b)))
  }),
)

// Totals for the Dashboard widget plus a this-month category breakdown.
officeExpensesRouter.get(
  '/summary',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const today = todayStr()
    const monthStart = monthStartStr()

    const [todayRows, monthRows] = await Promise.all([
      OfficeExpense.findAll({ where: { firmId, date: today } }),
      OfficeExpense.findAll({ where: { firmId, date: { [Op.gte]: monthStart, [Op.lte]: today } } }),
    ])

    const todayTotal = todayRows.reduce((sum, e) => sum + e.amount, 0)
    const monthTotal = monthRows.reduce((sum, e) => sum + e.amount, 0)

    const byCategoryMap = new Map<string, number>()
    for (const e of monthRows) {
      byCategoryMap.set(e.category, (byCategoryMap.get(e.category) ?? 0) + e.amount)
    }
    const byCategory = [...byCategoryMap.entries()]
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total)

    res.json({ today: todayTotal, month: monthTotal, byCategory })
  }),
)

officeExpensesRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const { category, from, to } = req.query as Record<string, string | undefined>
    const where: Record<string, unknown> = { firmId }
    if (category) where.category = category
    if (from && to) where.date = { [Op.between]: [from, to] }
    const expenses = await OfficeExpense.findAll({ where, order: [['date', 'DESC']] })
    res.json(expenses)
  }),
)

officeExpensesRouter.post(
  '/',
  requirePermission('manageOfficeExpenses'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const { category, description, amount, paymentMode, date } = req.body as Record<string, string | number>
    if (!category || !amount || !paymentMode || !date) {
      throw badRequest('category, amount, paymentMode and date are required.')
    }
    await assertOption(firmId, 'paymentMode', paymentMode as string, PAYMENT_MODES, 'payment mode')

    const expense = await OfficeExpense.create({
      firmId,
      category: (category as string).trim().slice(0, 100),
      description: description ? (description as string).trim().slice(0, 255) : null,
      amount: amount as number,
      paymentMode: paymentMode as string,
      date: date as string,
      recordedBy: req.user!.id,
    })
    res.status(201).json(expense)
  }),
)

officeExpensesRouter.patch(
  '/:id',
  requirePermission('manageOfficeExpenses'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const expense = await OfficeExpense.findOne({ where: { id: req.params.id, firmId } })
    if (!expense) throw notFound('Office expense not found.')
    const { category, description, amount, paymentMode, date } = req.body as Partial<OfficeExpense>
    await assertOption(firmId, 'paymentMode', paymentMode, PAYMENT_MODES, 'payment mode', expense.paymentMode)
    await expense.update({ category, description, amount, paymentMode, date })
    res.json(expense)
  }),
)

officeExpensesRouter.delete(
  '/:id',
  requirePermission('manageOfficeExpenses'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const expense = await OfficeExpense.findOne({ where: { id: req.params.id, firmId } })
    if (!expense) throw notFound('Office expense not found.')
    await expense.destroy()
    res.status(204).send()
  }),
)

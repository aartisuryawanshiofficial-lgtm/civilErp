import { Router } from 'express'
import { Op } from 'sequelize'
import { Customer, Expense } from '../models'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId } from '../middleware/requireRole'
import { requireFeature } from '../middleware/requireFeature'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, notFound } from '../utils/httpError'

async function assertCustomerInFirm(customerId: string, firmId: string): Promise<Customer> {
  const customer = await Customer.findOne({ where: { id: customerId, firmId } })
  if (!customer) throw notFound('Customer not found.')
  return customer
}

type Period = 'week' | 'month' | 'quarter' | 'half-year' | 'year'
const PERIODS: Period[] = ['week', 'month', 'quarter', 'half-year', 'year']

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

// Builds a DATEONLY string from local y/m/d, letting the Date constructor do
// the month/day rollover math (e.g. ymd(2026, 11, 0) for "last day of
// November") and then reading back its LOCAL components — never going
// through toISOString()/UTC, which would shift the date near midnight
// depending on the server's timezone.
function ymd(y: number, m: number, d: number): string {
  const dt = new Date(y, m, d)
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`
}

function parseAnchor(input: string | undefined): { y: number; m: number; d: number } {
  if (input && /^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const [y, m, d] = input.split('-').map(Number)
    return { y, m: m - 1, d }
  }
  const now = new Date()
  return { y: now.getFullYear(), m: now.getMonth(), d: now.getDate() }
}

function periodRange(period: Period, anchor: { y: number; m: number; d: number }): { start: string; end: string } {
  const { y, m, d } = anchor
  switch (period) {
    case 'week': {
      // Monday-start week containing the anchor date.
      const dow = new Date(y, m, d).getDay()
      const mondayOffset = (dow + 6) % 7
      return { start: ymd(y, m, d - mondayOffset), end: ymd(y, m, d - mondayOffset + 6) }
    }
    case 'quarter': {
      const qStart = Math.floor(m / 3) * 3
      return { start: ymd(y, qStart, 1), end: ymd(y, qStart + 3, 0) }
    }
    case 'half-year': {
      const hStart = m < 6 ? 0 : 6
      return { start: ymd(y, hStart, 1), end: ymd(y, hStart + 6, 0) }
    }
    case 'year':
      return { start: ymd(y, 0, 1), end: ymd(y, 11, 31) }
    case 'month':
    default:
      return { start: ymd(y, m, 1), end: ymd(y, m + 1, 0) }
  }
}

// Mounted at /api/v1/customers/:customerId/expenses
export const customerExpensesRouter = Router({ mergeParams: true })
customerExpensesRouter.use(authenticate, requireRole('admin', 'staff', 'super_admin'), requireFeature('expenses'))

customerExpensesRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    await assertCustomerInFirm(req.params.customerId, firmId)
    const expenses = await Expense.findAll({ where: { customerId: req.params.customerId }, order: [['date', 'DESC']] })
    res.json(expenses)
  }),
)

// Mounted at /api/v1/expenses — site/material/labour costs against a
// customer's project, distinct from Payment (money received FROM the
// customer). Every expense belongs to exactly one customer; there is no
// firm-wide/unassigned expense, by design (see task: "connect with customer").
export const expensesRouter = Router()
expensesRouter.use(authenticate, requireRole('admin', 'staff', 'super_admin'), requireFeature('expenses'))

// Every category anyone at this firm has ever typed, so the add-expense
// form's suggestions grow with real usage instead of a fixed hardcoded
// list — the first person to type "Diesel for Generator" makes it a
// one-click option for everyone at this firm afterward.
expensesRouter.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const categories = (await Expense.aggregate('category', 'DISTINCT', { plain: false, where: { firmId } })) as {
      DISTINCT: string
    }[]
    res.json(categories.map((row) => row.DISTINCT).sort((a, b) => a.localeCompare(b)))
  }),
)

expensesRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const { customerId, category } = req.query as Record<string, string | undefined>
    const where: Record<string, unknown> = { firmId }
    if (customerId) where.customerId = customerId
    if (category) where.category = category
    const expenses = await Expense.findAll({ where, order: [['date', 'DESC']] })
    res.json(expenses)
  }),
)

// Reporting: a period-filtered total + category breakdown (for the pie
// chart) plus an ALWAYS-all-time profit/loss per customer (contractValue
// minus every expense ever recorded for them) — profit/loss is a
// project-level figure, not a per-period one, so the period filter never
// changes it, only the breakdown above it.
expensesRouter.get(
  '/summary',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const { period, date, customerId } = req.query as Record<string, string | undefined>
    const periodKey: Period = PERIODS.includes(period as Period) ? (period as Period) : 'month'
    const { start, end } = periodRange(periodKey, parseAnchor(date))

    const periodWhere: Record<string, unknown> = { firmId, date: { [Op.between]: [start, end] } }
    if (customerId) periodWhere.customerId = customerId

    const periodExpenses = await Expense.findAll({ where: periodWhere })
    const periodTotal = periodExpenses.reduce((sum, e) => sum + e.amount, 0)

    const byCategoryMap = new Map<string, number>()
    for (const e of periodExpenses) {
      byCategoryMap.set(e.category, (byCategoryMap.get(e.category) ?? 0) + e.amount)
    }
    const byCategory = [...byCategoryMap.entries()]
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total)

    if (customerId) {
      const customer = await assertCustomerInFirm(customerId, firmId)
      const allTime = await Expense.findAll({ where: { customerId, firmId } })
      const totalExpenses = allTime.reduce((sum, e) => sum + e.amount, 0)
      res.json({
        period: { key: periodKey, start, end, total: periodTotal, byCategory },
        customers: [
          {
            customerId: customer.id,
            customerName: customer.name,
            materialSupply: customer.materialSupply,
            contractValue: customer.contractValue,
            totalExpenses,
            profit: customer.contractValue - totalExpenses,
          },
        ],
      })
      return
    }

    const [customers, allExpenses] = await Promise.all([
      Customer.findAll({ where: { firmId } }),
      Expense.findAll({ where: { firmId } }),
    ])
    const totalsByCustomer = new Map<string, number>()
    for (const e of allExpenses) {
      totalsByCustomer.set(e.customerId, (totalsByCustomer.get(e.customerId) ?? 0) + e.amount)
    }
    const customerRows = customers
      .filter((c) => totalsByCustomer.has(c.id))
      .map((c) => {
        const totalExpenses = totalsByCustomer.get(c.id) ?? 0
        return {
          customerId: c.id,
          customerName: c.name,
          materialSupply: c.materialSupply,
          contractValue: c.contractValue,
          totalExpenses,
          profit: c.contractValue - totalExpenses,
        }
      })
      .sort((a, b) => b.totalExpenses - a.totalExpenses)

    res.json({ period: { key: periodKey, start, end, total: periodTotal, byCategory }, customers: customerRows })
  }),
)

expensesRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const { customerId, category, description, amount, date } = req.body as Record<string, string | number>
    if (!customerId || !category || !amount || !date) {
      throw badRequest('customerId, category, amount and date are required.')
    }
    const customer = await assertCustomerInFirm(customerId as string, firmId)
    // Mirrors the UI's own restriction (Site Expenses only lists "With
    // Material" customers) at the API boundary too, not just in what the
    // customer picker happens to show.
    if (customer.materialSupply !== 'With Material') {
      throw badRequest('Expenses can only be recorded for a "With Material" customer.')
    }

    const expense = await Expense.create({
      firmId,
      customerId: customerId as string,
      category: (category as string).trim().slice(0, 100),
      description: description ? (description as string).trim().slice(0, 255) : null,
      amount: amount as number,
      date: date as string,
    })
    res.status(201).json(expense)
  }),
)

expensesRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const expense = await Expense.findOne({ where: { id: req.params.id, firmId } })
    if (!expense) throw notFound('Expense not found.')
    const { category, description, amount, date } = req.body as Partial<Expense>
    await expense.update({ category, description, amount, date })
    res.json(expense)
  }),
)

expensesRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const expense = await Expense.findOne({ where: { id: req.params.id, firmId } })
    if (!expense) throw notFound('Expense not found.')
    await expense.destroy()
    res.status(204).send()
  }),
)

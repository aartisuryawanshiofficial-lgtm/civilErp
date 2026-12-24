import { Router, type Request } from 'express'
import { Op, UniqueConstraintError } from 'sequelize'
import { Firm, SalarySlip, SalaryStructure, StaffProfile, User } from '../models'
import { SALARY_SLIP_STATUSES, type SalarySlipStatus } from '../models/SalarySlip'
import { sumLines, type SalaryLine } from '../models/salaryTypes'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId } from '../middleware/requireRole'
import { requireFeature } from '../middleware/requireFeature'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, conflict, notFound } from '../utils/httpError'
import { monthLabel, writeSalarySlipPdf } from '../utils/salarySlipPdf'

// Mounted at /api/v1/salary.
//  - Admin: salary structures (basic / allowances / deductions per person)
//    and salary slips for every employee AND staff member — generate, edit,
//    delete, PDF. Nobody but the admin sees anyone else's salary.
//  - Employee or staff login: /my/* — their own profile, current salary
//    and Issued/Paid slips, plus the PDF of their own slips only.
export const salaryRouter = Router()
salaryRouter.use(authenticate, requireRole('admin', 'employee', 'staff', 'super_admin'), requireFeature('staffSalary'))

const adminOnly = requireRole('admin', 'super_admin')
// Who the admin can pay: employees and staff.
const PAYROLL_ROLES: ('employee' | 'staff')[] = ['employee', 'staff']
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const round2 = (n: number) => Math.round(n * 100) / 100

function parseLines(raw: unknown, label: string): SalaryLine[] {
  if (raw === undefined || raw === null) return []
  if (!Array.isArray(raw)) throw badRequest(`${label} must be a list.`)
  if (raw.length > 30) throw badRequest(`${label}: at most 30 items.`)
  return raw.map((item) => {
    const name = typeof item?.name === 'string' ? item.name.trim() : ''
    const amount = Number(item?.amount)
    if (!name) throw badRequest(`Each item in ${label.toLowerCase()} needs a name.`)
    if (name.length > 100) throw badRequest(`${label}: names must be 100 characters or fewer.`)
    if (!Number.isFinite(amount) || amount < 0) throw badRequest(`${label}: "${name}" must be an amount of 0 or more.`)
    return { name, amount: round2(amount) }
  })
}

function parseMoney(raw: unknown, label: string): number {
  const n = Number(raw ?? 0)
  if (!Number.isFinite(n) || n < 0) throw badRequest(`${label} must be an amount of 0 or more.`)
  return round2(n)
}

function totals(basic: number, allowances: SalaryLine[], deductions: SalaryLine[]) {
  const gross = round2(basic + sumLines(allowances))
  const totalDeductions = round2(sumLines(deductions))
  if (totalDeductions > gross) throw badRequest('Total deductions cannot be more than the gross salary.')
  return { gross, totalDeductions, net: round2(gross - totalDeductions) }
}

async function findFirmEmployee(firmId: string, userId: string) {
  const user = await User.findOne({ where: { id: userId, firmId, role: PAYROLL_ROLES }, attributes: ['id', 'name', 'username'] })
  if (!user) throw notFound('Employee not found.')
  return user
}

// SAL/2026-12/0001 — sequential per firm per month, from the highest number
// already used (not a count), so deleting a slip never causes a clash.
async function nextSlipNo(firmId: string, month: string): Promise<string> {
  const prefix = `SAL/${month}/`
  const existing = await SalarySlip.findAll({ attributes: ['slipNo'], where: { firmId, slipNo: { [Op.like]: `${prefix}%` } }, raw: true })
  let last = 0
  for (const { slipNo } of existing) {
    const n = Number(slipNo.slice(prefix.length))
    if (Number.isInteger(n) && n > last) last = n
  }
  return `${prefix}${String(last + 1).padStart(4, '0')}`
}

interface SlipInput {
  basic: number
  allowances: SalaryLine[]
  deductions: SalaryLine[]
  workingDays?: number | null
  paidDays?: number | null
  status?: SalarySlipStatus
  paymentDate?: string | null
  paymentMode?: string | null
  remarks?: string | null
}

async function createSlip(firmId: string, user: User, month: string, input: SlipInput): Promise<SalarySlip> {
  const profile = await StaffProfile.findByPk(user.id)
  const t = totals(input.basic, input.allowances, input.deductions)
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await SalarySlip.create({
        firmId,
        userId: user.id,
        month,
        slipNo: await nextSlipNo(firmId, month),
        employeeName: user.name,
        employeeCode: profile?.employeeCode ?? null,
        designation: profile?.designation ?? null,
        department: profile?.department ?? null,
        basic: input.basic,
        allowances: input.allowances,
        deductions: input.deductions,
        ...t,
        workingDays: input.workingDays ?? null,
        paidDays: input.paidDays ?? null,
        status: input.status ?? 'Issued',
        paymentDate: input.paymentDate ?? null,
        paymentMode: input.paymentMode ?? null,
        remarks: input.remarks ?? null,
      })
    } catch (err) {
      if (!(err instanceof UniqueConstraintError)) throw err
      const dup = await SalarySlip.findOne({ where: { userId: user.id, month } })
      if (dup) throw conflict(`${user.name} already has a salary slip for ${monthLabel(month)}.`)
      // otherwise a slip number clash with a concurrent request: retry
    }
  }
  throw conflict('Could not allocate a slip number, please try again.')
}

// Optional slip fields shared by create and edit.
function slipExtras(body: Record<string, unknown>) {
  const out: Partial<SlipInput> = {}
  if ('workingDays' in body) {
    const v = body.workingDays === '' || body.workingDays == null ? null : Number(body.workingDays)
    if (v !== null && (!Number.isInteger(v) || v < 0 || v > 31)) throw badRequest('Working days must be a whole number from 0 to 31.')
    out.workingDays = v
  }
  if ('paidDays' in body) {
    const v = body.paidDays === '' || body.paidDays == null ? null : Number(body.paidDays)
    if (v !== null && (!Number.isFinite(v) || v < 0 || v > 31)) throw badRequest('Paid days must be from 0 to 31.')
    out.paidDays = v
  }
  if ('status' in body) {
    if (!SALARY_SLIP_STATUSES.includes(body.status as SalarySlipStatus)) throw badRequest(`status must be one of: ${SALARY_SLIP_STATUSES.join(', ')}`)
    out.status = body.status as SalarySlipStatus
  }
  if ('paymentDate' in body) {
    const v = typeof body.paymentDate === 'string' && body.paymentDate ? body.paymentDate : null
    if (v && !DATE_RE.test(v)) throw badRequest('Payment date must be a date (YYYY-MM-DD).')
    out.paymentDate = v
  }
  if ('paymentMode' in body) out.paymentMode = typeof body.paymentMode === 'string' && body.paymentMode.trim() ? body.paymentMode.trim().slice(0, 30) : null
  if ('remarks' in body) out.remarks = typeof body.remarks === 'string' && body.remarks.trim() ? body.remarks.trim().slice(0, 255) : null
  return out
}

function structureView(s: SalaryStructure | null) {
  if (!s) return null
  const gross = round2(s.basic + sumLines(s.allowances))
  const totalDeductions = round2(sumLines(s.deductions))
  return { basic: s.basic, allowances: s.allowances, deductions: s.deductions, gross, totalDeductions, net: round2(gross - totalDeductions) }
}

// ---------------- Employee / staff: own records ----------------

salaryRouter.get(
  '/my/profile',
  asyncHandler(async (req, res) => {
    const user = await User.findByPk(req.user!.id, { attributes: ['id', 'name', 'username', 'role', 'firmId'] })
    if (!user) throw notFound('User not found.')
    const profile = await StaffProfile.findByPk(user.id)
    res.json({ id: user.id, name: user.name, username: user.username, profile: profile ? profile.get({ plain: true }) : null })
  }),
)

salaryRouter.get(
  '/my/structure',
  asyncHandler(async (req, res) => {
    res.json(structureView(await SalaryStructure.findByPk(req.user!.id)))
  }),
)

salaryRouter.get(
  '/my/slips',
  asyncHandler(async (req, res) => {
    const slips = await SalarySlip.findAll({
      where: { userId: req.user!.id, status: { [Op.ne]: 'Draft' } },
      order: [['month', 'DESC']],
    })
    res.json(slips)
  }),
)

// PDF: an admin may download any slip of their firm; an employee only their
// own Issued/Paid slips.
salaryRouter.get(
  '/slips/:id/pdf',
  asyncHandler(async (req, res) => {
    const slip = await SalarySlip.findByPk(req.params.id)
    if (!slip) throw notFound('Salary slip not found.')
    if (req.user!.role === 'employee' || req.user!.role === 'staff') {
      if (slip.userId !== req.user!.id || slip.status === 'Draft') throw notFound('Salary slip not found.')
    } else if (slip.firmId !== resolveFirmId(req)) {
      throw notFound('Salary slip not found.')
    }
    const [firm, profile] = await Promise.all([Firm.findByPk(slip.firmId), StaffProfile.findByPk(slip.userId)])
    if (!firm) throw notFound('Firm not found.')
    const filename = `Salary-Slip-${slip.employeeName.replace(/[^\w]+/g, '-')}-${slip.month}.pdf`
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `${req.query.inline === '1' ? 'inline' : 'attachment'}; filename="${filename}"`)
    writeSalarySlipPdf(res, slip, firm, profile)
  }),
)

// ---------------- Admin: structures ----------------

salaryRouter.get(
  '/structures',
  adminOnly,
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const users = await User.findAll({ where: { firmId, role: PAYROLL_ROLES }, attributes: ['id', 'name', 'username', 'role'], order: [['name', 'ASC']] })
    const ids = users.map((u) => u.id)
    const [profiles, structures] = await Promise.all([
      StaffProfile.findAll({ where: { userId: ids }, attributes: ['userId', 'employeeCode', 'designation', 'department', 'status'] }),
      SalaryStructure.findAll({ where: { userId: ids } }),
    ])
    const p = new Map(profiles.map((x) => [x.userId, x.get({ plain: true })]))
    const s = new Map(structures.map((x) => [x.userId, x]))
    res.json(users.map((u) => ({ id: u.id, name: u.name, username: u.username, role: u.role, profile: p.get(u.id) ?? null, structure: structureView(s.get(u.id) ?? null) })))
  }),
)

salaryRouter.put(
  '/structures/:userId',
  adminOnly,
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const user = await findFirmEmployee(firmId, req.params.userId)
    const body = req.body as Record<string, unknown>
    const basic = parseMoney(body.basic, 'Basic salary')
    const allowances = parseLines(body.allowances, 'Allowances')
    const deductions = parseLines(body.deductions, 'Deductions')
    totals(basic, allowances, deductions) // validates deductions <= gross
    const existing = await SalaryStructure.findByPk(user.id)
    const structure = existing
      ? await existing.update({ basic, allowances, deductions })
      : await SalaryStructure.create({ userId: user.id, firmId, basic, allowances, deductions })
    res.json(structureView(structure))
  }),
)

// ---------------- Admin: slips ----------------

salaryRouter.get(
  '/slips',
  adminOnly,
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const where: Record<string, unknown> = { firmId }
    if (typeof req.query.month === 'string' && req.query.month) {
      if (!MONTH_RE.test(req.query.month)) throw badRequest('month must be YYYY-MM.')
      where.month = req.query.month
    }
    if (typeof req.query.userId === 'string' && req.query.userId) where.userId = req.query.userId
    const slips = await SalarySlip.findAll({ where, order: [['month', 'DESC'], ['employeeName', 'ASC']] })
    // Tag each slip with whether it belongs to an employee or a staff member.
    const people = await User.findAll({ where: { id: [...new Set(slips.map((x) => x.userId))] }, attributes: ['id', 'role'] })
    const roleById = new Map(people.map((u) => [u.id, u.role]))
    res.json(slips.map((x) => ({ ...x.get({ plain: true }), role: roleById.get(x.userId) ?? null })))
  }),
)

// Generates one month's slips from each person's salary structure (employees
// and staff). Anyone who already has a slip that month, has no salary set,
// or isn't Active is skipped (and reported), never overwritten.
salaryRouter.post(
  '/slips/generate',
  adminOnly,
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const body = req.body as Record<string, unknown>
    const month = String(body.month ?? '')
    if (!MONTH_RE.test(month)) throw badRequest('Choose a month (YYYY-MM).')
    const extras = slipExtras(body)
    const requested = Array.isArray(body.userIds) ? (body.userIds as string[]) : null

    const users = await User.findAll({
      where: { firmId, role: PAYROLL_ROLES, ...(requested ? { id: requested } : {}) },
      attributes: ['id', 'name', 'username'],
      order: [['name', 'ASC']],
    })
    const ids = users.map((u) => u.id)
    const [structures, profiles, existing] = await Promise.all([
      SalaryStructure.findAll({ where: { userId: ids } }),
      StaffProfile.findAll({ where: { userId: ids }, attributes: ['userId', 'status'] }),
      SalarySlip.findAll({ where: { userId: ids, month }, attributes: ['userId'] }),
    ])
    const structureById = new Map(structures.map((s) => [s.userId, s]))
    const statusById = new Map(profiles.map((p) => [p.userId, p.status]))
    const hasSlip = new Set(existing.map((e) => e.userId))

    const created: SalarySlip[] = []
    const skipped: { name: string; reason: string }[] = []
    for (const user of users) {
      const status = statusById.get(user.id) ?? 'Active'
      const structure = structureById.get(user.id)
      if (hasSlip.has(user.id)) skipped.push({ name: user.name, reason: 'already has a slip for this month' })
      else if (!requested && status !== 'Active') skipped.push({ name: user.name, reason: `status is ${status}` })
      else if (!structure) skipped.push({ name: user.name, reason: 'no salary set yet' })
      else {
        created.push(
          await createSlip(firmId, user, month, {
            basic: structure.basic,
            allowances: structure.allowances,
            deductions: structure.deductions,
            ...extras,
          }),
        )
      }
    }
    res.status(201).json({ created, skipped })
  }),
)

salaryRouter.post(
  '/slips',
  adminOnly,
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const body = req.body as Record<string, unknown>
    const month = String(body.month ?? '')
    if (!MONTH_RE.test(month)) throw badRequest('Choose a month (YYYY-MM).')
    const user = await findFirmEmployee(firmId, String(body.userId ?? ''))
    const slip = await createSlip(firmId, user, month, {
      basic: parseMoney(body.basic, 'Basic salary'),
      allowances: parseLines(body.allowances, 'Allowances'),
      deductions: parseLines(body.deductions, 'Deductions'),
      ...slipExtras(body),
    })
    res.status(201).json(slip)
  }),
)

async function findFirmSlip(req: Request) {
  const slip = await SalarySlip.findOne({ where: { id: req.params.id, firmId: resolveFirmId(req) } })
  if (!slip) throw notFound('Salary slip not found.')
  return slip
}

salaryRouter.get(
  '/slips/:id',
  adminOnly,
  asyncHandler(async (req, res) => {
    res.json(await findFirmSlip(req))
  }),
)

salaryRouter.patch(
  '/slips/:id',
  adminOnly,
  asyncHandler(async (req, res) => {
    const slip = await findFirmSlip(req)
    const body = req.body as Record<string, unknown>
    const basic = 'basic' in body ? parseMoney(body.basic, 'Basic salary') : slip.basic
    const allowances = 'allowances' in body ? parseLines(body.allowances, 'Allowances') : slip.allowances
    const deductions = 'deductions' in body ? parseLines(body.deductions, 'Deductions') : slip.deductions
    await slip.update({ basic, allowances, deductions, ...totals(basic, allowances, deductions), ...slipExtras(body) })
    res.json(slip)
  }),
)

salaryRouter.delete(
  '/slips/:id',
  adminOnly,
  asyncHandler(async (req, res) => {
    const slip = await findFirmSlip(req)
    await slip.destroy()
    res.status(204).send()
  }),
)

import { Router, type Request } from 'express'
import { Op, type WhereOptions } from 'sequelize'
import { Reimbursement, ReimbursementEvent, User } from '../models'
import { REIMBURSEMENT_CATEGORIES, type ReimbursementAction, type ReimbursementStatus } from '../models/Reimbursement'
import { PAYMENT_MODES } from '../models/Payment'
import { authenticate } from '../middleware/authenticate'
import { requireRole } from '../middleware/requireRole'
import { receiptUpload, removeUploadedFile, uploadedFileUrl } from '../middleware/upload'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, forbidden, notFound } from '../utils/httpError'
import { assertOption } from '../utils/dropdownOptions'

// Mounted at /api/v1/reimbursements.
//
// Staff: submit requests for themselves (receipt required), see only their
// own requests, edit or delete them while still Pending.
// Admin: sees every request in the firm, creates requests on behalf of a
// staff member, edits, approves, rejects (with a reason), marks as Paid,
// comments, and gets the report.
//
// Workflow: Pending → Approved → Paid, or Pending/Approved → Rejected.
// A Rejected request can be approved later; Paid is final.
export const reimbursementsRouter = Router()
reimbursementsRouter.use(authenticate, requireRole('admin', 'staff'))

const MAX_AMOUNT = 10_000_000
const isAdmin = (req: Request) => req.user!.role === 'admin'
const firmOf = (req: Request) => {
  if (!req.user!.firmId) throw forbidden('This account is not linked to a firm.')
  return req.user!.firmId
}

function todayStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function isValidDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false
  const d = new Date(s + 'T00:00:00Z')
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s
}

// A date one day ahead is tolerated so a user in a timezone ahead of the
// server can still claim "today".
function notInFuture(s: string): boolean {
  const limit = new Date()
  limit.setDate(limit.getDate() + 1)
  return new Date(s + 'T00:00:00') <= limit
}

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

interface Fields {
  title?: string
  category?: string
  amount?: number
  expenseDate?: string
  description?: string | null
}

// Validates the request fields. `partial` (edits) only checks what was sent.
async function parseFields(firmId: string, body: Record<string, unknown>, partial: boolean): Promise<Fields> {
  const out: Fields = {}
  const has = (k: string) => body[k] !== undefined

  if (!partial || has('title')) {
    const title = text(body.title)
    if (!title) throw badRequest('Expense title is required.')
    if (title.length > 150) throw badRequest('Expense title can be at most 150 characters.')
    out.title = title
  }
  if (!partial || has('category')) {
    const category = text(body.category)
    if (!category) throw badRequest('Category is required.')
    await assertOption(firmId, 'reimbursementCategory', category, REIMBURSEMENT_CATEGORIES, 'reimbursement category')
    out.category = category
  }
  if (!partial || has('amount')) {
    const amount = Number(body.amount)
    if (!Number.isFinite(amount) || amount <= 0) throw badRequest('Amount must be more than 0.')
    if (amount > MAX_AMOUNT) throw badRequest(`Amount can be at most ₹${MAX_AMOUNT.toLocaleString('en-IN')}.`)
    out.amount = Math.round(amount * 100) / 100
  }
  if (!partial || has('expenseDate')) {
    const date = text(body.expenseDate)
    if (!isValidDate(date)) throw badRequest('Expense date is required (YYYY-MM-DD).')
    if (!notInFuture(date)) throw badRequest('Expense date cannot be in the future.')
    out.expenseDate = date
  }
  if (!partial || has('description')) {
    const description = text(body.description)
    if (description.length > 2000) throw badRequest('Description can be at most 2000 characters.')
    out.description = description || null
  }
  return out
}

async function userName(id: string): Promise<string | null> {
  return (await User.findByPk(id, { attributes: ['name'] }))?.name ?? null
}

async function logEvent(req: Request, reimbursementId: string, action: ReimbursementAction, note?: string | null) {
  await ReimbursementEvent.create({
    reimbursementId,
    userId: req.user!.id,
    userName: await userName(req.user!.id),
    action,
    note: note || null,
  })
}

const staffInclude = [
  { model: User, as: 'staff', attributes: ['id', 'name', 'username'] },
  { model: User, as: 'submitter', attributes: ['id', 'name'] },
]

type WithUsers = Reimbursement & { staff?: User | null; submitter?: User | null; events?: ReimbursementEvent[] }

function serialize(r: WithUsers) {
  return {
    id: r.id,
    userId: r.userId,
    staffName: r.staff?.name ?? 'Former staff member',
    submittedBy: r.submittedBy,
    submittedByName: r.submitter?.name ?? null,
    title: r.title,
    category: r.category,
    amount: r.amount,
    expenseDate: r.expenseDate,
    description: r.description,
    receiptUrl: r.receiptUrl,
    receiptName: r.receiptName,
    receiptType: r.receiptType,
    status: r.status,
    rejectionReason: r.rejectionReason,
    reviewedAt: r.reviewedAt,
    paidDate: r.paidDate,
    paymentMode: r.paymentMode,
    paymentReference: r.paymentReference,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    ...(r.events
      ? {
          events: [...r.events]
            // 'created' first if two events share a timestamp (older rows).
            .sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt) || (a.action === 'created' ? -1 : b.action === 'created' ? 1 : 0))
            .map((e) => ({ id: e.id, action: e.action, note: e.note, userName: e.userName, createdAt: e.createdAt })),
        }
      : {}),
  }
}

// Loads a request the current user may see: admin — any in the firm;
// staff — only their own.
async function findVisible(req: Request, withEvents = false): Promise<WithUsers> {
  const firmId = firmOf(req)
  const where: WhereOptions = { id: req.params.id, firmId, ...(isAdmin(req) ? {} : { userId: req.user!.id }) }
  const include = withEvents ? [...staffInclude, { model: ReimbursementEvent, as: 'events' }] : staffInclude
  const r = (await Reimbursement.findOne({ where, include })) as WithUsers | null
  if (!r) throw notFound('Reimbursement request not found.')
  return r
}

async function reload(id: string) {
  return serialize((await Reimbursement.findByPk(id, { include: [...staffInclude, { model: ReimbursementEvent, as: 'events' }] })) as WithUsers)
}

// Shared filters for the list and the report.
function buildWhere(req: Request): WhereOptions {
  const firmId = firmOf(req)
  const { status, userId, category, from, to, q } = req.query as Record<string, string | undefined>
  const where: Record<string | symbol, unknown> = { firmId }
  if (!isAdmin(req)) where.userId = req.user!.id
  else if (userId) where.userId = userId
  if (status && status !== 'All') where.status = status
  if (category) where.category = category
  if (from && isValidDate(from) && to && isValidDate(to)) where.expenseDate = { [Op.between]: [from, to] }
  else if (from && isValidDate(from)) where.expenseDate = { [Op.gte]: from }
  else if (to && isValidDate(to)) where.expenseDate = { [Op.lte]: to }
  if (q && q.trim()) {
    const like = `%${q.trim().slice(0, 100).replace(/[\\%_]/g, (c) => '\\' + c)}%`
    where[Op.or] = [{ title: { [Op.like]: like } }, { description: { [Op.like]: like } }, { category: { [Op.like]: like } }]
  }
  return where as WhereOptions
}

// ── Read ────────────────────────────────────────────────────────────────

reimbursementsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const rows = (await Reimbursement.findAll({
      where: buildWhere(req),
      include: staffInclude,
      order: [['createdAt', 'DESC']],
    })) as WithUsers[]
    res.json(rows.map(serialize))
  }),
)

// Staff members the admin can file a request for.
reimbursementsRouter.get(
  '/staff',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const staff = await User.findAll({ where: { firmId: firmOf(req), role: 'staff' }, attributes: ['id', 'name', 'username'], order: [['name', 'ASC']] })
    res.json(staff.map((s) => ({ id: s.id, name: s.name, username: s.username })))
  }),
)

// Report for the admin: totals by status, staff member, category and month,
// using the same filters as the list.
reimbursementsRouter.get(
  '/report',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const rows = (await Reimbursement.findAll({ where: buildWhere(req), include: staffInclude })) as WithUsers[]
    const statuses: ReimbursementStatus[] = ['Pending', 'Approved', 'Rejected', 'Paid']
    const byStatus = Object.fromEntries(statuses.map((s) => [s, { count: 0, amount: 0 }])) as Record<ReimbursementStatus, { count: number; amount: number }>

    type Bucket = { count: number; total: number; pending: number; approved: number; paid: number; rejected: number }
    const empty = (): Bucket => ({ count: 0, total: 0, pending: 0, approved: 0, paid: 0, rejected: 0 })
    const byStaff = new Map<string, Bucket & { userId: string; name: string }>()
    const byCategory = new Map<string, Bucket>()
    const byMonth = new Map<string, Bucket>()
    const add = (b: Bucket, r: Reimbursement) => {
      b.count++
      b.total += r.amount
      const key = r.status.toLowerCase() as 'pending' | 'approved' | 'paid' | 'rejected'
      b[key] += r.amount
    }

    for (const r of rows) {
      const s = byStatus[r.status as ReimbursementStatus]
      if (s) {
        s.count++
        s.amount += r.amount
      }
      if (!byStaff.has(r.userId)) byStaff.set(r.userId, { ...empty(), userId: r.userId, name: r.staff?.name ?? 'Former staff member' })
      add(byStaff.get(r.userId)!, r)
      if (!byCategory.has(r.category)) byCategory.set(r.category, empty())
      add(byCategory.get(r.category)!, r)
      const month = r.expenseDate.slice(0, 7)
      if (!byMonth.has(month)) byMonth.set(month, empty())
      add(byMonth.get(month)!, r)
    }
    const round = <T extends Bucket>(b: T): T => ({
      ...b,
      total: +b.total.toFixed(2),
      pending: +b.pending.toFixed(2),
      approved: +b.approved.toFixed(2),
      paid: +b.paid.toFixed(2),
      rejected: +b.rejected.toFixed(2),
    })
    for (const s of statuses) byStatus[s].amount = +byStatus[s].amount.toFixed(2)
    const claimed = rows.reduce((sum, r) => sum + r.amount, 0)

    res.json({
      totals: {
        count: rows.length,
        claimed: +claimed.toFixed(2),
        // Approved but not yet paid — what the firm still owes its staff.
        outstanding: byStatus.Approved.amount,
      },
      byStatus,
      byStaff: [...byStaff.values()].map(round).sort((a, b) => b.total - a.total),
      byCategory: [...byCategory.entries()].map(([category, b]) => ({ category, ...round(b) })).sort((a, b) => b.total - a.total),
      byMonth: [...byMonth.entries()].map(([month, b]) => ({ month, ...round(b) })).sort((a, b) => b.month.localeCompare(a.month)),
    })
  }),
)

reimbursementsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    res.json(serialize(await findVisible(req, true)))
  }),
)

// ── Create / edit / delete ──────────────────────────────────────────────

reimbursementsRouter.post(
  '/',
  receiptUpload.single('receipt'),
  asyncHandler(async (req, res) => {
    const firmId = firmOf(req)
    try {
      if (!req.file) throw badRequest('Please upload the receipt / bill (JPG, JPEG, PNG or PDF).')
      const body = req.body as Record<string, unknown>
      const fields = await parseFields(firmId, body, false)

      // Staff always claim for themselves; the admin picks the staff member.
      let userId = req.user!.id
      if (isAdmin(req)) {
        const target = text(body.userId)
        if (!target) throw badRequest('Choose the staff member this request is for.')
        const staff = await User.findOne({ where: { id: target, firmId, role: 'staff' } })
        if (!staff) throw badRequest('That staff member was not found in your firm.')
        userId = staff.id
      }

      const r = await Reimbursement.create({
        firmId,
        userId,
        submittedBy: req.user!.id,
        title: fields.title!,
        category: fields.category!,
        amount: fields.amount!,
        expenseDate: fields.expenseDate!,
        description: fields.description ?? null,
        receiptUrl: uploadedFileUrl(req, firmId, req.file.filename),
        receiptName: req.file.originalname.slice(0, 255),
        receiptType: req.file.mimetype,
      })
      await logEvent(req, r.id, 'created', isAdmin(req) ? 'Submitted by admin on behalf of the staff member.' : null)
      res.status(201).json(await reload(r.id))
    } catch (err) {
      // Don't keep the uploaded file of a request that wasn't saved.
      if (req.file) removeUploadedFile(uploadedFileUrl(req, firmId, req.file.filename), firmId)
      throw err
    }
  }),
)

reimbursementsRouter.patch(
  '/:id',
  receiptUpload.single('receipt'),
  asyncHandler(async (req, res) => {
    const firmId = firmOf(req)
    try {
      const r = await findVisible(req)
      if (isAdmin(req)) {
        if (r.status === 'Paid') throw badRequest('A paid request can no longer be edited.')
      } else if (r.status !== 'Pending') {
        throw badRequest('You can only edit a request while it is Pending.')
      }
      const fields = await parseFields(firmId, req.body as Record<string, unknown>, true)
      const oldReceipt = r.receiptUrl
      const patch: Partial<Reimbursement> = { ...fields }
      if (req.file) {
        patch.receiptUrl = uploadedFileUrl(req, firmId, req.file.filename)
        patch.receiptName = req.file.originalname.slice(0, 255)
        patch.receiptType = req.file.mimetype
      }
      await r.update(patch)
      if (req.file) removeUploadedFile(oldReceipt, firmId)
      const changed = [...Object.keys(fields), ...(req.file ? ['receipt'] : [])]
      if (changed.length) await logEvent(req, r.id, 'updated', `Changed: ${changed.map((k) => (k === 'expenseDate' ? 'date' : k)).join(', ')}.`)
      res.json(await reload(r.id))
    } catch (err) {
      if (req.file) removeUploadedFile(uploadedFileUrl(req, firmId, req.file.filename), firmId)
      throw err
    }
  }),
)

reimbursementsRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const firmId = firmOf(req)
    const r = await findVisible(req)
    if (!isAdmin(req) && r.status !== 'Pending') throw badRequest('You can only delete a request while it is Pending.')
    const receipt = r.receiptUrl
    await r.destroy()
    removeUploadedFile(receipt, firmId)
    res.status(204).send()
  }),
)

// ── Admin workflow ──────────────────────────────────────────────────────

reimbursementsRouter.post(
  '/:id/approve',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const r = await findVisible(req)
    if (r.status !== 'Pending' && r.status !== 'Rejected') throw badRequest(`Only Pending or Rejected requests can be approved (this one is ${r.status}).`)
    const comment = text((req.body as Record<string, unknown>).comment).slice(0, 2000)
    await r.update({ status: 'Approved', rejectionReason: null, reviewedBy: req.user!.id, reviewedAt: new Date() })
    await logEvent(req, r.id, 'approved', comment)
    res.json(await reload(r.id))
  }),
)

reimbursementsRouter.post(
  '/:id/reject',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const r = await findVisible(req)
    if (r.status !== 'Pending' && r.status !== 'Approved') throw badRequest(`Only Pending or Approved requests can be rejected (this one is ${r.status}).`)
    const reason = text((req.body as Record<string, unknown>).reason)
    if (!reason) throw badRequest('Please give a reason for rejecting this request.')
    if (reason.length > 2000) throw badRequest('The rejection reason can be at most 2000 characters.')
    await r.update({ status: 'Rejected', rejectionReason: reason, reviewedBy: req.user!.id, reviewedAt: new Date() })
    await logEvent(req, r.id, 'rejected', reason)
    res.json(await reload(r.id))
  }),
)

reimbursementsRouter.post(
  '/:id/pay',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const firmId = firmOf(req)
    const r = await findVisible(req)
    if (r.status !== 'Approved') throw badRequest('Only an Approved request can be marked as Paid.')
    const body = req.body as Record<string, unknown>
    const paidDate = text(body.paidDate) || todayStr()
    if (!isValidDate(paidDate)) throw badRequest('Paid date must be a valid date (YYYY-MM-DD).')
    const paymentMode = text(body.paymentMode)
    if (!paymentMode) throw badRequest('Payment mode is required.')
    await assertOption(firmId, 'paymentMode', paymentMode, PAYMENT_MODES, 'payment mode')
    const paymentReference = text(body.paymentReference).slice(0, 100) || null
    const comment = text(body.comment).slice(0, 2000)
    await r.update({ status: 'Paid', paidDate, paymentMode, paymentReference, paidBy: req.user!.id })
    await logEvent(req, r.id, 'paid', [`${paymentMode} on ${paidDate}${paymentReference ? ` (ref ${paymentReference})` : ''}.`, comment].filter(Boolean).join(' '))
    res.json(await reload(r.id))
  }),
)

reimbursementsRouter.post(
  '/:id/comments',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const r = await findVisible(req)
    const note = text((req.body as Record<string, unknown>).note)
    if (!note) throw badRequest('Comment cannot be empty.')
    if (note.length > 2000) throw badRequest('A comment can be at most 2000 characters.')
    await logEvent(req, r.id, 'comment', note)
    res.status(201).json(await reload(r.id))
  }),
)

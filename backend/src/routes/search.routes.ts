import { Router, type Request } from 'express'
import { Op, type WhereOptions } from 'sequelize'
import {
  Artist,
  ArtistArea,
  Customer,
  CustomerDocument,
  Expense,
  Firm,
  GalleryItem,
  Lead,
  MaterialCatalogItem,
  MaterialVendor,
  OfficeExpense,
  Package,
  Payment,
  Reimbursement,
  SalarySlip,
  SavedPrompt,
  StaffNote,
  StaffPermission,
  StaffProfile,
  User,
  VendorCategory,
  VendorMaterial,
  Visit,
} from '../models'
import type { FeatureKey } from '../models/Package'
import { authenticate } from '../middleware/authenticate'
import { asyncHandler } from '../utils/asyncHandler'

// Mounted at /api/v1/search — the Global Search in the top bar of every
// page. GET /search?q=... returns matching records grouped by module.
//
// It only searches modules the user can open from their own menu, using the
// same rules as the frontend nav (data/navigation.ts + DashboardShell):
//   • the firm's Package must include the module,
//   • staff also need the matching Permission Matrix switch,
//   • a role never sees a module that isn't in its menu,
//   • staff and employees only see their own notes, slips and claims.
// Read-only, scoped to the user's own firm, at most PER_GROUP rows a group.

const PER_GROUP = 5
const MIN_LEN = 2
const MAX_LEN = 100

export interface SearchHit {
  id: string
  title: string
  subtitle?: string
  to: string
}

export interface SearchGroup {
  key: string
  label: string
  icon: string
  items: SearchHit[]
}

export const searchRouter = Router()
searchRouter.use(authenticate)

// LIKE treats % and _ as wildcards; escape them so they match literally.
const likeOf = (q: string) => `%${q.replace(/[\\%_]/g, (c) => '\\' + c)}%`
const anyLike = (fields: string[], like: string) => ({ [Op.or]: fields.map((f) => ({ [f]: { [Op.like]: like } })) })
const rupees = (n: number | string) => '₹' + Number(n).toLocaleString('en-IN')
const join = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(' · ')
const snippet = (s: string | null | undefined, n = 70) => (s && s.length > n ? s.slice(0, n - 1) + '…' : s ?? undefined)

interface Ctx {
  role: 'admin' | 'staff' | 'employee'
  firmId: string
  userId: string
  features: FeatureKey[] | null
  perms: StaffPermission | null
}

// Same check as DashboardShell's nav filter. `roles` lists who has the
// module in their menu at all; staff additionally need `staffPerm` if given.
function can(ctx: Ctx, opts: { feature?: FeatureKey; roles: Ctx['role'][]; staffPerm?: keyof StaffPermission }): boolean {
  if (!opts.roles.includes(ctx.role)) return false
  if (opts.feature && ctx.features && !ctx.features.includes(opts.feature)) return false
  if (ctx.role === 'staff' && opts.staffPerm && !ctx.perms?.[opts.staffPerm]) return false
  return true
}

const base = (ctx: Ctx, adminPath: string, staffPath: string, employeePath = '/employee') =>
  ctx.role === 'admin' ? adminPath : ctx.role === 'staff' ? staffPath : employeePath

type WithCustomer = { Customer?: Customer | null }
type Source = (ctx: Ctx, like: string) => Promise<SearchGroup | null>

const firmSources: Source[] = [
  // Customers & projects — admin; staff with View Customers.
  async (ctx, like) => {
    if (!can(ctx, { roles: ['admin', 'staff'], staffPerm: 'viewCustomers' })) return null
    const rows = await Customer.findAll({
      where: { firmId: ctx.firmId, ...anyLike(['name', 'phone', 'email', 'area', 'plotAddress', 'plotSize', 'notes'], like) },
      attributes: ['id', 'name', 'area', 'status', 'phone'],
      order: [['name', 'ASC']],
      limit: PER_GROUP,
    })
    return {
      key: 'customers',
      label: 'Customers & Projects',
      icon: 'users',
      items: rows.map((c) => ({ id: c.id, title: c.name, subtitle: join(c.area, c.status, c.phone), to: `/customers/${c.id}` })),
    }
  },
  // Leads — admin; staff with View Leads.
  async (ctx, like) => {
    if (!can(ctx, { roles: ['admin', 'staff'], feature: 'leads', staffPerm: 'viewLeads' })) return null
    const rows = await Lead.findAll({
      where: { firmId: ctx.firmId, ...anyLike(['name', 'phone', 'email', 'message'], like) },
      attributes: ['id', 'name', 'phone', 'status', 'message'],
      order: [['createdAt', 'DESC']],
      limit: PER_GROUP,
    })
    const to = base(ctx, '/admin/leads', '/staff/leads')
    return {
      key: 'leads',
      label: 'Leads',
      icon: 'inbox',
      items: rows.map((l) => ({ id: l.id, title: l.name, subtitle: join(l.status, l.phone, snippet(l.message, 50)), to: `${to}?status=${l.status}` })),
    }
  },
  // Notes — admin sees every note in the firm; staff (View Notes) and
  // employees only notes they sent or received — same as notes.routes.ts.
  async (ctx, like) => {
    if (!can(ctx, { roles: ['admin', 'staff', 'employee'], staffPerm: 'viewNotes' })) return null
    if (ctx.role === 'employee' && ctx.features && !ctx.features.includes('staffSalary')) return null
    const own = ctx.role === 'admin' ? {} : { [Op.and]: [{ [Op.or]: [{ senderId: ctx.userId }, { recipientId: ctx.userId }] }] }
    const rows = await StaffNote.findAll({
      where: { firmId: ctx.firmId, message: { [Op.like]: like }, ...own } as WhereOptions,
      include: [
        { model: User, as: 'sender', attributes: ['name'] },
        { model: User, as: 'recipient', attributes: ['name'] },
      ],
      attributes: ['id', 'message', 'createdAt'],
      order: [['createdAt', 'DESC']],
      limit: PER_GROUP,
    })
    const to = base(ctx, '/admin/notes', '/staff/notes')
    return {
      key: 'notes',
      label: 'Notes',
      icon: 'message',
      items: rows.map((n) => {
        const x = n as StaffNote & { sender?: User | null; recipient?: User | null }
        const who = `${x.sender?.name ?? 'Unknown'} → ${x.recipient?.name ?? 'Admin'}`
        return { id: n.id, title: snippet(n.message, 80)!, subtitle: join(who, new Date(n.createdAt).toLocaleDateString('en-IN')), to }
      }),
    }
  },
  // Design Gallery — admin and staff.
  async (ctx, like) => {
    if (!can(ctx, { roles: ['admin', 'staff'], feature: 'gallery' })) return null
    const rows = await GalleryItem.findAll({
      where: { firmId: ctx.firmId, ...anyLike(['title', 'bhk', 'plotType', 'structureType', 'usageType', 'workType', 'floors', 'viewType', 'sqftRange'], like) },
      attributes: ['id', 'title', 'workType', 'bhk', 'usageType'],
      order: [['createdAt', 'DESC']],
      limit: PER_GROUP,
    })
    const to = base(ctx, '/admin/gallery', '/staff/gallery')
    return { key: 'gallery', label: 'Design Gallery', icon: 'image', items: rows.map((g) => ({ id: g.id, title: g.title, subtitle: join(g.workType, g.bhk, g.usageType), to })) }
  },
  // Site visits / scheduling — admin; staff with View Scheduling.
  async (ctx, like) => {
    if (!can(ctx, { roles: ['admin', 'staff'], feature: 'scheduling', staffPerm: 'viewScheduling' })) return null
    const rows = await Visit.findAll({
      where: { firmId: ctx.firmId, [Op.or]: [{ type: { [Op.like]: like } }, { notes: { [Op.like]: like } }, { status: { [Op.like]: like } }, { '$Customer.name$': { [Op.like]: like } }] } as WhereOptions,
      include: [{ model: Customer, attributes: ['id', 'name'] }],
      attributes: ['id', 'date', 'type', 'status'],
      order: [['date', 'DESC']],
      limit: PER_GROUP,
      subQuery: false,
    })
    const to = base(ctx, '/admin/scheduling', '/staff/scheduling')
    return {
      key: 'visits',
      label: 'Scheduling & Site Visits',
      icon: 'calendar',
      items: rows.map((v) => ({ id: v.id, title: join((v as Visit & WithCustomer).Customer?.name, v.type), subtitle: join(v.date, v.status), to })),
    }
  },
  // Documents — admin only (Documents is admin-only in the menu).
  async (ctx, like) => {
    if (!can(ctx, { roles: ['admin'], feature: 'documents' })) return null
    const rows = await CustomerDocument.findAll({
      where: { firmId: ctx.firmId, [Op.or]: [{ title: { [Op.like]: like } }, { category: { [Op.like]: like } }, { '$Customer.name$': { [Op.like]: like } }] } as WhereOptions,
      include: [{ model: Customer, attributes: ['id', 'name'] }],
      attributes: ['id', 'title', 'category', 'customerId'],
      order: [['createdAt', 'DESC']],
      limit: PER_GROUP,
      subQuery: false,
    })
    return {
      key: 'documents',
      label: 'Documents',
      icon: 'file-text',
      items: rows.map((d) => ({ id: d.id, title: d.title, subtitle: join(d.category, (d as CustomerDocument & WithCustomer).Customer?.name), to: `/customers/${d.customerId}?tab=documents` })),
    }
  },
  // Payments — admin only.
  async (ctx, like) => {
    if (!can(ctx, { roles: ['admin'], feature: 'payments' })) return null
    const rows = await Payment.findAll({
      where: {
        firmId: ctx.firmId,
        [Op.or]: [
          { receiptNo: { [Op.like]: like } },
          { milestone: { [Op.like]: like } },
          { reference: { [Op.like]: like } },
          { mode: { [Op.like]: like } },
          { remarks: { [Op.like]: like } },
          { '$Customer.name$': { [Op.like]: like } },
        ],
      } as WhereOptions,
      include: [{ model: Customer, attributes: ['id', 'name'] }],
      attributes: ['id', 'receiptNo', 'amount', 'date', 'mode', 'customerId'],
      order: [['date', 'DESC']],
      limit: PER_GROUP,
      subQuery: false,
    })
    return {
      key: 'payments',
      label: 'Payments',
      icon: 'credit-card',
      items: rows.map((p) => ({
        id: p.id,
        title: `${rupees(p.amount)} · ${p.receiptNo}`,
        subtitle: join((p as Payment & WithCustomer).Customer?.name, p.mode, p.date),
        to: `/customers/${p.customerId}?tab=payments`,
      })),
    }
  },
  // Site Expenses — admin only.
  async (ctx, like) => {
    if (!can(ctx, { roles: ['admin'], feature: 'expenses' })) return null
    const rows = await Expense.findAll({
      where: { firmId: ctx.firmId, [Op.or]: [{ category: { [Op.like]: like } }, { description: { [Op.like]: like } }, { '$Customer.name$': { [Op.like]: like } }] } as WhereOptions,
      include: [{ model: Customer, attributes: ['id', 'name'] }],
      attributes: ['id', 'category', 'amount', 'date'],
      order: [['date', 'DESC']],
      limit: PER_GROUP,
      subQuery: false,
    })
    return {
      key: 'expenses',
      label: 'Site Expenses',
      icon: 'wallet',
      items: rows.map((e) => ({ id: e.id, title: e.category, subtitle: join((e as Expense & WithCustomer).Customer?.name, rupees(e.amount), e.date), to: '/admin/expenses' })),
    }
  },
  // Office Expenses — admin; staff with Manage Office Expenses.
  async (ctx, like) => {
    if (!can(ctx, { roles: ['admin', 'staff'], feature: 'officeExpenses', staffPerm: 'manageOfficeExpenses' })) return null
    const rows = await OfficeExpense.findAll({
      where: { firmId: ctx.firmId, ...anyLike(['category', 'description', 'paymentMode'], like) },
      attributes: ['id', 'category', 'description', 'amount', 'date'],
      order: [['date', 'DESC']],
      limit: PER_GROUP,
    })
    const to = base(ctx, '/admin/office-expenses', '/staff/office-expenses')
    return { key: 'officeExpenses', label: 'Office Expenses', icon: 'receipt', items: rows.map((e) => ({ id: e.id, title: e.category, subtitle: join(e.description, rupees(e.amount), e.date), to })) }
  },
  // Reimbursements — admin sees all; staff only their own claims.
  async (ctx, like) => {
    if (!can(ctx, { roles: ['admin', 'staff'] })) return null
    const rows = await Reimbursement.findAll({
      where: {
        firmId: ctx.firmId,
        ...(ctx.role === 'staff' ? { userId: ctx.userId } : {}),
        [Op.or]: [
          { title: { [Op.like]: like } },
          { category: { [Op.like]: like } },
          { description: { [Op.like]: like } },
          { status: { [Op.like]: like } },
          ...(ctx.role === 'admin' ? [{ '$staff.name$': { [Op.like]: like } }] : []),
        ],
      } as WhereOptions,
      include: [{ model: User, as: 'staff', attributes: ['name'] }],
      attributes: ['id', 'title', 'amount', 'status', 'expenseDate'],
      order: [['createdAt', 'DESC']],
      limit: PER_GROUP,
      subQuery: false,
    })
    const to = base(ctx, '/admin/reimbursements', '/staff/reimbursements')
    return {
      key: 'reimbursements',
      label: 'Reimbursements',
      icon: 'refund',
      items: rows.map((r) => ({
        id: r.id,
        title: r.title,
        subtitle: join(ctx.role === 'admin' ? (r as Reimbursement & { staff?: User | null }).staff?.name : undefined, rupees(r.amount), r.status, r.expenseDate),
        to,
      })),
    }
  },
  // Material Vendors — admin only. Matches name, phone, address, category
  // or a material they supply.
  async (ctx, like) => {
    if (!can(ctx, { roles: ['admin'], feature: 'vendors' })) return null
    const [byCategory, byMaterial] = await Promise.all([
      VendorCategory.findAll({ where: { category: { [Op.like]: like } }, attributes: ['vendorId'], limit: 50 }),
      VendorMaterial.findAll({ where: { materialName: { [Op.like]: like } }, attributes: ['vendorId'], limit: 50 }),
    ])
    const ids = [...new Set([...byCategory, ...byMaterial].map((r) => r.vendorId))]
    const rows = await MaterialVendor.findAll({
      where: { firmId: ctx.firmId, [Op.or]: [...anyLike(['name', 'phone', 'address'], like)[Op.or], ...(ids.length ? [{ id: ids }] : [])] } as WhereOptions,
      attributes: ['id', 'name', 'phone', 'address'],
      order: [['name', 'ASC']],
      limit: PER_GROUP,
    })
    return { key: 'vendors', label: 'Material Vendors', icon: 'package', items: rows.map((v) => ({ id: v.id, title: v.name, subtitle: join(v.phone, v.address), to: '/admin/vendors' })) }
  },
  // Materials — what vendors supply (with price) plus the firm's material
  // catalog. Admin only, part of the Material Vendors module.
  async (ctx, like) => {
    if (!can(ctx, { roles: ['admin'], feature: 'vendors' })) return null
    const [supplied, catalog] = await Promise.all([
      VendorMaterial.findAll({
        where: { [Op.or]: [{ materialName: { [Op.like]: like } }, { quality: { [Op.like]: like } }, { supplyType: { [Op.like]: like } }], '$MaterialVendor.firm_id$': ctx.firmId } as WhereOptions,
        include: [{ model: MaterialVendor, attributes: ['id', 'name'], required: true }],
        attributes: ['id', 'materialName', 'price', 'unit', 'quality'],
        order: [['materialName', 'ASC']],
        limit: PER_GROUP,
        subQuery: false,
      }),
      MaterialCatalogItem.findAll({ where: { firmId: ctx.firmId, name: { [Op.like]: like } }, attributes: ['id', 'name'], order: [['name', 'ASC']], limit: PER_GROUP }),
    ])
    const items: SearchHit[] = supplied.map((m) => ({
      id: m.id,
      title: m.materialName,
      subtitle: join((m as VendorMaterial & { MaterialVendor?: MaterialVendor }).MaterialVendor?.name, m.price != null ? `${rupees(m.price)}${m.unit ? ' / ' + m.unit : ''}` : null, m.quality),
      to: '/admin/vendors',
    }))
    const shown = new Set(items.map((i) => i.title.toLowerCase()))
    for (const c of catalog) {
      if (items.length >= PER_GROUP) break
      if (!shown.has(c.name.toLowerCase())) items.push({ id: c.id, title: c.name, subtitle: 'Material catalog', to: '/admin/vendors' })
    }
    return { key: 'materials', label: 'Materials', icon: 'layers', items }
  },
  // Artists — admin only. Matches name, phone, expertise, address or an area they cover.
  async (ctx, like) => {
    if (!can(ctx, { roles: ['admin'], feature: 'artists' })) return null
    const byArea = await ArtistArea.findAll({ where: { area: { [Op.like]: like } }, attributes: ['artistId'], limit: 50 })
    const ids = [...new Set(byArea.map((a) => a.artistId))]
    const rows = await Artist.findAll({
      where: { firmId: ctx.firmId, [Op.or]: [...anyLike(['name', 'phone', 'expertise', 'address'], like)[Op.or], ...(ids.length ? [{ id: ids }] : [])] } as WhereOptions,
      attributes: ['id', 'name', 'phone', 'expertise'],
      order: [['name', 'ASC']],
      limit: PER_GROUP,
    })
    return { key: 'artists', label: 'Artists', icon: 'palette', items: rows.map((a) => ({ id: a.id, title: a.name, subtitle: join(a.expertise, a.phone), to: '/admin/artists' })) }
  },
  // AI Prompt Library — admin only.
  async (ctx, like) => {
    if (!can(ctx, { roles: ['admin'], feature: 'promptLibrary' })) return null
    const rows = await SavedPrompt.findAll({
      where: { firmId: ctx.firmId, ...anyLike(['title', 'promptText', 'style', 'bhk', 'structureType', 'usageType'], like) },
      attributes: ['id', 'title', 'tool', 'workType'],
      order: [['createdAt', 'DESC']],
      limit: PER_GROUP,
    })
    return { key: 'prompts', label: 'AI Prompts', icon: 'sparkles', items: rows.map((p) => ({ id: p.id, title: p.title, subtitle: join(p.tool, p.workType), to: '/admin/prompt-library' })) }
  },
  // Staff Details — admin only.
  async (ctx, like) => peopleGroup(ctx, like, 'staff'),
  // Employees — admin only, needs the Staff Details & Salary module.
  async (ctx, like) => peopleGroup(ctx, like, 'employee'),
  // Salary slips — admin sees all; staff and employees only their own issued slips.
  async (ctx, like) => {
    if (!can(ctx, { roles: ['admin', 'staff', 'employee'], feature: 'staffSalary' })) return null
    const own = ctx.role !== 'admin'
    const rows = await SalarySlip.findAll({
      where: {
        firmId: ctx.firmId,
        ...(own ? { userId: ctx.userId, status: { [Op.ne]: 'Draft' } } : {}),
        ...anyLike(['slipNo', 'employeeName', 'month', 'employeeCode', 'designation', 'department', 'status'], like),
      },
      attributes: ['id', 'slipNo', 'employeeName', 'month', 'net', 'status'],
      order: [['month', 'DESC']],
      limit: PER_GROUP,
    })
    const to = base(ctx, '/admin/salary', '/staff/my-salary')
    return {
      key: 'salarySlips',
      label: own ? 'My Salary Slips' : 'Salary Slips',
      icon: 'banknote',
      items: rows.map((s) => ({
        id: s.id,
        title: own ? `${s.month} · ${s.slipNo}` : `${s.employeeName} · ${s.month}`,
        subtitle: join(own ? undefined : s.slipNo, rupees(s.net), s.status),
        to,
      })),
    }
  },
]

async function peopleGroup(ctx: Ctx, like: string, role: 'staff' | 'employee'): Promise<SearchGroup | null> {
  if (!can(ctx, { roles: ['admin'], ...(role === 'employee' ? { feature: 'staffSalary' as FeatureKey } : {}) })) return null
  const rows = await User.findAll({
    where: {
      firmId: ctx.firmId,
      role,
      [Op.or]: [
        { name: { [Op.like]: like } },
        { username: { [Op.like]: like } },
        { '$profile.employee_code$': { [Op.like]: like } },
        { '$profile.designation$': { [Op.like]: like } },
        { '$profile.department$': { [Op.like]: like } },
        { '$profile.phone$': { [Op.like]: like } },
        { '$profile.email$': { [Op.like]: like } },
        { '$profile.city$': { [Op.like]: like } },
      ],
    } as WhereOptions,
    include: [{ model: StaffProfile, as: 'profile', attributes: ['designation', 'department', 'phone'], required: false }],
    attributes: ['id', 'name', 'username'],
    order: [['name', 'ASC']],
    limit: PER_GROUP,
    subQuery: false,
  })
  return {
    key: role === 'staff' ? 'staff' : 'employees',
    label: role === 'staff' ? 'Staff Details' : 'Employees',
    icon: role === 'staff' ? 'id-card' : 'briefcase',
    items: rows.map((u) => {
      const p = (u as User & { profile?: StaffProfile | null }).profile
      return { id: u.id, title: u.name, subtitle: join(p?.designation, p?.department, p?.phone ?? u.username), to: role === 'staff' ? '/admin/staff-details' : '/admin/employees' }
    }),
  }
}

async function superAdminGroups(like: string): Promise<SearchGroup[]> {
  const [firms, packages] = await Promise.all([
    Firm.findAll({ where: anyLike(['name', 'domain', 'email', 'phone', 'gstin', 'address'], like), attributes: ['id', 'name', 'domain', 'email'], order: [['name', 'ASC']], limit: PER_GROUP }),
    Package.findAll({ where: anyLike(['name', 'description'], like), attributes: ['id', 'name', 'description'], order: [['name', 'ASC']], limit: PER_GROUP }),
  ])
  return [
    { key: 'firms', label: 'Firms', icon: 'building', items: firms.map((f) => ({ id: f.id, title: f.name, subtitle: join(f.domain, f.email), to: '/super-admin/firms' })) },
    { key: 'packages', label: 'Packages', icon: 'layers', items: packages.map((p) => ({ id: p.id, title: p.name, subtitle: p.description ?? undefined, to: '/super-admin/packages' })) },
  ]
}

searchRouter.get(
  '/',
  asyncHandler(async (req: Request, res) => {
    const q = String(req.query.q ?? '').trim().slice(0, MAX_LEN)
    if (q.length < MIN_LEN) {
      res.json({ query: q, groups: [] })
      return
    }
    const like = likeOf(q)
    const role = req.user!.role
    let groups: (SearchGroup | null)[] = []

    if (role === 'super_admin') {
      groups = await superAdminGroups(like)
    } else if (req.user!.firmId) {
      const firm = await Firm.findByPk(req.user!.firmId, { include: [{ model: Package, as: 'package' }] })
      const features = (firm?.get({ plain: true }) as { package?: { features: FeatureKey[] } } | null)?.package?.features ?? null
      const perms = role === 'staff' ? await StaffPermission.findByPk(req.user!.id) : null
      const ctx: Ctx = { role: role as Ctx['role'], firmId: req.user!.firmId, userId: req.user!.id, features, perms }
      groups = await Promise.all(firmSources.map((s) => s(ctx, like)))
    }

    res.json({ query: q, groups: groups.filter((g): g is SearchGroup => !!g && g.items.length > 0) })
  }),
)

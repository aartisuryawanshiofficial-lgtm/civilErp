import { Router, type Request } from 'express'
import { Op } from 'sequelize'
import { sequelize } from '../config/database'
import { Customer, CustomerType, CustomerWorkBasis, CustomerAgreementItem, StaffPermission } from '../models'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId, resolveOptionalFirmId } from '../middleware/requireRole'
import { requirePermission } from '../middleware/requirePermission'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, notFound } from '../utils/httpError'

// A staff member with no (or no granted) "View Payments" permission never
// receives a real contractValue — the field comes back null instead, and
// the frontend masks it ("🔒 Hidden") rather than silently showing ₹0 or an
// outstanding balance computed from a figure it never should have seen.
// Admin/super_admin always see the real value.
async function canViewContractValue(req: Request): Promise<boolean> {
  if (!req.user || req.user.role !== 'staff') return true
  const perms = await StaffPermission.findByPk(req.user.id)
  return !!perms?.viewPayments
}

type CustomerJson = Omit<ReturnType<typeof withTags>, 'contractValue'> & { contractValue: number | null }

function maskContractValue(row: CustomerJson): CustomerJson {
  return { ...row, contractValue: null }
}

export const customersRouter = Router()
customersRouter.use(authenticate, requireRole('admin', 'staff', 'super_admin'))

type CustomerBody = {
  name: string
  phone: string
  email?: string
  area: string
  plotAddress?: string
  plotSize?: string
  customerTypes?: string[]
  workBasis?: string[]
  agreementItems?: { section: string; name: string; value?: string }[]
  materialSupply?: string
  status?: string
  contractValue?: number
  startDate: string
  expectedCompletionDate?: string
  assignedStaffId?: string
  notes?: string
  locationUrl?: string
}

function withTags(customer: Customer) {
  const plain = customer.get({ plain: true }) as Customer & {
    typeRows?: { type: string }[]
    workBasisRows?: { basis: string }[]
    agreementItemRows?: { id: string; section: string; name: string; value: string | null }[]
  }
  return {
    ...plain,
    customerTypes: plain.typeRows?.map((r) => r.type) ?? [],
    workBasis: plain.workBasisRows?.map((r) => r.basis) ?? [],
    agreementItems: plain.agreementItemRows ?? [],
    typeRows: undefined,
    workBasisRows: undefined,
    agreementItemRows: undefined,
  }
}

const include = [
  { model: CustomerType, as: 'typeRows', attributes: ['type'] },
  { model: CustomerWorkBasis, as: 'workBasisRows', attributes: ['basis'] },
  { model: CustomerAgreementItem, as: 'agreementItemRows', attributes: ['id', 'section', 'name', 'value'] },
]

// Suggested item names per section, grown from everyone's actual usage at
// this firm — same reasoning as Expense.category: the first person to type
// "Kitchen Door" under "Doors & Windows" makes it a one-click option for
// everyone else afterward. Must come before GET /:id so it isn't swallowed
// by that route.
customersRouter.get(
  '/agreement-item-names',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const rows = (await CustomerAgreementItem.findAll({
      attributes: ['section', 'name'],
      where: { firmId },
      group: ['section', 'name'],
      raw: true,
    })) as unknown as { section: string; name: string }[]
    const bySection: Record<string, string[]> = {}
    for (const row of rows) {
      ;(bySection[row.section] ??= []).push(row.name)
    }
    for (const section of Object.keys(bySection)) {
      bySection[section].sort((a, b) => a.localeCompare(b))
    }
    res.json(bySection)
  }),
)

// Distinct areas customers are already tagged with — lets the artist-areas
// field reuse the exact same spelling, so area-based matching works.
customersRouter.get(
  '/area-names',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const rows = (await Customer.aggregate('area', 'DISTINCT', { plain: false, where: { firmId } })) as {
      DISTINCT: string | null
    }[]
    res.json(
      rows
        .map((row) => row.DISTINCT)
        .filter((v): v is string => !!v)
        .sort((a, b) => a.localeCompare(b)),
    )
  }),
)

customersRouter.get(
  '/',
  requirePermission('viewCustomers'),
  asyncHandler(async (req, res) => {
    // super_admin may omit firmId to mean "across every firm" (platform-wide reports)
    const firmId = resolveOptionalFirmId(req)
    const { year, area, status, type, assignedStaffId, search } = req.query as Record<string, string | undefined>

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = firmId ? { firmId } : {}
    if (area) where.area = area
    if (status) where.status = status
    if (assignedStaffId) where.assignedStaffId = assignedStaffId
    if (year) {
      where.startDate = { [Op.between]: [`${year}-01-01`, `${year}-12-31`] }
    }
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
        { area: { [Op.like]: `%${search}%` } },
      ]
    }

    const customers = await Customer.findAll({ where, include, order: [['createdAt', 'DESC']] })
    let results: CustomerJson[] = customers.map(withTags)

    if (type) {
      results = results.filter((c) => c.customerTypes.includes(type))
    }

    if (!(await canViewContractValue(req))) {
      results = results.map(maskContractValue)
    }

    res.json(results)
  }),
)

customersRouter.post(
  '/',
  requirePermission('editCustomers'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const body = req.body as CustomerBody
    if (!body.name || !body.phone || !body.area || !body.startDate) {
      throw badRequest('name, phone, area and startDate are required.')
    }

    const customer = await sequelize.transaction(async (t) => {
      const created = await Customer.create(
        {
          firmId,
          name: body.name,
          phone: body.phone,
          email: body.email ?? null,
          area: body.area,
          plotAddress: body.plotAddress ?? null,
          plotSize: body.plotSize ?? null,
          status: (body.status as Customer['status']) ?? 'Lead',
          materialSupply: (body.materialSupply as Customer['materialSupply']) ?? null,
          contractValue: body.contractValue ?? 0,
          startDate: body.startDate,
          expectedCompletionDate: body.expectedCompletionDate ?? null,
          assignedStaffId: body.assignedStaffId ?? null,
          notes: body.notes ?? null,
          locationUrl: body.locationUrl ?? null,
        },
        { transaction: t },
      )

      if (body.customerTypes?.length) {
        await CustomerType.bulkCreate(
          body.customerTypes.map((type) => ({ customerId: created.id, type: type as CustomerType['type'] })),
          { transaction: t },
        )
      }
      if (body.workBasis?.length) {
        await CustomerWorkBasis.bulkCreate(
          body.workBasis.map((basis) => ({ customerId: created.id, basis: basis as CustomerWorkBasis['basis'] })),
          { transaction: t },
        )
      }
      // Agreement/scope-of-work items only mean anything for a "With
      // Material" project (the firm supplying material is what makes
      // tracking its agreed scope/values worth doing) — silently drop them
      // otherwise rather than trusting the client to have enforced that.
      if (body.agreementItems?.length && created.materialSupply === 'With Material') {
        await CustomerAgreementItem.bulkCreate(
          body.agreementItems.map((item) => ({
            firmId,
            customerId: created.id,
            section: item.section,
            name: item.name,
            value: item.value ?? null,
          })),
          { transaction: t },
        )
      }
      return created
    })

    const full = await Customer.findByPk(customer.id, { include })
    res.status(201).json(withTags(full!))
  }),
)

customersRouter.get(
  '/:id',
  requirePermission('viewCustomers'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const customer = await Customer.findOne({ where: { id: req.params.id, firmId }, include })
    if (!customer) throw notFound('Customer not found.')
    const result: CustomerJson = withTags(customer)
    res.json((await canViewContractValue(req)) ? result : maskContractValue(result))
  }),
)

customersRouter.patch(
  '/:id',
  requirePermission('editCustomers'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const customer = await Customer.findOne({ where: { id: req.params.id, firmId } })
    if (!customer) throw notFound('Customer not found.')

    const body = req.body as Partial<CustomerBody>
    await sequelize.transaction(async (t) => {
      await customer.update(
        {
          name: body.name,
          phone: body.phone,
          email: body.email,
          area: body.area,
          plotAddress: body.plotAddress,
          plotSize: body.plotSize,
          status: body.status as Customer['status'] | undefined,
          materialSupply: body.materialSupply as Customer['materialSupply'] | undefined,
          contractValue: body.contractValue,
          startDate: body.startDate,
          expectedCompletionDate: body.expectedCompletionDate,
          assignedStaffId: body.assignedStaffId,
          notes: body.notes,
          locationUrl: body.locationUrl,
        },
        { transaction: t },
      )

      if (body.customerTypes) {
        await CustomerType.destroy({ where: { customerId: customer.id }, transaction: t })
        if (body.customerTypes.length) {
          await CustomerType.bulkCreate(
            body.customerTypes.map((type) => ({ customerId: customer.id, type: type as CustomerType['type'] })),
            { transaction: t },
          )
        }
      }
      if (body.workBasis) {
        await CustomerWorkBasis.destroy({ where: { customerId: customer.id }, transaction: t })
        if (body.workBasis.length) {
          await CustomerWorkBasis.bulkCreate(
            body.workBasis.map((basis) => ({ customerId: customer.id, basis: basis as CustomerWorkBasis['basis'] })),
            { transaction: t },
          )
        }
      }
      if (body.agreementItems) {
        await CustomerAgreementItem.destroy({ where: { customerId: customer.id }, transaction: t })
        // Same "With Material" guard as on create — covers both a direct
        // edit and the case where this same request also just switched the
        // customer away from "With Material".
        if (body.agreementItems.length && customer.materialSupply === 'With Material') {
          await CustomerAgreementItem.bulkCreate(
            body.agreementItems.map((item) => ({
              firmId,
              customerId: customer.id,
              section: item.section,
              name: item.name,
              value: item.value ?? null,
            })),
            { transaction: t },
          )
        }
      }
    })

    const full = await Customer.findByPk(customer.id, { include })
    res.json(withTags(full!))
  }),
)

customersRouter.delete(
  '/:id',
  requirePermission('editCustomers'),
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const customer = await Customer.findOne({ where: { id: req.params.id, firmId } })
    if (!customer) throw notFound('Customer not found.')
    await customer.destroy() // FK CASCADE removes documents/payments/visits/type rows
    res.status(204).send()
  }),
)
